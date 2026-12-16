-- Run after workspace.sql. Every snapshot starts pending.
begin;
alter table public.ar_members drop constraint ar_members_access_level_check;
alter table public.ar_members add constraint ar_members_access_level_check
 check (access_level in ('viewer','editor','reviewer'));
create table public.ar_decisions (
 plan_id uuid primary key references public.ar_plans(id),
 reviewer_id text not null default auth.uid()::text,
 decided_at timestamptz not null default now(),
 outcome text not null check(outcome in ('approved','rejected')),
 reason text not null check(length(btrim(reason)) between 1 and 500 and reason ~ '[^[:space:]]')
);
alter table public.ar_decisions enable row level security;
revoke all on public.ar_decisions from public,anon,authenticated;
grant select on public.ar_decisions to authenticated;
grant insert(plan_id,outcome,reason) on public.ar_decisions to authenticated;
-- ar_plans RLS limits visible versions to memberships.
create policy read_decisions on public.ar_decisions for select to authenticated
 using (exists(select 1 from public.ar_plans p where p.id=ar_decisions.plan_id));
create policy independent_review on public.ar_decisions for insert to authenticated
 with check(reviewer_id=(select auth.uid())::text and exists(
 select 1 from public.ar_plans p join public.ar_members m on p.workspace=m.workspace
 where p.id=ar_decisions.plan_id and m.member_id=(select auth.uid())::text
 and m.access_level='reviewer' and p.author_id<>ar_decisions.reviewer_id));
commit;
