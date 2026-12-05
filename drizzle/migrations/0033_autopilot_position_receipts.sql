CREATE TABLE public.autopilot_positions (
 position text PRIMARY KEY,
 wallet text NOT NULL REFERENCES public.autopilot_enrollments(wallet),
 vault_id text NOT NULL,
 state text NOT NULL DEFAULT 'idle' CHECK (state IN ('idle','pending','confirmed','failed')),
 last_attempt_at timestamptz,
 last_rebalance_at timestamptz,
 last_signature text,
 last_result text,
 last_gains_usd numeric,
 gains_destination text NOT NULL DEFAULT 'vault' CHECK (gains_destination IN ('wallet','vault')),
 blockhash text,
 last_valid_block_height bigint,
 submitted_at timestamptz,
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.autopilot_positions TO service_role;
ALTER TABLE public.autopilot_positions ENABLE ROW LEVEL SECURITY;
CREATE INDEX autopilot_positions_wallet_idx ON public.autopilot_positions(wallet);
ALTER TABLE public.autopilot_enrollments ADD COLUMN run_token uuid, ADD COLUMN run_lock_until timestamptz;
COMMENT ON TABLE public.autopilot_positions IS 'Independent per-position execution and pending receipts; service role only. Enrollment remains the wallet permission gate.';
INSERT INTO public.autopilot_positions(position,wallet,vault_id,state,last_attempt_at,last_signature,last_result,last_gains_usd,gains_destination,submitted_at)
SELECT substring(s.service from length('autopilot:attempt:')+1), e.wallet, substring(e.last_result from '·v=([a-z0-9]+)'),
CASE WHEN e.last_result ~ 'Sin confirmación|confirmando' THEN 'pending' ELSE 'failed' END,
e.last_attempt_at, e.last_signature, e.last_result, e.last_gains_usd,
CASE WHEN e.last_result LIKE '%·g=wallet%' THEN 'wallet' ELSE 'vault' END, e.last_attempt_at
FROM public.autopilot_enrollments e JOIN public.system_service_status s ON s.service LIKE 'autopilot:attempt:%' AND s.first_down_at=e.last_attempt_at
WHERE e.last_signature IS NOT NULL AND substring(e.last_result from '·v=([a-z0-9]+)') IS NOT NULL
ON CONFLICT (position) DO NOTHING;