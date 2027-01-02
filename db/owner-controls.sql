-- Apply after finder.sql and before owner-dashboard.sql.
begin;
alter table public.tagback_messages
  add column is_read boolean not null default false,
  add column archived boolean not null default false;
grant update (is_read, archived) on public.tagback_messages to authenticated;
create policy tagback_messages_state on public.tagback_messages for update to authenticated
  using (exists (select 1 from public.tagback_tags t where t.id = tag_id and t.owner_id = (select auth.uid())))
  with check (exists (select 1 from public.tagback_tags t where t.id = tag_id and t.owner_id = (select auth.uid())));

-- Bind the new label to the same row so old links fail and messages survive.
create function tagback_private.replace_label(p_id uuid, p_old text, p_active boolean, p_digest text, p_cipher text)
returns boolean language plpgsql security definer set search_path = ''
as $$
begin
  update public.tagback_tags
  set token_digest = p_digest, token_ciphertext = p_cipher, key_version = 1, revoked_at = null
  where id = p_id and owner_id = (select auth.uid()) and token_digest = p_old
    and (revoked_at is null) = p_active and p_digest <> p_old;
  return found;
end;
$$;
create function public.tagback_replace(p_id uuid, p_old text, p_active boolean, p_digest text, p_cipher text)
returns boolean language sql security invoker set search_path = ''
as $$ select tagback_private.replace_label(p_id, p_old, p_active, p_digest, p_cipher) $$;
revoke all on function tagback_private.replace_label(uuid,text,boolean,text,text),
  public.tagback_replace(uuid,text,boolean,text,text) from public, anon;
grant usage on schema tagback_private to authenticated;
grant execute on function tagback_private.replace_label(uuid,text,boolean,text,text),
  public.tagback_replace(uuid,text,boolean,text,text) to authenticated;
commit;
