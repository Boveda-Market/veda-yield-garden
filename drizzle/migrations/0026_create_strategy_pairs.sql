CREATE TABLE public.strategy_pairs (
  wallet text NOT NULL,
  privy_user_id text NOT NULL,
  btc_position text NOT NULL,
  trump_position text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (wallet, btc_position),
  UNIQUE (wallet, trump_position)
);
GRANT ALL ON public.strategy_pairs TO service_role;
ALTER TABLE public.strategy_pairs ENABLE ROW LEVEL SECURITY;