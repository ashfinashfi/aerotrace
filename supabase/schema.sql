create extension if not exists "pgcrypto";

create table if not exists public.saved_cities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  country text not null default '',
  lat double precision not null,
  lon double precision not null,
  created_at timestamptz not null default now()
);

create index if not exists saved_cities_user_id_idx on public.saved_cities(user_id);

alter table public.saved_cities enable row level security;

create policy "Users can view their own saved cities"
  on public.saved_cities for select
  using (auth.uid() = user_id);

create policy "Users can insert their own saved cities"
  on public.saved_cities for insert
  with check (auth.uid() = user_id);

create policy "Users can delete their own saved cities"
  on public.saved_cities for delete
  using (auth.uid() = user_id);

create table if not exists public.investigations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  city_name text not null,
  language text not null default 'EN',
  question text not null,
  summary_markdown text not null,
  citations jsonb not null default '[]'::jsonb,
  sandbox_runs jsonb not null default '[]'::jsonb,
  metrics_snapshot jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists investigations_user_id_idx on public.investigations(user_id);

alter table public.investigations enable row level security;

create policy "Users can view their own investigations"
  on public.investigations for select
  using (auth.uid() = user_id);

create policy "Users can insert their own investigations"
  on public.investigations for insert
  with check (auth.uid() = user_id);

create policy "Users can delete their own investigations"
  on public.investigations for delete
  using (auth.uid() = user_id);

create table if not exists public.public_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  city_name text not null,
  country text not null default '',
  lat double precision not null,
  lon double precision not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists public_reports_user_id_idx on public.public_reports(user_id);

alter table public.public_reports enable row level security;

create policy "Anyone can view public incident reports"
  on public.public_reports for select
  using (true);

create policy "Authenticated users can create public incident reports"
  on public.public_reports for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can delete their own public incident reports"
  on public.public_reports for delete
  to authenticated
  using (auth.uid() = user_id);

alter table public.public_reports
  add column if not exists is_taken_down boolean not null default false;

create table if not exists public.grap_status (
  id text primary key default 'delhi-ncr',
  stage integer not null default 0,
  label text not null default 'No Active GRAP Stage',
  source_note text not null default '',
  last_verified_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.grap_status enable row level security;
create policy "Anyone can read grap_status" on public.grap_status for select using (true);

create table if not exists public.station_readings_cache (
  city_key text primary key,
  stations jsonb not null default '[]'::jsonb,
  provider_status jsonb not null default '[]'::jsonb,
  fetched_at timestamptz not null default now()
);

alter table public.station_readings_cache enable row level security;
create policy "Anyone can read station_readings_cache" on public.station_readings_cache for select using (true);
