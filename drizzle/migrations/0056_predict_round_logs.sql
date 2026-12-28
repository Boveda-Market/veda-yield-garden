CREATE TABLE public.predict_round_logs (
  market_id text PRIMARY KEY,
  event_id text NOT NULL,
  asset text NOT NULL,
  round_window text NOT NULL CHECK (round_window IN ('5m', '15m', '4h')),
  open_at timestamptz NOT NULL,
  close_at timestamptz NOT NULL,
  points jsonb NOT NULL DEFAULT '[]'::jsonb,
  last_t bigint NOT NULL DEFAULT 0,
  volume numeric NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE public.predict_round_logs IS 'Observed odds path of real Up/Down rounds, for strategy analysis only. points = [[unix seconds, up bps, down bps], ...]. Service role only.';
CREATE INDEX predict_round_logs_window_close_idx ON public.predict_round_logs (round_window, close_at DESC);
GRANT ALL ON public.predict_round_logs TO service_role;
ALTER TABLE public.predict_round_logs ENABLE ROW LEVEL SECURITY;

CREATE FUNCTION public.predict_round_log_append(
  p_market text, p_event text, p_asset text, p_window text,
  p_open timestamptz, p_close timestamptz, p_volume numeric, p_points jsonb
) RETURNS void
LANGUAGE sql
SECURITY INVOKER
SET search_path = public
AS $$
  INSERT INTO public.predict_round_logs AS t (market_id, event_id, asset, round_window, open_at, close_at, points, last_t, volume)
  VALUES (
    p_market, p_event, p_asset, p_window, p_open, p_close,
    COALESCE((SELECT jsonb_agg(e ORDER BY (e->>0)::bigint) FROM jsonb_array_elements(p_points) e), '[]'::jsonb),
    COALESCE((SELECT max((e->>0)::bigint) FROM jsonb_array_elements(p_points) e), 0),
    p_volume
  )
  ON CONFLICT (market_id) DO UPDATE SET
    points = t.points || COALESCE((SELECT jsonb_agg(e ORDER BY (e->>0)::bigint) FROM jsonb_array_elements(EXCLUDED.points) e WHERE (e->>0)::bigint > t.last_t), '[]'::jsonb),
    last_t = GREATEST(t.last_t, EXCLUDED.last_t),
    volume = EXCLUDED.volume,
    updated_at = now();
$$;
REVOKE EXECUTE ON FUNCTION public.predict_round_log_append(text, text, text, text, timestamptz, timestamptz, numeric, jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.predict_round_log_append(text, text, text, text, timestamptz, timestamptz, numeric, jsonb) TO service_role;