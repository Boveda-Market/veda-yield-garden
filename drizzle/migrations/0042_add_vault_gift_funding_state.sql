ALTER TABLE public.vault_gifts DROP CONSTRAINT vault_gifts_status_valid;
ALTER TABLE public.vault_gifts ADD CONSTRAINT vault_gifts_status_valid CHECK (status IN ('awaiting_funding', 'funding', 'pending', 'claiming', 'cancelling', 'claimed', 'cancelled', 'review'));

CREATE INDEX vault_gifts_funding_reserve_idx ON public.vault_gifts (status) WHERE status = 'funding';

COMMENT ON COLUMN public.vault_gifts.status IS 'awaiting_funding → funding → pending → claiming → claimed, or pending → cancelling → cancelled; review blocks automation after an unexpected confirmed receipt.';