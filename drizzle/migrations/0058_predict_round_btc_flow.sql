ALTER TABLE public.predict_round_logs ADD COLUMN btc_flow jsonb NOT NULL DEFAULT '[]'::jsonb;
COMMENT ON COLUMN public.predict_round_logs.btc_flow IS 'Analysis-only Coinbase BTC-USD flow-v1: 60s aggressive volume delta in BTC, buy/sell volume percent and top-20 base-size book imbalance. Source-specific, not future.news or Polymarket flow. Incomplete/stale trade windows remain null; snapshots have independent book timestamps.';
CREATE FUNCTION public.predict_round_flow_append(p_market text, p_flow jsonb) RETURNS void
LANGUAGE sql SECURITY INVOKER SET search_path = public AS $$
 UPDATE public.predict_round_logs AS t SET btc_flow = t.btc_flow || COALESCE((
 SELECT jsonb_agg(e ORDER BY (e->>'observedAt')::bigint)
 FROM (SELECT DISTINCT ON ((v->>'observedAt')::bigint) v AS e FROM jsonb_array_elements(p_flow) v ORDER BY (v->>'observedAt')::bigint) incoming
 WHERE (e->>'observedAt')::bigint > COALESCE((SELECT max((old->>'observedAt')::bigint) FROM jsonb_array_elements(t.btc_flow) old),0)
 ),'[]'::jsonb) WHERE t.market_id=p_market;
$$;
REVOKE EXECUTE ON FUNCTION public.predict_round_flow_append(text,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.predict_round_flow_append(text,jsonb) TO service_role;