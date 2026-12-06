REVOKE ALL ON public.journey_attributions FROM anon, authenticated;
GRANT ALL ON public.journey_attributions TO service_role;
CREATE OR REPLACE FUNCTION public.record_journey_observation(p_user text, p_moment text, p_source text DEFAULT 'other', p_guided boolean DEFAULT false, p_completed boolean DEFAULT false)
RETURNS void LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
 IF p_moment NOT IN ('account','guide','card','deposit') OR p_source NOT IN ('wallet','portfolio','catalog','other') THEN RAISE EXCEPTION 'Invalid observation'; END IF;
 INSERT INTO public.journey_attributions(privy_user_id, guide_used_at, guide_source, tour_completed_at, deposit_card_at, deposit_verified_at, deposit_guided)
 VALUES(p_user, CASE WHEN p_guided OR p_moment='guide' THEN now() END, CASE WHEN p_guided OR p_moment='guide' THEN p_source END, CASE WHEN p_completed THEN now() END, CASE WHEN p_moment='card' THEN now() END, CASE WHEN p_moment='deposit' THEN now() END, CASE WHEN p_moment='deposit' THEN p_guided END)
 ON CONFLICT(privy_user_id) DO UPDATE SET
 guide_used_at = CASE WHEN journey_attributions.deposit_verified_at IS NULL THEN COALESCE(journey_attributions.guide_used_at, EXCLUDED.guide_used_at) ELSE journey_attributions.guide_used_at END,
 guide_source = CASE WHEN journey_attributions.deposit_verified_at IS NULL THEN COALESCE(journey_attributions.guide_source, EXCLUDED.guide_source) ELSE journey_attributions.guide_source END,
 tour_completed_at = CASE WHEN journey_attributions.deposit_verified_at IS NULL THEN COALESCE(journey_attributions.tour_completed_at, EXCLUDED.tour_completed_at) ELSE journey_attributions.tour_completed_at END,
 deposit_card_at = COALESCE(journey_attributions.deposit_card_at, EXCLUDED.deposit_card_at),
 deposit_guided = CASE WHEN journey_attributions.deposit_verified_at IS NULL AND p_moment='deposit' THEN journey_attributions.guide_used_at IS NOT NULL OR p_guided ELSE journey_attributions.deposit_guided END,
 deposit_verified_at = COALESCE(journey_attributions.deposit_verified_at, EXCLUDED.deposit_verified_at);
END; $$;
REVOKE ALL ON FUNCTION public.record_journey_observation(text,text,text,boolean,boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_journey_observation(text,text,text,boolean,boolean) TO service_role;