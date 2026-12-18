-- Only managers can see addresses. Never take identity data from client input.
create function public.ar_member_directory(target uuid)
returns table(uid text,role_name text,protected boolean,address text)
language sql stable security definer set search_path=pg_catalog as $$
 select r.uid,r.role_name,r.protected,
 case when r.uid=auth.uid()::text then lower(auth.email()) else (
   select i.recipient from public.ar_invites i
   where i.workspace=target and i.accepted_by=r.uid and i.closed_at is not null
   order by i.closed_at desc limit 1
 ) end
 from public.ar_roster(target) r
$$;
revoke all on function public.ar_member_directory(uuid) from public,anon,authenticated;
grant execute on function public.ar_member_directory(uuid) to authenticated;
