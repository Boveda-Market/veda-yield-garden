CREATE TABLE public.incoming_deposits (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), privy_user_id text NOT NULL, wallet text NOT NULL, source text NOT NULL CHECK (source IN ('venmo','paypal','robinhood','bitso','coinbase','kraken','binance','billetera')), mode text NOT NULL CHECK (mode IN ('direct','pyusd')), quote_id uuid UNIQUE, shift_id text UNIQUE, deposit_address text, deposit_amount text, settle_amount text, baseline_micro text, received_micro text, settle_hash text, status text NOT NULL DEFAULT 'quoted', credited boolean NOT NULL DEFAULT false, closed boolean NOT NULL DEFAULT false, notified boolean NOT NULL DEFAULT false, notification_lock_until timestamptz, expires_at timestamptz NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.incoming_deposits TO service_role;
ALTER TABLE public.incoming_deposits ENABLE ROW LEVEL SECURITY;
CREATE UNIQUE INDEX incoming_deposits_active_wallet ON public.incoming_deposits(privy_user_id,wallet) WHERE closed = false;
CREATE INDEX incoming_deposits_pending ON public.incoming_deposits(created_at) WHERE notified = false;