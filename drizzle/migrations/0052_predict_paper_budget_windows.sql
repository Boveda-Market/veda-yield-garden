CREATE FUNCTION public.predict_paper_auto_budget_windows(p_user text, p_since timestamptz)
RETURNS TABLE (round_window text, plays bigint, sales bigint, pnl_micro bigint)
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = public AS $$
  SELECT p.round_window, count(*)::bigint, count(*) FILTER (WHERE p.outcome <> 'ended')::bigint, COALESCE(sum(p.final_micro - p.cost_micro), 0)::bigint
  FROM public.predict_paper_plays p
  WHERE p.privy_user_id = p_user AND p.auto AND p.profile IS NOT NULL AND p.opened_at > p_since
  GROUP BY p.round_window
$$;
REVOKE EXECUTE ON FUNCTION public.predict_paper_auto_budget_windows(text, timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.predict_paper_auto_budget_windows(text, timestamptz) TO service_role;