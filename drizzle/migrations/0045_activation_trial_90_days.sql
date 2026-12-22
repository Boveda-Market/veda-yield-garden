CREATE TABLE public.activation_attempts (
  signature text PRIMARY KEY,
  privy_user_id text NOT NULL,
  wallet text NOT NULL,
  fee_micro text NOT NULL,
  last_valid_block_height bigint NOT NULL DEFAULT 0,
  confirmed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX activation_attempts_user_idx ON public.activation_attempts (privy_user_id, created_at);
ALTER TABLE public.activation_attempts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.activation_attempts FROM anon, authenticated;
GRANT ALL ON public.activation_attempts TO service_role;
COMMENT ON TABLE public.activation_attempts IS 'Treasury-payer signatures of prepared $5 activations. Service role only.';

CREATE TABLE public.activation_trials (
  privy_user_id text PRIMARY KEY,
  wallet text NOT NULL,
  activation_signature text NOT NULL,
  activated_at timestamptz NOT NULL,
  status text NOT NULL DEFAULT 'active',
  clean_through text,
  refund_signature text,
  refund_last_valid_block_height bigint,
  refund_locked_at timestamptz,
  refunded_at timestamptz,
  forfeit_signature text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT activation_trials_status_check CHECK (status IN ('active', 'refunding', 'refunded', 'forfeited'))
);
CREATE INDEX activation_trials_open_idx ON public.activation_trials (status, activated_at);
ALTER TABLE public.activation_trials ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.activation_trials FROM anon, authenticated;
GRANT ALL ON public.activation_trials TO service_role;
COMMENT ON TABLE public.activation_trials IS '90-day refundable first activation, one per account. Service role only.';