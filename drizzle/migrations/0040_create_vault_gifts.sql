CREATE TABLE public.vault_gifts (
  id uuid PRIMARY KEY,
  sender_privy_id text NOT NULL,
  sender_wallet text NOT NULL,
  vault_id text NOT NULL,
  amount_micro text NOT NULL,
  reserve_lamports text NOT NULL,
  rent_lamports text NOT NULL,
  reserve_market_micro text NOT NULL,
  reserve_charge_micro text NOT NULL,
  custody_wallet text NOT NULL UNIQUE,
  claim_hash text NOT NULL UNIQUE,
  recipient_email text,
  message text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'awaiting_funding',
  funding_signature text UNIQUE,
  funding_blockhash text,
  funding_last_valid_block_height bigint,
  cancel_signature text UNIQUE,
  cancel_blockhash text,
  cancel_last_valid_block_height bigint,
  claimed_by_privy_id text,
  claimed_wallet text,
  funded_at timestamptz,
  claimed_at timestamptz,
  cancelled_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT vault_gifts_amount_valid CHECK (amount_micro ~ '^[0-9]+$' AND amount_micro::bigint BETWEEN 5000000 AND 5000000000),
  CONSTRAINT vault_gifts_reserve_valid CHECK (reserve_lamports ~ '^[0-9]+$' AND reserve_lamports::bigint > 0),
  CONSTRAINT vault_gifts_rent_valid CHECK (rent_lamports ~ '^[0-9]+$' AND rent_lamports::bigint >= 0),
  CONSTRAINT vault_gifts_market_valid CHECK (reserve_market_micro ~ '^[0-9]+$' AND reserve_market_micro::bigint > 0),
  CONSTRAINT vault_gifts_charge_valid CHECK (reserve_charge_micro ~ '^[0-9]+$' AND reserve_charge_micro::bigint > 0),
  CONSTRAINT vault_gifts_claim_hash_valid CHECK (claim_hash ~ '^[0-9a-f]{64}$'),
  CONSTRAINT vault_gifts_status_valid CHECK (status IN ('awaiting_funding', 'pending', 'cancelling', 'claimed', 'cancelled', 'review')),
  CONSTRAINT vault_gifts_message_length CHECK (char_length(message) <= 280),
  CONSTRAINT vault_gifts_recipient_email_length CHECK (recipient_email IS NULL OR char_length(recipient_email) <= 254)
);

GRANT ALL ON public.vault_gifts TO service_role;

ALTER TABLE public.vault_gifts ENABLE ROW LEVEL SECURITY;

CREATE INDEX vault_gifts_sender_created_idx ON public.vault_gifts (sender_privy_id, created_at DESC);
CREATE INDEX vault_gifts_protected_reserves_idx ON public.vault_gifts (status) WHERE status IN ('pending', 'cancelling');

COMMENT ON TABLE public.vault_gifts IS 'Temporary custodial vault gifts. Private service-role records; raw claim tokens are never stored.';
COMMENT ON COLUMN public.vault_gifts.claim_hash IS 'SHA-256 hex of the bearer claim token; the raw token is never stored.';
COMMENT ON COLUMN public.vault_gifts.reserve_lamports IS 'Native SOL lamports segregated for the recipient at gift creation; not a dollar-denominated promise.';
COMMENT ON COLUMN public.vault_gifts.status IS 'awaiting_funding → pending → claimed or cancelling → cancelled; review blocks automation after an unexpected confirmed receipt.';