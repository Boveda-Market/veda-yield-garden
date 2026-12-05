REVOKE ALL ON TABLE public.autopilot_positions FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.autopilot_positions TO service_role;