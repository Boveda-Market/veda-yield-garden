CREATE OR REPLACE FUNCTION public.redeem_affiliate_upgrade(_code text, _privy_user_id text)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE v_bps integer;
BEGIN
  IF _code IS NULL OR length(_code) < 12 THEN RETURN NULL; END IF;
  UPDATE public.affiliate_upgrade_codes SET times_used = times_used + 1
   WHERE code = _code AND is_active AND times_used < max_uses
     AND NOT EXISTS (SELECT 1 FROM public.affiliate_upgrade_redemptions r WHERE r.code = _code AND r.privy_user_id = _privy_user_id)
  RETURNING share_bps INTO v_bps;
  IF v_bps IS NULL THEN RETURN NULL; END IF;
  INSERT INTO public.affiliate_upgrade_redemptions(code, privy_user_id) VALUES (_code, _privy_user_id);
  UPDATE public.affiliates SET share_bps = GREATEST(share_bps, v_bps) WHERE privy_user_id = _privy_user_id;
  RETURN v_bps;
END $function$;