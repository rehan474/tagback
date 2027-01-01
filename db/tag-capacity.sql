-- Apply once after ownership-schema.sql. Stop without deleting existing tags
-- if an owner already exceeds capacity.
begin;
alter table public.tagback_tags add column owner_slot smallint;

with ranked as (
  select id, row_number() over (partition by owner_id order by created_at, id) as slot
  from public.tagback_tags
)
update public.tagback_tags t set owner_slot = ranked.slot
from ranked where t.id = ranked.id;

alter table public.tagback_tags
  alter column owner_slot set not null,
  add constraint tagback_slot_range check (owner_slot between 1 and 20),
  add constraint tagback_owner_slot_unique unique (owner_id, owner_slot);

-- The unique constraint protects the cap even when concurrent requests
-- select the same free slot. A conflicting insert may be retried.
create function public.tagback_assign_slot() returns trigger
language plpgsql security invoker set search_path = ''
as $$
begin
  select n into new.owner_slot
  from generate_series(1, 20) as slots(n)
  where not exists (
    select 1 from public.tagback_tags t
    where t.owner_id = new.owner_id and t.owner_slot = n
  )
  order by n limit 1;
  if new.owner_slot is null then
    raise exception 'Tag limit reached' using errcode = '23514';
  end if;
  return new;
end;
$$;
revoke all on function public.tagback_assign_slot() from public, anon, authenticated;
create trigger tagback_assign_slot before insert on public.tagback_tags
for each row execute function public.tagback_assign_slot();
commit;
