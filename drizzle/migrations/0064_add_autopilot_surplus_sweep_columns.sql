alter table public.autopilot_positions
  add column if not exists surplus_raw text,
  add column if not exists pending_sweep_raw text;