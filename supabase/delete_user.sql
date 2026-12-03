-- Lets a signed-in user delete their own account (used by deleteAccount in src/features/auth/authService.js).
-- Run this once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
--
-- It runs with the owner's rights (security definer) so it can delete from auth.users,
-- but it only ever touches the row matching auth.uid(), i.e. the caller.

create or replace function public.delete_user()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
    uid uuid := auth.uid();
begin
    if uid is null then
        raise exception 'Not signed in';
    end if;

    delete from public.journal_entries where user_id = uid;
    delete from public.recipes where user_id = uid;
    delete from public.users where id = uid;
    delete from auth.users where id = uid;
end;
$$;

-- only signed-in users may call it
revoke execute on function public.delete_user() from public, anon;
grant execute on function public.delete_user() to authenticated;
