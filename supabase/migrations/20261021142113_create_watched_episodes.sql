-- Episodes a user has marked as watched. One row per user and TVmaze episode.
--
-- The client writes only the episode id and the show id. `user_id` is filled in
-- by the database from the JWT, and the policies below only let a user touch
-- rows where `user_id` is their own. Nothing here is readable or writable
-- without signing in: `anon` gets no grants at all.
--
-- There is no foreign key to `followed_shows`: the history stays when the user
-- stops following a show (D-023). It is deleted with the account, through
-- `auth.users`.
--
-- `tvmaze_show_id` is not needed to find the next episode to watch (episode ids
-- are unique at TVmaze), but it lets us query or delete per show in SQL, and it
-- cannot be filled in later without fetching every show from TVmaze. The
-- database does not check that the episode belongs to the show; a wrong value
-- only affects the user's own rows.

create table public.watched_episodes (
  user_id           uuid        not null default auth.uid()
                                references auth.users (id) on delete cascade,
  tvmaze_episode_id integer     not null check (tvmaze_episode_id > 0),
  tvmaze_show_id    integer     not null check (tvmaze_show_id > 0),
  created_at        timestamptz not null default now(),
  primary key (user_id, tvmaze_episode_id)
);

-- RLS is on in the same migration that creates the table (D-006).
alter table public.watched_episodes enable row level security;

-- New tables are not exposed to the Data API automatically (D-019), and a
-- missing grant fails with 42501 before any policy runs. There is no update
-- grant: a row has nothing to change, only to add or remove.
revoke all on table public.watched_episodes from anon, authenticated;
grant select, insert, delete on table public.watched_episodes to authenticated;

-- `(select auth.uid())` lets Postgres evaluate the function once per statement
-- instead of once per row.
create policy "Users can view the episodes they have watched"
  on public.watched_episodes for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can mark episodes as watched as themselves"
  on public.watched_episodes for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can mark their own episodes as unwatched"
  on public.watched_episodes for delete
  to authenticated
  using ((select auth.uid()) = user_id);
