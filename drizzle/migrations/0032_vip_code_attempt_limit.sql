CREATE TABLE public.affiliate_upgrade_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  privy_user_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.affiliate_upgrade_attempts TO service_role;
ALTER TABLE public.affiliate_upgrade_attempts ENABLE ROW LEVEL SECURITY;
CREATE INDEX affiliate_upgrade_attempts_user_idx ON public.affiliate_upgrade_attempts (privy_user_id, created_at);

CREATE OR REPLACE FUNCTION public.redeem_affiliate_upgrade(_code text, _privy_user_id text)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE v_bps integer;
BEGIN
  IF (SELECT count(*) FROM public.affiliate_upgrade_attempts
       WHERE privy_user_id = _privy_user_id AND created_at > now() - interval '1 hour') >= 5 THEN
    RETURN -1;
  END IF;
  IF _code IS NOT NULL AND length(_code) >= 12 THEN
    UPDATE public.affiliate_upgrade_codes SET times_used = times_used + 1
     WHERE code = _code AND is_active AND times_used < max_uses
       AND NOT EXISTS (SELECT 1 FROM public.affiliate_upgrade_redemptions r WHERE r.code = _code AND r.privy_user_id = _privy_user_id)
    RETURNING share_bps INTO v_bps;
  END IF;
  IF v_bps IS NULL THEN
    INSERT INTO public.affiliate_upgrade_attempts(privy_user_id) VALUES (_privy_user_id);
    DELETE FROM public.affiliate_upgrade_attempts WHERE created_at < now() - interval '1 day';
    RETURN NULL;
  END IF;
  INSERT INTO public.affiliate_upgrade_redemptions(code, privy_user_id) VALUES (_code, _privy_user_id);
  UPDATE public.affiliates SET share_bps = GREATEST(share_bps, v_bps) WHERE privy_user_id = _privy_user_id;
  RETURN v_bps;
END $function$;
REVOKE ALL ON FUNCTION public.redeem_affiliate_upgrade(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.redeem_affiliate_upgrade(text, text) TO service_role;