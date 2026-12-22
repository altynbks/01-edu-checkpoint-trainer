begin;

create or replace function public.delete_checkpoint_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
  current_session_id uuid := nullif(auth.jwt() ->> 'session_id', '')::uuid;
begin
  if current_user_id is null or current_session_id is null or not exists (
    select 1 from auth.sessions
    where id = current_session_id and user_id = current_user_id
  ) then
    raise exception 'An active session is required' using errcode = '42501';
  end if;

  delete from auth.users where id = current_user_id;
  if not found then
    raise exception 'Account not found' using errcode = '42501';
  end if;
end;
$$;

revoke all on function public.delete_checkpoint_account() from public, anon, authenticated;
grant execute on function public.delete_checkpoint_account() to authenticated;

commit;
