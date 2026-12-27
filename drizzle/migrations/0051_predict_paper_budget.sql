ALTER TABLE public.predict_paper_plays ADD COLUMN profile text;

ALTER TABLE public.predict_paper_auto
  ADD COLUMN budget_micro bigint NOT NULL DEFAULT 100000000,
  ADD COLUMN budget_reset_at timestamptz NOT NULL DEFAULT now(),
  ADD COLUMN budget_alerted_at timestamptz;

CREATE FUNCTION public.predict_paper_auto_budget(p_user text, p_since timestamptz)
RETURNS TABLE (plays bigint, sales bigint, pnl_micro bigint)
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = public AS $$
  SELECT count(*)::bigint, count(*) FILTER (WHERE outcome <> 'ended')::bigint, COALESCE(sum(final_micro - cost_micro), 0)::bigint
  FROM public.predict_paper_plays
  WHERE privy_user_id = p_user AND auto AND profile IS NOT NULL AND opened_at > p_since
$$;
REVOKE EXECUTE ON FUNCTION public.predict_paper_auto_budget(text, timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.predict_paper_auto_budget(text, timestamptz) TO service_role;