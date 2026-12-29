CREATE TABLE public.predict_real_plays (
  signature TEXT PRIMARY KEY,
  privy_user_id TEXT NOT NULL,
  wallet TEXT NOT NULL,
  market_id TEXT NOT NULL,
  asset TEXT NOT NULL CHECK (asset IN ('BTC', 'ETH', 'SOL')),
  round_window TEXT NOT NULL CHECK (round_window IN ('5m', '15m', '4h')),
  side TEXT NOT NULL CHECK (side IN ('up', 'down')),
  cost_micro BIGINT NOT NULL CHECK (cost_micro > 0),
  order_pubkey TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX predict_real_plays_user_created_idx
  ON public.predict_real_plays (privy_user_id, created_at DESC);

GRANT ALL ON public.predict_real_plays TO service_role;

ALTER TABLE public.predict_real_plays ENABLE ROW LEVEL SECURITY;