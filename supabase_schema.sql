-- ============================================================
-- Run this once in: Supabase Dashboard → SQL Editor → Run
-- ============================================================

-- 1. User profiles (one row per auth user, auto-created on sign-up)
create table if not exists public.profiles (
  id               uuid    primary key references auth.users on delete cascade,
  username         text,
  xp               integer not null default 0,
  streak           integer not null default 0,
  last_played_date date,
  created_at       timestamptz not null default now()
);

-- Migration: add username to existing profiles table (safe to run even if column exists)
alter table public.profiles add column if not exists username text;

-- 2. Lesson content
create table if not exists public.lessons_v3 (
  id             uuid    primary key default gen_random_uuid(),
  chapter_number integer not null,
  part           text    not null,          -- e.g. '1A', '1B'
  title          text,
  content        jsonb   not null,          -- array of exercise objects [{t, p, w, ok, no, ...}]
  created_at     timestamptz not null default now(),
  unique (chapter_number, part)
);

alter table public.lessons_v3 enable row level security;
create policy "lessons readable by all authenticated"
  on public.lessons_v3 for select to authenticated using (true);

-- 3. Lesson completion records
create table if not exists public.lesson_progress (
  id           uuid    primary key default gen_random_uuid(),
  user_id      uuid    not null references public.profiles(id) on delete cascade,
  lesson_key   text    not null,                 -- e.g. 'L1A', 'L1B'
  xp_earned    integer not null default 0,
  time_seconds integer not null default 0,
  completed_at timestamptz not null default now(),
  unique (user_id, lesson_key)
);

-- 3. Auto-create a profile row whenever someone signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 4. Row Level Security — users can only touch their own data
alter table public.profiles        enable row level security;
alter table public.lesson_progress enable row level security;

create policy "own profile read"   on public.profiles        for select using (auth.uid() = id);
create policy "own profile update" on public.profiles        for update using (auth.uid() = id);
create policy "own progress read"  on public.lesson_progress for select using (auth.uid() = user_id);
create policy "own progress write" on public.lesson_progress for insert with check (auth.uid() = user_id);
create policy "own progress update"on public.lesson_progress for update using (auth.uid() = user_id);

-- 5. Czat — wiadomości między użytkownikami
-- Uruchom w Supabase Dashboard → SQL Editor
create table if not exists public.messages (
  id             uuid        primary key default gen_random_uuid(),
  from_user_id   uuid        not null references auth.users on delete cascade,
  to_user_id     uuid        not null references auth.users on delete cascade,
  content        text        not null check (char_length(content) > 0),
  created_at     timestamptz not null default now()
);

alter table public.messages enable row level security;

create policy "read own messages"
  on public.messages for select
  using (auth.uid() = from_user_id or auth.uid() = to_user_id);

create policy "send message"
  on public.messages for insert
  with check (auth.uid() = from_user_id);

-- Włącz Supabase Realtime dla tabeli messages (wymagane do powiadomień)
alter publication supabase_realtime add table public.messages;

-- Dodaj xp_earned do user_progress jeśli nie istnieje
alter table public.user_progress add column if not exists xp_earned integer not null default 0;

-- Preferencja powiadomień o wiadomościach
alter table public.users add column if not exists msg_notifications boolean not null default true;

-- Usuwanie konta przez zalogowanego użytkownika (wywołaj: supabase.rpc('delete_user'))
-- Usuń cascade z profiles → auth.users żeby dane rankingowe zostały po usunięciu konta
alter table public.profiles drop constraint if exists profiles_id_fkey;
alter table public.profiles add constraint profiles_id_fkey
  foreign key (id) references auth.users(id) on delete set null deferrable initially deferred;

-- Usuń konto: tylko auth, dane publiczne zostają
create or replace function public.delete_user()
returns void
language plpgsql
security definer set search_path = ''
as $$
begin
  delete from auth.users where id = auth.uid();
end;
$$;
