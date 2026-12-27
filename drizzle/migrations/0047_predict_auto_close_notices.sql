CREATE TABLE public.predict_auto_close_notices (
 signature text PRIMARY KEY,
 privy_user_id text NOT NULL,
 wallet text NOT NULL,
 position text NOT NULL,
 reason text NOT NULL CHECK (reason IN ('trail','stop')),
 title text NOT NULL,
 cost_micro text NOT NULL CHECK (cost_micro ~ '^[0-9]{1,20}$'),
 estimate_micro text NOT NULL CHECK (estimate_micro ~ '^[0-9]{1,20}$'),
 created_at timestamptz NOT NULL DEFAULT now(),
 seen boolean NOT NULL DEFAULT false,
 dismissed boolean NOT NULL DEFAULT false
);
GRANT ALL ON public.predict_auto_close_notices TO service_role;
REVOKE ALL ON public.predict_auto_close_notices FROM anon, authenticated;
ALTER TABLE public.predict_auto_close_notices ENABLE ROW LEVEL SECURITY;
CREATE INDEX predict_auto_close_notices_owner_idx ON public.predict_auto_close_notices(privy_user_id, created_at DESC, signature);