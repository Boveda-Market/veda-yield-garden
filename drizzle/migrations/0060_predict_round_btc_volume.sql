ALTER TABLE public.predict_round_logs ADD COLUMN btc_volume jsonb;
COMMENT ON COLUMN public.predict_round_logs.btc_volume IS 'Analysis-only Coinbase BTC-USD 24h volume reference (btc-volume-v1): observedAt, windowEndAt, volume24hBtc, volumePrev24hBtc, volume24hChangePct. One value per round, kept from the first block that reads it. Never an entry signal.';
CREATE FUNCTION public.predict_round_btc_volume_append(p_market text, p_volume jsonb) RETURNS void
LANGUAGE sql SECURITY INVOKER SET search_path = public AS $$
  UPDATE public.predict_round_logs AS t SET btc_volume = p_volume
  WHERE t.market_id = p_market AND t.btc_volume IS NULL AND jsonb_typeof(p_volume) = 'object';
$$;
REVOKE EXECUTE ON FUNCTION public.predict_round_btc_volume_append(text, jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.predict_round_btc_volume_append(text, jsonb) TO service_role;