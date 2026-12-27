ALTER TABLE public.predict_paper_plays ADD COLUMN auto boolean NOT NULL DEFAULT false;

CREATE TABLE public.predict_paper_auto (
  privy_user_id text PRIMARY KEY,
  wallet text NOT NULL,
  enabled boolean NOT NULL DEFAULT false,
  open_plays jsonb NOT NULL DEFAULT '[]'::jsonb,
  total_reset_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.predict_paper_auto TO service_role;
REVOKE ALL ON public.predict_paper_auto FROM anon, authenticated;
ALTER TABLE public.predict_paper_auto ENABLE ROW LEVEL SECURITY;

CREATE FUNCTION public.predict_paper_auto_summary(p_user text, p_since timestamptz)
RETURNS TABLE (plays bigint, pnl_micro bigint)
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = public AS $$
  SELECT count(*)::bigint, COALESCE(sum(final_micro - cost_micro), 0)::bigint
  FROM public.predict_paper_plays
  WHERE privy_user_id = p_user AND auto AND outcome <> 'ended' AND closed_at > p_since
$$;
REVOKE EXECUTE ON FUNCTION public.predict_paper_auto_summary(text, timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.predict_paper_auto_summary(text, timestamptz) TO service_role;