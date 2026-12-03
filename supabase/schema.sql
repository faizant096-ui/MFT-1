-- KarobarDesk Supabase Schema & Row-Level Security Policies
-- Run this script once in the Supabase SQL Editor for project wvdyyleazjlwkxqyepzy.

create table if not exists public.dealer_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  completed boolean not null default false,
  full_name text not null default '',
  member_since text not null default 'Nov 2026',
  company_name text not null default '',
  tax_id text not null default '',
  country text not null default '',
  currency text not null default 'EUR',
  phone text not null default '',
  address_line_1 text not null default '',
  address_line_2 text not null default '',
  city text not null default '',
  state_region text not null default '',
  postal_code text not null default '',
  logo_url text,
  updated_at timestamptz not null default now()
);

create table if not exists public.watches (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  stock_no text not null,
  brand text not null,
  model text not null,
  reference text not null default '',
  year integer,
  scope_of_delivery text not null default 'Full set',
  condition text not null default 'New',
  dial text not null default '',
  cost_price numeric not null default 0,
  asking_price numeric not null default 0,
  business_unit text not null default '',
  status text not null default 'published',
  photo_target_set boolean not null default false,
  intake_checked boolean not null default false,
  service_assessed boolean not null default false,
  photos jsonb not null default '[]'::jsonb,
  created_at_ms bigint not null
);

create index if not exists watches_user_created_idx on public.watches (user_id, created_at_ms desc);

create table if not exists public.sales (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  watch_title text not null,
  client_name text not null,
  sale_price numeric not null default 0,
  cost_price numeric not null default 0,
  sale_date text not null,
  invoiced boolean not null default true
);

create index if not exists sales_user_idx on public.sales (user_id);

create table if not exists public.clients (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  email text not null,
  tier text not null default 'Active',
  follow_up_due boolean not null default false
);

create index if not exists clients_user_idx on public.clients (user_id);

-- Enforce Row-Level Security on every table
alter table public.dealer_profiles enable row level security;
alter table public.watches enable row level security;
alter table public.sales enable row level security;
alter table public.clients enable row level security;

create policy "Users manage own dealer profile"
  on public.dealer_profiles
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users manage own watches"
  on public.watches
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users manage own sales"
  on public.sales
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users manage own clients"
  on public.clients
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
