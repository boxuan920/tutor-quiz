-- 階段 1：學生資料表
-- 在 Supabase Dashboard → SQL Editor 貼上整段後按 Run

create table if not exists public.students (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name        text not null check (length(trim(name)) > 0),
  note        text,
  created_at  timestamptz not null default now()
);

-- RLS：只有登入的擁有者能讀寫自己的資料
alter table public.students enable row level security;

drop policy if exists "owner can manage own students" on public.students;
create policy "owner can manage own students"
  on public.students
  for all
  to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

-- 只開放給已登入的使用者（anon 完全沒有權限）
revoke all on public.students from anon;
grant select, insert, update, delete on public.students to authenticated;
