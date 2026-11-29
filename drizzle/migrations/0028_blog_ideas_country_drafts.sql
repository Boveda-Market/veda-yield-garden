ALTER TABLE public.blog_topic_ideas ADD COLUMN country text NOT NULL DEFAULT 'pr';
ALTER TABLE public.blog_topic_ideas ADD COLUMN draft_es text;
ALTER TABLE public.blog_topic_ideas ADD COLUMN draft_en text;
ALTER TABLE public.blog_topic_ideas ADD COLUMN drafted_at timestamptz;
ALTER TABLE public.blog_topic_ideas DROP CONSTRAINT IF EXISTS blog_topic_ideas_status_check;
ALTER TABLE public.blog_topic_ideas ADD CONSTRAINT blog_topic_ideas_status_check CHECK (status IN ('approved','drafted','ready','written','dismissed'));