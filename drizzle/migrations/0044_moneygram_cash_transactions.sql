CREATE TABLE public.moneygram_transactions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 privy_user_id text NOT NULL,
 wallet text NOT NULL,
 flow text NOT NULL CHECK (flow IN ('cash-out','cash-in')),
 sandbox boolean NOT NULL,
 session_id text NOT NULL,
 gross_units bigint NOT NULL DEFAULT 0 CHECK (gross_units >= 0),
 net_units bigint NOT NULL DEFAULT 0 CHECK (net_units >= 0 AND net_units <= gross_units),
 ramps_id text UNIQUE,
 mgi_id text,
 status text NOT NULL DEFAULT 'opened',
 prepared_at timestamptz,
 signature text,
 notified text,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.moneygram_transactions TO service_role;
ALTER TABLE public.moneygram_transactions ENABLE ROW LEVEL SECURITY;
CREATE INDEX moneygram_transactions_owner_idx ON public.moneygram_transactions (privy_user_id, created_at DESC);
CREATE INDEX moneygram_transactions_mgi_idx ON public.moneygram_transactions (mgi_id) WHERE mgi_id IS NOT NULL;
COMMENT ON TABLE public.moneygram_transactions IS 'Private MoneyGram Ramps cash-out/cash-in tracking; no pickup codes or KYC data; accessed only by service role after Privy authorization.';