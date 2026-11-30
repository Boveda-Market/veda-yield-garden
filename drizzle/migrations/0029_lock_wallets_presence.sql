REVOKE ALL ON public.verified_wallets FROM anon, authenticated;
REVOKE ALL ON public.app_presence FROM anon, authenticated;
GRANT ALL ON public.verified_wallets TO service_role;
GRANT ALL ON public.app_presence TO service_role;