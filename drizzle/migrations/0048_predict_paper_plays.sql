CREATE TABLE public.predict_paper_plays (
 privy_user_id text NOT NULL,
 play_id text NOT NULL CHECK (char_length(play_id) BETWEEN 1 AND 200),
 wallet text NOT NULL,
 asset text NOT NULL,
 round_window text NOT NULL,
 seconds integer NOT NULL CHECK (seconds IN (300, 900)),
 side text NOT NULL CHECK (side IN ('up','down')),
 round_id text NOT NULL,
 opened_at timestamptz NOT NULL,
 round_close_at timestamptz NOT NULL,
 closed_at timestamptz NOT NULL,
 outcome text NOT NULL CHECK (outcome IN ('trail','stop','ended')),
 cost_micro bigint NOT NULL CHECK (cost_micro > 0),
 contracts_micro bigint NOT NULL CHECK (contracts_micro > 0),
 entry_price numeric NOT NULL CHECK (entry_price > 0 AND entry_price < 1),
 peak_micro bigint NOT NULL CHECK (peak_micro >= 0),
 final_micro bigint NOT NULL CHECK (final_micro >= 0),
 shielded boolean NOT NULL DEFAULT false,
 round_complete boolean NOT NULL DEFAULT false,
 events jsonb NOT NULL DEFAULT '[]'::jsonb,
 price_path jsonb NOT NULL DEFAULT '[]'::jsonb,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY (privy_user_id, play_id)
);
GRANT ALL ON public.predict_paper_plays TO service_role;
REVOKE ALL ON public.predict_paper_plays FROM anon, authenticated;
ALTER TABLE public.predict_paper_plays ENABLE ROW LEVEL SECURITY;
CREATE INDEX predict_paper_plays_owner_idx ON public.predict_paper_plays(privy_user_id, opened_at DESC);