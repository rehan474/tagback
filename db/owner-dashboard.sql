drop function if exists public.tagback_dashboard();
-- Apply after ownership-schema.sql. No client-supplied owner identifiers.
create or replace function public.tagback_dashboard(p_archived boolean default false)
returns jsonb
language sql stable security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    'tags', (
      select coalesce(jsonb_agg(to_jsonb(t) order by t.created_at desc, t.id), '[]'::jsonb)
      from (
        select id, private_nickname as nickname, category, revoked_at is null as active, created_at
        from public.tagback_tags
        where owner_id = (select auth.uid())
        order by created_at desc, id limit 20
      ) t
    ),
    'messages', (
      select coalesce(jsonb_agg(to_jsonb(m) order by m.created_at desc, m.id), '[]'::jsonb)
      from (
        select msg.id, tag.private_nickname as nickname, msg.body, msg.created_at, msg.is_read, msg.archived
        from public.tagback_messages msg
        join public.tagback_tags tag on tag.id = msg.tag_id
        where tag.owner_id = (select auth.uid()) and msg.archived = p_archived
        order by msg.created_at desc, msg.id limit 25
      ) m
    )
  )
$$;
revoke all on function public.tagback_dashboard(boolean) from public, anon;
grant execute on function public.tagback_dashboard(boolean) to authenticated;
