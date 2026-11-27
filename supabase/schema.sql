-- DTO West · ONENESS Team Outing 2026 — database setup
-- Paste this whole file into Supabase → SQL Editor → New query → Run.
-- Run it once on a fresh project.

-- 1. Settings (exactly one row)
create table if not exists public.settings (
  id int primary key default 1 check (id = 1),
  announcement text not null default '',
  leaderboard_mode text not null default 'auto'
    check (leaderboard_mode in ('auto', 'open', 'closed')),
  feedback_open boolean not null default true,
  updated_at timestamptz not null default now()
);
insert into public.settings (id) values (1) on conflict (id) do nothing;

-- 2. Participants (added by admins)
create table if not exists public.participants (
  id bigint generated always as identity primary key,
  name text not null check (char_length(btrim(name)) between 1 and 80),
  team text not null check (team in ('green', 'red', 'blue', 'yellow')),
  category text check (category is null or char_length(category) <= 30),
  created_at timestamptz not null default now()
);
create index if not exists participants_team_idx on public.participants (team);

-- 3. Games — each game carries its own points (25/15 for most, 100/60 for box cricket)
create table if not exists public.games (
  id bigint generated always as identity primary key,
  name text not null check (char_length(btrim(name)) between 1 and 80),
  description text not null default '' check (char_length(description) <= 300),
  players text not null default '' check (char_length(players) <= 60),
  duration text not null default '' check (char_length(duration) <= 30),
  win_points int not null default 25 check (win_points between 1 and 1000),
  runner_points int not null default 15 check (runner_points between 0 and 1000),
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- 4. Score log — points are never edited, only added or voided
create table if not exists public.score_entries (
  id bigint generated always as identity primary key,
  game_id bigint not null references public.games (id) on delete restrict,
  team text not null check (team in ('green', 'red', 'blue', 'yellow')),
  place text not null check (place in ('win', 'run')),
  points int not null check (points between 0 and 1000),
  voided boolean not null default false,
  voided_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists score_entries_game_idx on public.score_entries (game_id);
-- A team can only score once per game (blocks accidental double taps)
create unique index if not exists score_entries_one_active_per_team
  on public.score_entries (game_id, team) where not voided;

-- 5. Pre-event cheers
create table if not exists public.cheers (
  team text primary key check (team in ('green', 'red', 'blue', 'yellow')),
  count bigint not null default 0
);
insert into public.cheers (team) values ('green'), ('red'), ('blue'), ('yellow')
  on conflict (team) do nothing;

create or replace function public.cheer(p_new text, p_old text default null)
returns void
language sql
as $$
  update public.cheers set count = count + 1 where team = p_new;
  update public.cheers set count = greatest(count - 1, 0)
    where p_old is not null and p_old <> p_new and team = p_old;
$$;

-- 6. Post-event anonymous feedback (no names, phones, emails or IPs)
create table if not exists public.feedback (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  food smallint not null check (food between 1 and 5),
  venue smallint not null check (venue between 1 and 5),
  games smallint not null check (games between 1 and 5),
  overall smallint not null check (overall between 1 and 10),
  more_events text not null check (more_events in ('yes', 'maybe', 'no')),
  top_games bigint[] not null default '{}' check (cardinality(top_games) <= 4),
  comment text check (comment is null or char_length(comment) <= 1000)
);

-- 7. Lock everything down. The website talks to the database only from the
--    server with the service-role key, so the public anon key gets no access.
alter table public.settings      enable row level security;
alter table public.participants  enable row level security;
alter table public.games         enable row level security;
alter table public.score_entries enable row level security;
alter table public.cheers        enable row level security;
alter table public.feedback      enable row level security;

revoke all on function public.cheer(text, text) from public, anon, authenticated;

-- Newer Supabase projects no longer grant table access to the API roles
-- automatically, so give the server's service_role key explicit access.
grant usage on schema public to service_role;
grant select, insert, update, delete on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;
grant execute on function public.cheer(text, text) to service_role;

-- 8. The Oneness Cup 2026 games from the flyer (only inserted if the table is empty).
--    Game #10 wasn't on the flyer — add it from Admin → Games.
insert into public.games (name, description, players, duration, win_points, runner_points, sort_order)
select * from (values
  ('🎈 Balloon Relay Race (Men)', 'Team members carry a balloon from one point to another without using their hands — teamwork, coordination and communication.', '2 men per team', '5 min', 25, 15, 1),
  ('🎈 Balloon Relay Race (Women)', 'Team members carry a balloon from one point to another without using their hands — teamwork, coordination and communication.', '2 women per team', '5 min', 25, 15, 2),
  ('🔵 Ring of Unity', 'Hold hands in a circle and pass a giant ring through the whole group without letting go.', '8 members per team', '5 min', 25, 15, 3),
  ('🪙 Coin Transfer Challenge (Women)', 'Transfer coins from one plate to another within the time limit. Focus and precision win this one.', '1 woman per team', '5 min', 25, 15, 4),
  ('🥤 Cup Fort Challenge (Men)', 'Build the tallest, most stable fort out of paper cups before time runs out.', '1 man per team', '5 min', 25, 15, 5),
  ('🍔 Bun Bite Challenge (Men)', 'Eat a hanging bun without using your hands. Fastest finisher wins.', '1 man per team', '5 min', 25, 15, 6),
  ('🍔 Bun Bite Challenge (Women)', 'Eat a hanging bun without using your hands. Fastest finisher wins.', '1 woman per team', '5 min', 25, 15, 7),
  ('🎈 Pop the Balloon', 'Race to burst the balloons as quickly as possible. The fastest team takes it.', '5 members per team', '5 min', 25, 15, 8),
  ('💧 Fill the Bottle, Win the Prize', 'Work together to carry water and fill a bottle up to the marked level before the timer ends.', '4 members per team', '10 min', 25, 15, 9),
  ('🏏 Box Cricket (Men)', 'Fast-paced box cricket for men — batting, bowling and fielding in a compact arena.', 'Team based', '30 min', 100, 60, 11),
  ('🏏 Box Cricket (Women)', 'Fast-paced box cricket for women — teamwork, strategy and sportsmanship.', 'Team based', '30 min', 100, 60, 12)
) as v(name, description, players, duration, win_points, runner_points, sort_order)
where not exists (select 1 from public.games);
