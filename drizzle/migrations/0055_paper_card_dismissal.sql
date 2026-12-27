ALTER TABLE public.predict_paper_plays ADD COLUMN dismissed_at timestamptz;
COMMENT ON COLUMN public.predict_paper_plays.dismissed_at IS 'Owner dismissed the analysis card; financial test history remains intact.';
CREATE INDEX predict_paper_visible_cards_idx ON public.predict_paper_plays (privy_user_id, opened_at DESC, play_id DESC) WHERE auto AND dismissed_at IS NULL;