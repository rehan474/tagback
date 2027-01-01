-- Local candidate. Keep tagback_private outside the API's exposed schemas.
begin;
create schema tagback_private;
revoke all on schema tagback_private from public, anon, authenticated;
grant usage on schema tagback_private to anon;

create function tagback_private.find_item(p_digest text)
returns text language sql stable security definer set search_path = ''
as $$
  select category from public.tagback_tags
  where token_digest = p_digest and revoked_at is null
$$;

create function tagback_private.deliver(p_digest text, p_nonce uuid, p_body text)
returns text language plpgsql security definer set search_path = ''
as $$
declare
  item uuid;
  previous text;
  contents text;
  sent_at timestamptz;
  total bigint;
  recent bigint;
begin
  if p_nonce is null or p_body is null or char_length(p_body) > 500 then
    return 'invalid';
  end if;
  contents := regexp_replace(p_body, '^[[:space:]]+|[[:space:]]+$', '', 'g');
  if contents = '' then return 'invalid'; end if;

  -- Serialize sends and label changes for this item only.
  select id into item from public.tagback_tags
    where token_digest = p_digest and revoked_at is null for update;
  if not found then return 'unavailable'; end if;
  select body into previous from public.tagback_messages where tag_id = item and nonce = p_nonce;
  if found then
    return case when previous = contents then 'sent' else 'conflict' end;
  end if;

  sent_at := clock_timestamp();
  select count(*), count(*) filter (where created_at > sent_at - interval '1 hour')
    into total, recent from public.tagback_messages where tag_id = item;
  if total >= 100 then return 'full'; end if;
  if recent >= 8 then return 'limited'; end if;
  insert into public.tagback_messages(tag_id, nonce, body, created_at)
    values (item, p_nonce, contents, sent_at);
  return 'sent';
end;
$$;

create function public.tagback_find(p_digest text)
returns text language sql stable security invoker set search_path = ''
as $$ select tagback_private.find_item(p_digest) $$;
create function public.tagback_deliver(p_digest text, p_nonce uuid, p_body text)
returns text language sql security invoker set search_path = ''
as $$ select tagback_private.deliver(p_digest, p_nonce, p_body) $$;

revoke all on function tagback_private.find_item(text), tagback_private.deliver(text, uuid, text),
  public.tagback_find(text), public.tagback_deliver(text, uuid, text) from public, authenticated;
grant execute on function tagback_private.find_item(text), tagback_private.deliver(text, uuid, text),
  public.tagback_find(text), public.tagback_deliver(text, uuid, text) to anon;
commit;
