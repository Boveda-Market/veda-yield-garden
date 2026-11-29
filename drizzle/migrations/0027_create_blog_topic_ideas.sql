CREATE TABLE public.blog_topic_ideas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seed text NOT NULL,
  title_es text NOT NULL,
  title_en text NOT NULL,
  query text NOT NULL,
  intent text NOT NULL CHECK (intent IN ('dudas','miedos','comparativas')),
  why text NOT NULL,
  score integer NOT NULL CHECK (score BETWEEN 1 AND 10),
  status text NOT NULL DEFAULT 'approved' CHECK (status IN ('approved','written','dismissed')),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.blog_topic_ideas TO service_role;
ALTER TABLE public.blog_topic_ideas ENABLE ROW LEVEL SECURITY;