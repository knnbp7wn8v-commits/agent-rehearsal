create table public.ar_invites(
 id uuid primary key default gen_random_uuid(),
 workspace uuid not null references public.ar_organizations(id),
 recipient text not null, granted_role text not null check(granted_role in ('viewer','editor','reviewer')),
 digest bytea not null unique, issuer text not null,
 expires timestamptz not null default now()+interval '48 hours',
 accepted_by text, closed_at timestamptz
);
alter table public.ar_invites enable row level security;
revoke all on public.ar_invites from public,anon,authenticated;
create unique index ar_one_open on public.ar_invites(workspace,recipient) where closed_at is null;

create function public.ar_issue(target uuid,address text,requested text)
returns text language plpgsql security definer set search_path=pg_catalog as $$
declare actor text:=auth.uid()::text; dest text:=lower(btrim(address));
 secret text:=replace(gen_random_uuid()::text||gen_random_uuid()::text,'-','');
begin
 perform 1 from public.ar_managers where workspace=target and member_id=actor for update;
 if not found or length(dest)>254 or dest !~ '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$'
 or dest=lower(auth.email()) or requested not in ('viewer','editor','reviewer') then
 raise exception 'Invalid invitation' using errcode='42501'; end if;
 update public.ar_invites set closed_at=now() where workspace=target and recipient=dest and closed_at is null;
 insert into public.ar_invites(workspace,recipient,granted_role,digest,issuer)
 values(target,dest,requested,sha256(convert_to(secret,'UTF8')),actor);
 return secret;
end $$;

create function public.ar_pending(target uuid)
returns table(invite_id uuid,address text,requested text,deadline timestamptz)
language sql stable security definer set search_path=pg_catalog as $$
 select id,recipient,granted_role,expires from public.ar_invites i where workspace=target
 and closed_at is null and expires>now() and exists(select 1 from public.ar_managers g
 where g.workspace=target and g.member_id=auth.uid()::text) order by expires
$$;

create function public.ar_cancel(target uuid,invitation uuid)
returns boolean language plpgsql security definer set search_path=pg_catalog as $$
begin
 update public.ar_invites set closed_at=now() where workspace=target and id=invitation and closed_at is null
 and exists(select 1 from public.ar_managers g where g.workspace=target and g.member_id=auth.uid()::text);
 return found;
end $$;

create function public.ar_accept(secret text)
returns boolean language plpgsql security definer set search_path=pg_catalog as $$
declare actor text:=auth.uid()::text; item public.ar_invites%rowtype;
begin
 if actor is null or length(secret)<>64 then return false; end if;
 select * into item from public.ar_invites where digest=sha256(convert_to(secret,'UTF8'))
 and recipient=lower(auth.email()) and closed_at is null and expires>now() and issuer<>actor for update;
 if not found then return false; end if;
 perform 1 from public.ar_managers where workspace=item.workspace and member_id=item.issuer for share;
 if not found then return false; end if;
 insert into public.ar_members(workspace,member_id,access_level) values(item.workspace,actor,item.granted_role)
 on conflict do nothing;
 if not found then return false; end if;
 update public.ar_invites set closed_at=now(),accepted_by=actor where id=item.id;
 return true;
end $$;
revoke all on function public.ar_issue(uuid,text,text),public.ar_pending(uuid),public.ar_cancel(uuid,uuid),public.ar_accept(text) from public,anon,authenticated;
grant execute on function public.ar_issue(uuid,text,text),public.ar_pending(uuid),public.ar_cancel(uuid,uuid),public.ar_accept(text) to authenticated;
