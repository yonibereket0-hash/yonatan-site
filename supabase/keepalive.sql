-- Run once in the Yonatan Supabase project's SQL Editor.
-- The keep-alive (dist/api/keepalive.mjs) calls this function so the
-- project sees real database queries each day and is not paused.
create or replace function public.keepalive() returns timestamptz
  language sql stable set search_path = '' as $$ select now() $$;
grant execute on function public.keepalive() to anon;
