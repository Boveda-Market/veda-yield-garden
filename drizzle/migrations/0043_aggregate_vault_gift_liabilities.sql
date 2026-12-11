CREATE FUNCTION public.vault_gift_protected_reserve_micro()
RETURNS text
LANGUAGE sql
STABLE
SET search_path = public
AS $$
  SELECT COALESCE(SUM(reserve_charge_micro::numeric), 0)::text
  FROM public.vault_gifts
  WHERE status IN ('funding', 'pending', 'claiming', 'cancelling', 'review');
$$;

REVOKE ALL ON FUNCTION public.vault_gift_protected_reserve_micro() FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.vault_gift_protected_reserve_micro() TO service_role;

COMMENT ON FUNCTION public.vault_gift_protected_reserve_micro() IS 'Exact aggregate of all issued or unclaimed gift cancellation liabilities, in micro-USDC. Service role only.';