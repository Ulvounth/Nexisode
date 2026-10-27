-- Lets a signed-in user delete their own account (F10 step 5, D-033).
--
-- The client cannot delete a user with the publishable key, and the secret key
-- never goes in the app, so the deletion runs here, with the rights of the
-- function's owner. Deleting the row in `auth.users` removes the user's
-- sessions and refresh tokens, and `on delete cascade` removes their rows in
-- `followed_shows` and `watched_episodes`.
--
-- The function takes no argument. It deletes the user the JWT names, so no
-- caller can name anyone else. An access token that has already been issued
-- stays valid until it expires (an hour at most), but the user is gone, so it
-- reads and writes nothing, and the refresh token no longer exists.
--
-- `security definer` with an empty `search_path` means every name below is
-- schema-qualified and nothing can be shadowed by an object the caller creates.
-- The error code 42501 is what the client already reads as "not signed in".

create function public.delete_own_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller uuid := (select auth.uid());
begin
  if caller is null then
    raise exception 'Not signed in' using errcode = '42501';
  end if;

  -- Deleting an account that is already gone deletes nothing and succeeds: the
  -- user ends up in the state they asked for.
  delete from auth.users where id = caller;
end;
$$;

-- Postgres lets everyone (`public`) execute a new function, and Supabase can
-- grant it to `anon` and `authenticated` as well. Take it all away, then give
-- back only what is needed: only a signed-in user may call this one.
revoke all on function public.delete_own_account() from public, anon, authenticated;
grant execute on function public.delete_own_account() to authenticated;
