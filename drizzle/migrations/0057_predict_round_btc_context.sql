ALTER TABLE public.predict_round_logs ADD COLUMN btc_context jsonb NOT NULL DEFAULT '[]'::jsonb;
COMMENT ON COLUMN public.predict_round_logs.btc_context IS 'Analysis-only Coinbase BTC-USD completed 1m candle snapshots: observedAt, candleCloseAt, priceUsd, change5Pct, change15Pct, range15Pct, efficiency15, regime, source, classifier. Missing or stale reference data is not appended. Provisional labels never affect entries.';
CREATE FUNCTION public.predict_round_btc_append(p_market text, p_context jsonb) RETURNS void
LANGUAGE sql SECURITY INVOKER SET search_path = public AS $$
  UPDATE public.predict_round_logs AS t SET
    btc_context = t.btc_context || COALESCE((
      SELECT jsonb_agg(e ORDER BY (e->>'observedAt')::bigint)
      FROM jsonb_array_elements(p_context) e
      WHERE (e->>'observedAt')::bigint > COALESCE((SELECT max((old->>'observedAt')::bigint) FROM jsonb_array_elements(t.btc_context) old), 0)
    ), '[]'::jsonb)
  WHERE t.market_id = p_market;
$$;
REVOKE EXECUTE ON FUNCTION public.predict_round_btc_append(text, jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.predict_round_btc_append(text, jsonb) TO service_role;