-- Only the database operator may designate an existing member as manager.
create table public.ar_managers (
 workspace uuid not null, member_id text not null,
 primary key(workspace,member_id),
 foreign key(workspace,member_id) references public.ar_members(workspace,member_id) on delete cascade
);
alter table public.ar_managers enable row level security;
revoke all on public.ar_managers from public,anon,authenticated;
grant select on public.ar_managers to authenticated;
create policy own_manager_flag on public.ar_managers for select to authenticated
 using (member_id=(select auth.uid())::text);

alter table public.ar_membership_history add column app_actor text;
create or replace function public.ar_record_membership() returns trigger language plpgsql
 set search_path = pg_catalog as $$
begin
 if tg_op='UPDATE' then
  if old.workspace<>new.workspace or old.member_id<>new.member_id then
   raise exception 'Revoke the old membership before adding a new identity';
  end if;
  if old.access_level=new.access_level then return new; end if;
 end if;
 insert into public.ar_membership_history(workspace,member_id,old_role,new_role,app_actor)
 values(coalesce(new.workspace,old.workspace),coalesce(new.member_id,old.member_id),
 old.access_level,new.access_level,auth.uid()::text);
 return null;
end $$;

create function public.ar_roster(target uuid)
 returns table(uid text,role_name text,protected boolean)
 language sql stable security definer set search_path=pg_catalog as $$
 select m.member_id,m.access_level,exists(select 1 from public.ar_managers g
  where g.workspace=m.workspace and g.member_id=m.member_id)
 from public.ar_members m where m.workspace=target and exists(
 select 1 from public.ar_managers g where g.workspace=target and g.member_id=auth.uid()::text)
 order by m.member_id
$$;

create function public.ar_change_member(target uuid, subject_id text, previous_role text, next_role text)
 returns boolean language plpgsql security definer set search_path=pg_catalog as $$
declare actor text:=auth.uid()::text;
begin
 perform 1 from public.ar_managers where workspace=target and member_id=actor for share;
 if not found or subject_id=actor or next_role is null or next_role=previous_role
    or next_role not in ('editor','reviewer','viewer','revoke') then
  raise exception 'Invalid membership change' using errcode='42501';
 end if;
 perform 1 from public.ar_members where workspace=target and member_id=subject_id
  and access_level=previous_role for update;
 if not found or exists(select 1 from public.ar_managers where workspace=target and member_id=subject_id) then
  raise exception 'Protected or stale membership' using errcode='42501';
 end if;
 if next_role='revoke' then
  delete from public.ar_members where workspace=target and member_id=subject_id;
 else
  update public.ar_members set access_level=next_role where workspace=target and member_id=subject_id;
 end if;
 return found;
end $$;
revoke all on function public.ar_roster(uuid),public.ar_change_member(uuid,text,text,text) from public,anon,authenticated;
grant execute on function public.ar_roster(uuid),public.ar_change_member(uuid,text,text,text) to authenticated;
