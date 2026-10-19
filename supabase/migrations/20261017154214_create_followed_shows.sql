-- Shows a user follows. One row per user and TVmaze show.
--
-- The client writes only the show id. `user_id` is filled in by the database
-- from the JWT, and the policies below only let a user touch rows where
-- `user_id` is their own. Nothing here is readable or writable without signing
-- in: `anon` gets no grants at all.

create table public.followed_shows (
  user_id        uuid        not null default auth.uid()
                             references auth.users (id) on delete cascade,
  tvmaze_show_id integer     not null check (tvmaze_show_id > 0),
  created_at     timestamptz not null default now(),
  primary key (user_id, tvmaze_show_id)
);

-- RLS is on in the same migration that creates the table (D-006).
alter table public.followed_shows enable row level security;

-- New tables are not exposed to the Data API automatically (D-019), and a
-- missing grant fails with 42501 before any policy runs. There is no update
-- grant: a row has nothing to change, only to add or remove.
revoke all on table public.followed_shows from anon, authenticated;
grant select, insert, delete on table public.followed_shows to authenticated;

-- `(select auth.uid())` lets Postgres evaluate the function once per statement
-- instead of once per row.
create policy "Users can view the shows they follow"
  on public.followed_shows for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can follow shows as themselves"
  on public.followed_shows for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can stop following their own shows"
  on public.followed_shows for delete
  to authenticated
  using ((select auth.uid()) = user_id);
