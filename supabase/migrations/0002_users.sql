-- ============================================================
-- 0002_users.sql
-- 用户档案与权益
-- 认证交给 Supabase Auth（auth.users），本表只存业务字段
-- ============================================================

create table public.profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  email         text not null,
  display_name  text,

  -- 出生档案（用于星盘计算）
  birth_date    date,
  birth_time    time,          -- 精确到分钟的本地时间
  birth_place   text,          -- 用户输入的地名
  birth_lat     double precision,
  birth_lng     double precision,
  birth_tz      text,          -- IANA 时区名，如 Asia/Jakarta, Africa/Nairobi

  -- 检测出的展示偏好（自动切换，用户可覆盖）
  locale        text not null default 'en',
  currency      text not null default 'USD',
  country_code  text,          -- ISO 3166-1 alpha2，来自 IP/浏览器，仅用于支付与语言初判
  locale_locked boolean not null default false, -- 用户手动改过语言后不再自动覆盖

  timezone_auto boolean not null default true,  -- 是否自动识别时区
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- 新用户注册后自动建档案。读取浏览器语言/IP 由前端/API 在首屏写入。
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer set search_path = public;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 权益表：唯一判断「用户现在能用什么的真相」，与支付商解耦
create table public.entitlements (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references public.profiles(id) on delete cascade,
  kind          text not null check (kind in ('pro', 'report')),
  ref_id        text,          -- report 时填 report_catalog.slug；pro 时留空
  source        text not null, -- 'subscription' | 'purchase' | 'manual'
  source_ref    text,          -- 支付/订阅 ID
  expires_at    timestamptz,   -- NULL = 永久；pro 到期时间由此控制
  created_at    timestamptz not null default now()
);

create index entitlements_user_kind_idx on public.entitlements (user_id, kind, expires_at);
