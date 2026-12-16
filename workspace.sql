-- Apply once to a dedicated Amplify Gen 3 backend. Provision membership as administrator only.
begin;
create table public.ar_members (
 workspace uuid not null, member_id text not null,
 access_level text not null check (access_level in ('viewer','editor')),
 primary key(workspace,member_id)
);
create index ar_member_lookup on public.ar_members(member_id,workspace);
create table public.ar_plans (
 id uuid primary key default gen_random_uuid(),
 workspace uuid not null, author_id text not null default auth.uid()::text,
 created_at timestamptz not null default now(),
 plan jsonb not null check(jsonb_typeof(plan)='object' and octet_length(plan::text)<=32000)
);
create index ar_plan_lookup on public.ar_plans(workspace,created_at desc);
alter table public.ar_members enable row level security;
alter table public.ar_plans enable row level security;
revoke all on public.ar_members,public.ar_plans from public,anon,authenticated;
grant select on public.ar_members,public.ar_plans to authenticated;
grant insert(workspace,plan) on public.ar_plans to authenticated;
create policy own_memberships on public.ar_members for select to authenticated
 using (member_id=(select auth.uid())::text);
create policy read_snapshots on public.ar_plans for select to authenticated
 using (exists(select 1 from public.ar_members m where m.workspace=ar_plans.workspace and m.member_id=(select auth.uid())::text));
create policy append_snapshots on public.ar_plans for insert to authenticated
 with check(author_id=(select auth.uid())::text and exists(select 1 from public.ar_members m where m.workspace=ar_plans.workspace and m.member_id=(select auth.uid())::text and m.access_level='editor'));
commit;
