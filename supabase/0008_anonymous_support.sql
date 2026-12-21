-- ============================================================
-- 0008_anonymous_support.sql
-- 支持「单次报告匿名购买」：匿名用户没有邮箱，需要让建档流程容忍空邮箱。
-- 用法：Supabase SQL Editor → New query → 全部粘贴 → Run（幂等，可重复运行）
-- 说明：本脚本只放宽 email 约束并修正触发器，不动任何已有数据。
-- ============================================================

-- 1. 允许 profiles.email 为空（匿名用户没有邮箱）
alter table public.profiles alter column email drop not null;

-- 2. 修正新用户触发器：邮箱为空时用空字符串兜底，避免建档失败
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email)
  values (new.id, coalesce(new.email, ''))
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer set search_path = public;

-- 触发器已存在，无需重建；上面 create or replace function 会自动生效。

-- 3. 验证：应返回 "email | nullable"（即邮箱可为空），说明执行成功
select column_name, is_nullable
from information_schema.columns
where table_schema = 'public' and table_name = 'profiles' and column_name = 'email';
