-- Run this SQL in Supabase -> SQL Editor if you want to store Member Orders & License Keys.
-- Supabase Auth (Sign Up / Login) already works immediately without running this script.

create table if not exists public.member_licenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  product_name text not null,
  license_key text not null,
  status text not null default 'active',
  created_at timestamptz not null default now()
);

alter table public.member_licenses enable row level security;

create policy "Users can view their own licenses"
  on public.member_licenses
  for select
  using (auth.uid() = user_id);
