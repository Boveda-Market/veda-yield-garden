ALTER TABLE public.vault_gifts ADD COLUMN claim_signature text UNIQUE;
ALTER TABLE public.vault_gifts ADD COLUMN claim_blockhash text;
ALTER TABLE public.vault_gifts ADD COLUMN claim_last_valid_block_height bigint;

ALTER TABLE public.vault_gifts DROP CONSTRAINT vault_gifts_status_valid;
ALTER TABLE public.vault_gifts ADD CONSTRAINT vault_gifts_status_valid CHECK (status IN ('awaiting_funding', 'pending', 'claiming', 'cancelling', 'claimed', 'cancelled', 'review'));

CREATE INDEX vault_gifts_claiming_reserve_idx ON public.vault_gifts (status) WHERE status IN ('claiming', 'review');

COMMENT ON COLUMN public.vault_gifts.status IS 'awaiting_funding → pending → claiming → claimed, or pending → cancelling → cancelled; review blocks automation after an unexpected confirmed receipt.';