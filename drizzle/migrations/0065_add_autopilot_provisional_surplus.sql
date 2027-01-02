alter table public.autopilot_positions
  add column if not exists provisional_surplus_raw text;