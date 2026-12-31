ALTER TABLE public.monitor_job_progress DROP CONSTRAINT IF EXISTS monitor_job_progress_job_check;
ALTER TABLE public.monitor_job_progress ADD CONSTRAINT monitor_job_progress_job_check CHECK (job IN ('health','migrate','predict','cashapp','pyusd','incoming','treasury','autopilot','range','owner'));
INSERT INTO public.monitor_job_progress(job) VALUES ('owner') ON CONFLICT (job) DO NOTHING;