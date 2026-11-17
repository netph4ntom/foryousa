-- supabase/migrations/01_initial_schema.sql
-- Authoritative schema and RLS policies for A Little Birthday Journey
-- Run this in the Supabase Dashboard SQL Editor or apply via Supabase CLI.

-- 1. Sessions table
create table if not exists public.journey_sessions (
  id uuid primary key,
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  current_stage smallint not null default 1 check (current_stage between 1 and 8),
  game_attempts int not null default 0 check (game_attempts between 0 and 500),
  hint_used boolean not null default false,
  is_replay boolean not null default false
);

-- 2. Responses table (daily_mood and connection questions)
create table if not exists public.birthday_responses (
  id uuid primary key,
  session_id uuid not null references public.journey_sessions(id) on delete cascade,
  question_type text not null check (question_type in ('daily_mood', 'connection')),
  answer text not null check (char_length(answer) between 1 and 200),
  created_at timestamptz not null default now()
);

-- 3. Guestbook entries table
create table if not exists public.guestbook_entries (
  id uuid primary key,
  session_id uuid references public.journey_sessions(id) on delete set null,
  nickname text check (nickname is null or char_length(nickname) <= 40),
  message text not null check (char_length(message) between 1 and 1000),
  created_at timestamptz not null default now()
);

-- Enable Row Level Security (RLS) on all tables
alter table public.journey_sessions enable row level security;
alter table public.birthday_responses enable row level security;
alter table public.guestbook_entries enable row level security;

-- Drop existing policies if re-running
drop policy if exists "anon insert sessions" on public.journey_sessions;
drop policy if exists "anon insert responses" on public.birthday_responses;
drop policy if exists "anon insert guestbook" on public.guestbook_entries;

-- Anonymous visitors may ONLY insert rows matching constraints; NO select, update, or delete policies
create policy "anon insert sessions" on public.journey_sessions
  for insert to anon with check (current_stage = 1 and completed_at is null);

create policy "anon insert responses" on public.birthday_responses
  for insert to anon with check (true);

create policy "anon insert guestbook" on public.guestbook_entries
  for insert to anon with check (true);

-- Revoke all privileges and grant INSERT only to anon
revoke all on public.journey_sessions, public.birthday_responses, public.guestbook_entries from anon;
grant insert on public.journey_sessions, public.birthday_responses, public.guestbook_entries to anon;

-- Secure progress update function (executed via RPC, prevents direct UPDATE by anon)
create or replace function public.update_session_progress(
  p_id uuid,
  p_stage smallint,
  p_attempts int,
  p_hint boolean,
  p_completed boolean
) returns void language sql security definer set search_path = public as $$
  update public.journey_sessions
  set current_stage = greatest(current_stage, p_stage),
      game_attempts = least(p_attempts, 500),
      hint_used = p_hint,
      completed_at = case when p_completed then now() else completed_at end
  where id = p_id;
$$;

revoke all on function public.update_session_progress from public;
grant execute on function public.update_session_progress to anon;

