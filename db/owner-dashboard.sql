-- Apply after ownership-schema.sql. No client-supplied owner identifiers.
create or replace function public.tagback_dashboard()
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
        select msg.id, tag.private_nickname as nickname, msg.body, msg.created_at
        from public.tagback_messages msg
        join public.tagback_tags tag on tag.id = msg.tag_id
        where tag.owner_id = (select auth.uid())
        order by msg.created_at desc, msg.id limit 25
      ) m
    )
  )
$$;
revoke all on function public.tagback_dashboard() from public, anon;
grant execute on function public.tagback_dashboard() to authenticated;
