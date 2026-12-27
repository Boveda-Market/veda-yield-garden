CREATE TABLE public.predict_paper_budget_fundings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  privy_user_id text NOT NULL,
  wallet text NOT NULL,
  amount_micro bigint NOT NULL CHECK (amount_micro > 0),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX predict_paper_budget_fundings_user_idx ON public.predict_paper_budget_fundings (privy_user_id, created_at DESC);
GRANT ALL ON public.predict_paper_budget_fundings TO service_role;
ALTER TABLE public.predict_paper_budget_fundings ENABLE ROW LEVEL SECURITY;

-- Every pretend budget start is one funding: recorded in the same write that sets it, so none can be missed.
CREATE FUNCTION public.predict_paper_record_funding() RETURNS trigger
LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
BEGIN
  INSERT INTO public.predict_paper_budget_fundings (privy_user_id, wallet, amount_micro, created_at)
  VALUES (NEW.privy_user_id, NEW.wallet, NEW.budget_micro, NEW.budget_reset_at);
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.predict_paper_record_funding() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.predict_paper_record_funding() TO service_role;

CREATE TRIGGER predict_paper_auto_funding_insert AFTER INSERT ON public.predict_paper_auto
  FOR EACH ROW EXECUTE FUNCTION public.predict_paper_record_funding();
CREATE TRIGGER predict_paper_auto_funding_update AFTER UPDATE OF budget_reset_at ON public.predict_paper_auto
  FOR EACH ROW WHEN (OLD.budget_reset_at IS DISTINCT FROM NEW.budget_reset_at)
  EXECUTE FUNCTION public.predict_paper_record_funding();

CREATE FUNCTION public.predict_paper_budget_fundings_summary(p_user text)
RETURNS TABLE (times bigint, total_micro bigint, last_at timestamptz, last_micro bigint)
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = public AS $$
  SELECT count(*)::bigint, COALESCE(sum(f.amount_micro), 0)::bigint, max(f.created_at),
    (SELECT l.amount_micro FROM public.predict_paper_budget_fundings l WHERE l.privy_user_id = p_user ORDER BY l.created_at DESC LIMIT 1)
  FROM public.predict_paper_budget_fundings f
  WHERE f.privy_user_id = p_user
$$;
REVOKE EXECUTE ON FUNCTION public.predict_paper_budget_fundings_summary(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.predict_paper_budget_fundings_summary(text) TO service_role;

-- The budget each account has today is its first known funding; earlier restarts were never recorded.
INSERT INTO public.predict_paper_budget_fundings (privy_user_id, wallet, amount_micro, created_at)
SELECT privy_user_id, wallet, budget_micro, budget_reset_at FROM public.predict_paper_auto WHERE budget_micro > 0;