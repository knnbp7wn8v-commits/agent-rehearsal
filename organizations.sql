-- Apply after decisions.sql as database owner.
begin;
create table public.ar_organizations(
 id uuid primary key default gen_random_uuid(),
 name text not null check(length(btrim(name)) between 1 and 100),
 created_at timestamptz not null default now()
);
insert into public.ar_organizations(id,name)
 select workspace,workspace::text from public.ar_members
 union select workspace,workspace::text from public.ar_plans;
alter table public.ar_members add foreign key(workspace) references public.ar_organizations(id);
alter table public.ar_plans add foreign key(workspace) references public.ar_organizations(id);
alter table public.ar_organizations enable row level security;
revoke all on public.ar_organizations from public,anon,authenticated;
grant select on public.ar_organizations to authenticated;
create policy read_my_organizations on public.ar_organizations for select to authenticated
 using (exists(select 1 from public.ar_members m where m.workspace=ar_organizations.id and m.member_id=(select auth.uid())::text));
create table public.ar_membership_history(
 id bigint generated always as identity primary key,
 workspace uuid not null, member_id text not null,
 old_role text, new_role text, changed_at timestamptz not null default clock_timestamp(),
 db_actor text not null default session_user
);
alter table public.ar_membership_history enable row level security;
revoke all on public.ar_membership_history from public,anon,authenticated;
create function public.ar_record_membership() returns trigger language plpgsql
 set search_path = pg_catalog as $$
begin
 if tg_op='UPDATE' then
  if old.workspace<>new.workspace or old.member_id<>new.member_id then
   raise exception 'Revoke the old membership before adding a new identity';
  end if;
  if old.access_level=new.access_level then return new; end if;
 end if;
 insert into public.ar_membership_history(workspace,member_id,old_role,new_role)
 values(coalesce(new.workspace,old.workspace),coalesce(new.member_id,old.member_id),old.access_level,new.access_level);
 return null;
end $$;
revoke execute on function public.ar_record_membership() from public,anon,authenticated;
create trigger ar_membership_change after insert or update or delete on public.ar_members
 for each row execute function public.ar_record_membership();
commit;
