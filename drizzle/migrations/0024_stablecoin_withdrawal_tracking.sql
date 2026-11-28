CREATE TABLE public.stablecoin_withdrawals (
 quote_id uuid PRIMARY KEY,
 privy_user_id text NOT NULL,
 wallet text NOT NULL,
 destination text NOT NULL CHECK (destination IN ('venmo','paypal')),
 deposit_amount text NOT NULL,
 settle_amount text NOT NULL,
 expires_at timestamptz NOT NULL,
 shift_id text UNIQUE,
 deposit_address text,
 signature text,
 status text NOT NULL DEFAULT 'quoted',
 started_notified boolean NOT NULL DEFAULT false,
 completed_notified boolean NOT NULL DEFAULT false,
 notification_lock_until timestamptz,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.stablecoin_withdrawals TO service_role;
ALTER TABLE public.stablecoin_withdrawals ENABLE ROW LEVEL SECURITY;
CREATE INDEX stablecoin_withdrawals_pending_idx ON public.stablecoin_withdrawals (created_at) WHERE completed_notified = false;
CREATE INDEX stablecoin_withdrawals_owner_idx ON public.stablecoin_withdrawals (privy_user_id, created_at);
COMMENT ON TABLE public.stablecoin_withdrawals IS 'Private fixed PYUSD quotes and provider-verified Venmo/PayPal withdrawal tracking; accessed only by service role after Privy authorization.';