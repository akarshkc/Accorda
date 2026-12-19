-- Accord: run once in Supabase > SQL Editor > New query > Run.
-- Rule for every future change: only "create ... if not exists" and "alter table ... add column if not exists". Never drop or rename a table or column, so people's saved data always survives an update.
-- Each person can only read and change their own profile and collection.

create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  name text,
  gender text check (gender in ('female','male','other')),
  age int check (age between 13 and 110),
  age_year int,                       -- year the age was entered; the app adds a year each year
  city text, lat double precision, lon double precision,
  suggest text default 'a' check (suggest in ('a','f','m')),
  theme text default 'system' check (theme in ('system','light','dark')),
  updated_at timestamptz default now()
);
alter table public.profiles enable row level security;
drop policy if exists "own profile" on public.profiles;
create policy "own profile" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

create table if not exists public.collection (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  pid text,                           -- perfume id (Accord list or OurScent)
  src text not null check (src in ('db','os','custom')),
  name text not null,
  brand text,
  custom jsonb,                       -- notes the person typed in themselves
  added_at timestamptz default now()
);
alter table public.collection enable row level security;
drop policy if exists "own collection" on public.collection;
create policy "own collection" on public.collection
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create unique index if not exists collection_one_each
  on public.collection (user_id, src, coalesce(pid, lower(name)));

-- Favourites: perfumes a person has hearted, owned or not.
create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  pid text not null,
  src text not null check (src in ('db','os','custom')),
  name text,
  brand text,
  added_at timestamptz default now()
);
alter table public.favorites enable row level security;
drop policy if exists "own favorites" on public.favorites;
create policy "own favorites" on public.favorites
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create unique index if not exists favorites_one_each on public.favorites (user_id, src, pid);

-- Wishlist: perfumes the person wants to buy (same shape as favorites)
create table if not exists public.wishlist (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  pid text not null,
  src text not null check (src in ('db','os','custom')),
  name text,
  brand text,
  added_at timestamptz default now()
);
alter table public.wishlist enable row level security;
drop policy if exists "own wishlist" on public.wishlist;
create policy "own wishlist" on public.wishlist
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create unique index if not exists wishlist_one_each on public.wishlist (user_id, src, pid);
