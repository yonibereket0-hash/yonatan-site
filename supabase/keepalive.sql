-- Run once in the Yonatan Supabase project's SQL Editor.
-- The daily keep-alive (dist/api/keepalive.mjs) calls this function so the
-- project sees a real database query each day and is not paused.
create or replace function public.keepalive() returns timestamptz
  language sql stable as $$ select now() $$;
grant execute on function public.keepalive() to anon;
