CREATE TABLE public.strategy_autopilot_credits (
 target_position text PRIMARY KEY,
 wallet text NOT NULL,
 source_position text NOT NULL,
 source_vault text NOT NULL CHECK (source_vault IN ('btc','trump')),
 target_vault text NOT NULL CHECK (target_vault IN ('btc','trump')),
 state text NOT NULL CHECK (state IN ('harvesting','ready','consuming','done','failed')),
 harvest_signature text NOT NULL,
 harvest_blockhash text NOT NULL,
 harvest_height bigint NOT NULL,
 harvest_submitted_at timestamptz NOT NULL,
 credit_micro text NOT NULL DEFAULT '0' CHECK (credit_micro ~ '^[0-9]+$'),
 cash_floor_micro text NOT NULL CHECK (cash_floor_micro ~ '^[0-9]+$'),
 minimum_credit_micro text NOT NULL CHECK (minimum_credit_micro ~ '^[0-9]+$'),
 rebalance_signature text,
 rebalance_blockhash text,
 rebalance_height bigint,
 rebalance_submitted_at timestamptz,
 updated_at timestamptz NOT NULL DEFAULT now(),
 CHECK (target_position <> source_position AND target_vault <> source_vault)
);
REVOKE ALL ON public.strategy_autopilot_credits FROM anon, authenticated;
GRANT ALL ON public.strategy_autopilot_credits TO service_role;
ALTER TABLE public.strategy_autopilot_credits ENABLE ROW LEVEL SECURITY;
COMMENT ON TABLE public.strategy_autopilot_credits IS 'Service-only durable earned-USDC credits for paired Bitcoin/TRUMP Autopilot; never wallet authorization.';