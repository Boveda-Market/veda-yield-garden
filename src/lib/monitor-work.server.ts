import { probeServices } from "@/lib/system-status.functions";
import { decide, type MonitorRow } from "@/lib/status-monitor";
import { MONITOR_BATCH_SIZE, processMonitorBatch, type MonitorJob } from "@/lib/monitor-jobs";
import type { MonitorContext } from "@/lib/monitor-job-runtime.server";

async function batch<T>(
  query: any,
  key: string,
  ctx: MonitorContext,
  run: (item: T) => Promise<unknown>,
) {
  if (ctx.cursor) query = query.gt(key, ctx.cursor);
  const { data, error } = await query.order(key).limit(MONITOR_BATCH_SIZE);
  if (error) throw new Error("Monitor read unavailable");
  const items = (data ?? []) as T[];
  if (!items.length) {
    await ctx.checkpoint(null);
    return;
  }
  await processMonitorBatch(items, {
    deadline: ctx.deadline,
    now: Date.now,
    key: (item) => String((item as Record<string, unknown>)[key]),
    // A failed provider read is retried next cycle, rather than starving later users.
    run: async (item) => {
      try {
        await run(item);
      } catch {
        ctx.recordFailure();
      }
    },
    checkpoint: ctx.checkpoint,
  });
}

export async function runMonitorWork(job: MonitorJob, ctx: MonitorContext) {
  const { db } = ctx;
  const now = Date.now();
  const tg = await import("@/lib/telegram.server");
  const { data, error } = await db.from("system_service_status").select("*");
  if (error) throw new Error("Monitor state unavailable");
  const rows = new Map<string, MonitorRow>(
    ((data ?? []) as MonitorRow[]).map((r) => [r.service, r]),
  );
  if (job === "health") {
    const checks = await probeServices(process.env["JUPITER_API_KEY"]);
    for (const c of checks) {
      const prev = rows.get(c.id) ?? {
        service: c.id,
        first_down_at: null,
        operator_alerted: false,
        public_alerted: false,
      };
      // Down/recovered Telegram alerts removed by owner (false alarms); state kept for /status.
      const a = decide(prev, c.state === "down", now);
      await db
        .from("system_service_status")
        .upsert({ ...a.next, updated_at: new Date(now).toISOString() }, { onConflict: "service" });
    }
    // Reuse the existing health invocation, lease and cursor. Never add another schedule.
    try {
      if (Date.now() + 5_000 >= ctx.deadline) { ctx.recordFailure(); return; }
      const { listCoinbaseChecks, checkCoinbaseIncident } = await import("@/lib/workflows/coinbase-incidents/monitor.server");
      const incidents = (await listCoinbaseChecks()).sort((a, b) => a.id.localeCompare(b.id))
        .filter((i) => !ctx.cursor || i.id > ctx.cursor).slice(0, MONITOR_BATCH_SIZE);
      if (!incidents.length) { await ctx.checkpoint(null); return; }
      await processMonitorBatch(incidents, {
        deadline: ctx.deadline - 5_000, now: Date.now, key: (i) => i.id,
        run: async (i) => { try { await checkCoinbaseIncident(i); } catch { ctx.recordFailure(); } },
        checkpoint: ctx.checkpoint,
      });
    } catch { ctx.recordFailure(); }
    return;
  }
  if (job === "migrate") {
    const { migrateAlertsEnabled } = await import("@/lib/migrate-policy.server");
    if (!(await migrateAlertsEnabled())) return;
    const { VAULTS } = await import("@/lib/vaults");
    const { fetchPoolYield } = await import("@/lib/pool-yield");
    const { bestUpgrade, gapAlertDue } = await import("@/lib/migrate");
    const ys: Array<Awaited<ReturnType<typeof fetchPoolYield>> | null> = [];
    for (let i = 0; i < VAULTS.length; i += 6) {
      ys.push(
        ...(await Promise.all(
          VAULTS.slice(i, i + 6).map((v) => fetchPoolYield(v.pool).catch(() => null)),
        )),
      );
    }
    const aprs = Object.fromEntries(VAULTS.map((v, i) => [v.id, ys[i]?.apr ?? null]));
    const best = VAULTS.map((v) => ({ v, up: bestUpgrade(v.id, aprs) })).find((x) => x.up);
    const last = rows.get("apr_gap")?.first_down_at;
    if (best?.up && gapAlertDue(last, now)) {
      const to = VAULTS.find((v) => v.id === best.up?.id);
      const ok = await tg.sendTelegram(
        tg.TELEGRAM_CHANNEL,
        `⚡ <b>Traslado gratis disponible</b>\n\n${to?.name} rinde <b>+${best.up.gain.toFixed(1)}% APR</b> más que ${best.v.name} ahora mismo.\n\nSi tienes capital en ${best.v.name}, entra a tu Portafolio y toca «Migrar gratis»: 0% de comisión de Bóveda Market al salir y al depositar.\n\n🔗 <a href="https://bovedamarket.app/portfolio">Abrir Portafolio</a>`,
      );
      if (ok)
        await db
          .from("system_service_status")
          .upsert(
            {
              service: "apr_gap",
              first_down_at: new Date(now).toISOString(),
              operator_alerted: false,
              public_alerted: false,
              updated_at: new Date(now).toISOString(),
            },
            { onConflict: "service" },
          );
    }
    return;
  }
  if (job === "predict") {
    // Sube/Baja results for linked users even while their app is closed; dedup shared with notifyPredictResults.
    const { listPositions, listRefunds } = await import("@/lib/predict.server");
    const { refundAlertText } = await import("@/lib/predict-refunds");
    const { resolvedOutcome, predictAlertText } = await import("@/lib/predict-alerts");
    const query = db
      .from("telegram_links")
      .select("privy_user_id, wallet")
      .not("chat_id", "is", null)
      .not("wallet", "is", null)
      .eq("alerts_enabled", true);
    await batch<{ privy_user_id: string; wallet: string }>(
      query,
      "privy_user_id",
      ctx,
      async (l) => {
        const live = await listPositions(l.wallet).catch(() => []);
        for (const p of live) {
          const o = resolvedOutcome(p);
          if (!o) continue;
          const { data: ins, error } = await db
            .from("predict_result_alerts")
            .upsert(
              { privy_user_id: l.privy_user_id, position: p.pubkey, outcome: o },
              { onConflict: "privy_user_id,position", ignoreDuplicates: true },
            )
            .select("position");
          if (!error && ins?.length)
            await tg.userAlert(l.privy_user_id, predictAlertText(p, o), "predict");
        }
        // Orders refunded instead of entering the round (last 2 h), so nobody waits on a round they are not in.
        for (const r of await listRefunds(l.wallet, 7200).catch(() => [])) {
          const { data: ins, error } = await db
            .from("predict_result_alerts")
            .upsert(
              { privy_user_id: l.privy_user_id, position: `order:${r.order}`, outcome: "refunded" },
              { onConflict: "privy_user_id,position", ignoreDuplicates: true },
            )
            .select("position");
          if (!error && ins?.length)
            await tg.userAlert(l.privy_user_id, refundAlertText(r), "predict");
        }
      },
    );
    return;
  }
  if (job === "cashapp") {
    // Cash App withdrawals: announce Bitcoin delivery or refund on Telegram even while the app is closed.
    const { sideshiftStatus } = await import("@/lib/btc-offramp.server");
    const { cashAppOutcome, cashAppTrackExpired, cashAppSettledText, cashAppRefundedText } =
      await import("@/lib/cashapp-alerts");
    const query = db.from("cashapp_withdraw_alerts").select("*").eq("done", false);
    await batch<{
      shift_id: string;
      privy_user_id: string;
      signature: string;
      btc: string;
      created_at: string;
    }>(query, "shift_id", ctx, async (w) => {
      const st = await sideshiftStatus(w.shift_id).catch(() => null);
      const o = st ? cashAppOutcome(st.status) : null;
      const expired = !o && cashAppTrackExpired(w.created_at, now);
      if (!o && !expired) {
        if (st)
          await db
            .from("cashapp_withdraw_alerts")
            .update({ status: st.status, updated_at: new Date(now).toISOString() })
            .eq("shift_id", w.shift_id);
        return;
      }
      // Mark done first (only if still pending) so overlapping runs never send twice.
      const { data: claimed } = await db
        .from("cashapp_withdraw_alerts")
        .update({
          done: true,
          status: st?.status ?? "expired",
          updated_at: new Date(now).toISOString(),
        })
        .eq("shift_id", w.shift_id)
        .eq("done", false)
        .select("shift_id");
      if (o && claimed?.length)
        await tg.userAlert(
          w.privy_user_id,
          o === "settled" ? cashAppSettledText(w.btc) : cashAppRefundedText(),
          "withdraw",
          tg.PORTFOLIO_BUTTON,
        );
    });
    return;
  }
  if (job === "pyusd") {
    const { followPyusd } = await import("@/lib/stablecoin-withdraw.server");
    const query = db
      .from("stablecoin_withdrawals")
      .select("shift_id")
      .not("shift_id", "is", null)
      .eq("completed_notified", false)
      .gte("created_at", new Date(now - 7 * 24 * 60 * 60_000).toISOString());
    await batch<{ shift_id: string }>(query, "shift_id", ctx, (w) => followPyusd(w.shift_id));
    return;
  }
  if (job === "incoming") {
    const { followIncoming } = await import("@/lib/incoming-deposit.server");
    const query = db
      .from("incoming_deposits")
      .select("id")
      .eq("notified", false)
      .gte("created_at", new Date(now - 7 * 24 * 60 * 60_000).toISOString())
      .or(
        "closed.eq.false,credited.eq.true,status.eq.refunded,and(mode.eq.pyusd,status.neq.expired,status.neq.refunded,credited.eq.false)",
      );
    await batch<{ id: string }>(query, "id", ctx, (row) => followIncoming(row.id));
    return;
  }
  if (job === "treasury") {
    // Treasury SOL reserve: sponsored activations fail without it; alert operator once, then on recovery.
    const key = process.env["HELIUS_API_KEY"];
    let lamports: bigint | undefined;
    if (key) {
      const { PublicKey } = await import("@solana/web3.js");
      const { heliusConnection } = await import("@/lib/solana-read.server");
      const { FEE_WALLET } = await import("@/lib/fees");
      const { treasuryReserveAlert } = await import("@/lib/treasury-reserve");
      lamports = BigInt(
        await heliusConnection(key).getBalance(new PublicKey(FEE_WALLET), "confirmed"),
      );
      const prev = rows.get("treasury_sol");
      const a = treasuryReserveAlert(lamports, !!prev?.operator_alerted);
      const sol = (Number(lamports) / 1e9).toFixed(4);
      if (a === "low")
        await tg.treasuryAlert(
          `⛽ <b>Reserva de red de la tesorería baja</b>\nSaldo: ${sol} SOL\nLas activaciones automáticas de cuentas nuevas fallarán hasta recargarla.\n<code>${FEE_WALLET}</code>`,
        );
      if (a === "restored")
        await tg.treasuryAlert(`🟢 <b>Reserva de tesorería restablecida</b>\nSaldo: ${sol} SOL`);
      if (a)
        await db
          .from("system_service_status")
          .upsert(
            {
              service: "treasury_sol",
              first_down_at: a === "low" ? new Date(now).toISOString() : null,
              operator_alerted: a === "low",
              public_alerted: false,
              updated_at: new Date(now).toISOString(),
            },
            { onConflict: "service" },
          );
    }

    // Treasury self-refill: swap free treasury dollars into network reserve before it runs dry (4 h cooldown).
    const last = rows.get("treasury_topup")?.first_down_at;
    const { runTreasuryTopup } = await import("@/lib/treasury-topup.server");
    const r = await runTreasuryTopup({ lastAt: last ? Date.parse(last) : null, ...(lamports !== undefined ? { sol: lamports } : {}) });
    if (r.done) {
      await db
        .from("system_service_status")
        .upsert(
          {
            service: "treasury_topup",
            first_down_at: new Date(now).toISOString(),
            operator_alerted: false,
            public_alerted: false,
            updated_at: new Date(now).toISOString(),
          },
          { onConflict: "service" },
        );
      const { topupAlertHtml } = await import("@/lib/treasury-topup");
      await tg.treasuryAlert(topupAlertHtml(r));
    } else if (r.reason === "no-sol" || r.reason === "no-dollars") {
      const k = "treasury_topup_blocked",
        prev = rows.get(k)?.first_down_at;
      if (!prev || now - Date.parse(prev) > 6 * 3600_000) {
        await tg.treasuryAlert(
          r.reason === "no-sol"
            ? "⚠️ <b>Auto-recarga imposible</b>: la reserva está bajo 0.0025 SOL. Envía SOL a la tesorería."
            : "⚠️ <b>Auto-recarga imposible</b>: menos de $5 libres en la tesorería.",
        );
        await db
          .from("system_service_status")
          .upsert(
            {
              service: k,
              first_down_at: new Date(now).toISOString(),
              operator_alerted: true,
              public_alerted: false,
              updated_at: new Date(now).toISOString(),
            },
            { onConflict: "service" },
          );
      }
    }
    return;
  }
  if (job === "autopilot" || job === "owner") {
    const key = process.env["HELIUS_API_KEY"];
    if (!key) return;
    const { heliusConnection } = await import("@/lib/solana-read.server");
    const { runAutopilot } = await import("@/lib/autopilot.server");
    const { autopilotGlobalOn } = await import("@/lib/autopilot-policy.server");
    if (!(await autopilotGlobalOn())) return;
    const { VAULTS } = await import("@/lib/vaults");
    const connection = heliusConnection(key);
    const vaultName = (id: string) => VAULTS.find((v) => v.id === id)?.name ?? "bóveda";
    if (job === "owner") {
      // Fast lane (every 2 minutes) for the owner's self-opened positions only; runAutopilot re-checks enrollment and the wallet lease.
      const { CUSTOM_AUTOPILOT_WALLETS } = await import("@/lib/custom-positions");
      for (const wallet of CUSTOM_AUTOPILOT_WALLETS) {
        if (Date.now() >= ctx.deadline) break;
        await runAutopilot({ db, connection, rows, now, vaultName, wallet, deadline: ctx.deadline, alert: (id, html, button) => tg.userAlert(id, html, "range", button) });
      }
      return;
    }
    let query = db.from("autopilot_enrollments").select("wallet").eq("enabled", true);
    // One wallet per invocation leaves room for a fresh simulation; each position's receipts remain durable.
    if (ctx.cursor) query = query.gt("wallet", ctx.cursor);
    const { data: enrolled, error: readError } = await query.order("wallet").limit(1);
    if (readError) throw new Error("Pilot read unavailable");
    const wallet = enrolled?.[0]?.wallet;
    if (!wallet) {
      await ctx.checkpoint(null);
      return;
    }
    await runAutopilot({
      db,
      connection,
      rows,
      now,
      vaultName,
      wallet,
      deadline: ctx.deadline,
      alert: (id, html, button) => tg.userAlert(id, html, "range", button),
    });
    await ctx.checkpoint(wallet);
    return;
  }
  if (job === "range") {
    const key = process.env["HELIUS_API_KEY"];
    if (!key) return;
    const { PublicKey } = await import("@solana/web3.js");
    const { heliusConnection } = await import("@/lib/solana-read.server");
    const { readDlmmPositions } = await import("@/lib/dlmm.server");
    const { trackRangePositions } = await import("@/lib/range-monitor");
    const { VAULTS } = await import("@/lib/vaults");
    const connection = heliusConnection(key);
    const vaultName = (id: string) => VAULTS.find((v) => v.id === id)?.name ?? "bóveda";
    const query = db
      .from("telegram_links")
      .select("privy_user_id, wallet")
      .not("chat_id", "is", null)
      .not("wallet", "is", null)
      .eq("alerts_enabled", true);
    await batch<{ privy_user_id: string; wallet: string }>(
      query,
      "privy_user_id",
      ctx,
      async (l) => {
        const positions = await readDlmmPositions(connection, new PublicKey(l.wallet));
        await trackRangePositions({
          privyUserId: l.privy_user_id,
          positions,
          rows,
          now,
          store: {
            save: (row) => db.from("system_service_status").upsert(row, { onConflict: "service" }),
            clear: (service) => db.from("system_service_status").delete().eq("service", service),
          },
          alert: async () => undefined,
          vaultName,
        });
      },
    );
    return;
  }
}
