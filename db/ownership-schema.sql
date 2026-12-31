-- Local development candidate. No anonymous finder operation is enabled here.
create table public.tagback_tags (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  private_nickname text not null check (char_length(trim(private_nickname)) between 1 and 60),
  category text not null check (category in ('Suitcase', 'Backpack', 'Other')),
  token_digest text not null unique check (token_digest ~ '^[0-9a-f]{64}$'),
  token_ciphertext text not null check (char_length(token_ciphertext) between 16 and 1024),
  key_version integer not null check (key_version > 0),
  created_at timestamptz not null default now(),
  revoked_at timestamptz
);

create index tagback_tags_owner_idx on public.tagback_tags(owner_id, created_at desc);

create table public.tagback_messages (
  id uuid primary key default gen_random_uuid(),
  tag_id uuid not null references public.tagback_tags(id) on delete cascade,
  nonce uuid not null,
  body text not null check (char_length(trim(body)) between 1 and 500),
  created_at timestamptz not null default now(),
  unique(tag_id, nonce)
);
create index tagback_messages_inbox_idx on public.tagback_messages(tag_id, created_at desc);

alter table public.tagback_tags enable row level security;
alter table public.tagback_messages enable row level security;

revoke all on public.tagback_tags, public.tagback_messages from public, anon, authenticated;
grant select, delete on public.tagback_tags to authenticated;
grant insert (owner_id, private_nickname, category, token_digest, token_ciphertext, key_version)
  on public.tagback_tags to authenticated;
grant update (revoked_at) on public.tagback_tags to authenticated;
grant select, delete on public.tagback_messages to authenticated;

create policy tagback_tags_read on public.tagback_tags for select to authenticated
  using ((select auth.uid()) = owner_id);
create policy tagback_tags_create on public.tagback_tags for insert to authenticated
  with check ((select auth.uid()) = owner_id and revoked_at is null);
create policy tagback_tags_revoke on public.tagback_tags for update to authenticated
  using ((select auth.uid()) = owner_id and revoked_at is null)
  with check ((select auth.uid()) = owner_id and revoked_at is not null);
create policy tagback_tags_delete on public.tagback_tags for delete to authenticated
  using ((select auth.uid()) = owner_id);

create policy tagback_messages_read on public.tagback_messages for select to authenticated
  using (exists (select 1 from public.tagback_tags t where t.id = tag_id and t.owner_id = (select auth.uid())));
create policy tagback_messages_delete on public.tagback_messages for delete to authenticated
  using (exists (select 1 from public.tagback_tags t where t.id = tag_id and t.owner_id = (select auth.uid())));
