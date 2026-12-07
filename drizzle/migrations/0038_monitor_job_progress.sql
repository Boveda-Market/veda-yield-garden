CREATE TABLE public.monitor_job_progress (
 job text PRIMARY KEY CHECK (job IN ('health','migrate','predict','cashapp','pyusd','incoming','treasury','autopilot','range')),
 cursor_value text,
 lease_token uuid,
 lease_until timestamptz,
 last_started_at timestamptz,
 last_completed_at timestamptz,
 last_outcome text CHECK (last_outcome IN ('complete','failed'))
);
GRANT ALL ON public.monitor_job_progress TO service_role;
REVOKE ALL ON public.monitor_job_progress FROM anon, authenticated;
ALTER TABLE public.monitor_job_progress ENABLE ROW LEVEL SECURITY;
INSERT INTO public.monitor_job_progress(job) VALUES ('health'),('migrate'),('predict'),('cashapp'),('pyusd'),('incoming'),('treasury'),('autopilot'),('range');