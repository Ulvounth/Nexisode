-- Takes away the right to execute `public.rls_auto_enable()` through the API
-- (F10 step 7, D-037).
--
-- The function is not from these migrations: the dashboard setting "Enable
-- automatic RLS" (D-019) creates it, together with an event trigger that turns
-- Row Level Security on for every new table in `public`. Postgres lets everyone
-- (`public`) execute a new function, so the advisor reports it as a
-- `security definer` function that `anon` and `authenticated` can call. A
-- function returning `event_trigger` cannot be called directly, but nothing
-- needs that right either: Postgres does not check it when the trigger fires.
--
-- A database built from the migrations alone has no such function, so nothing
-- happens there.
do $$
begin
  if to_regprocedure('public.rls_auto_enable()') is not null then
    revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
  end if;
end
$$;
