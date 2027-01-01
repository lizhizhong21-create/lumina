-- ============================================================
-- 一键建表脚本（幂等：可重复运行，不会破坏已有数据）
-- 项目：gelstrix.com 星座订阅站
-- 用法：Supabase 左侧 SQL Editor → New query → 全部粘贴 → 点 Run
-- 完成标志：最下方「验证」查询返回 14 张表的列表
-- 说明：本脚本把 0001-0007 七个迁移合并为一个文件；
--       已存在的表/索引/策略会自动跳过，因此可以放心重复运行。
-- ============================================================


-- ========== 1/7 基础扩展、枚举类型、通用函数 ==========
create extension if not exists "pgcrypto";

do $$ begin
  create type public.subscription_status as enum (
    'trialing', 'active', 'past_due', 'cancel_at_period_end', 'cancelled', 'expired'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.payment_status as enum (
    'pending', 'succeeded', 'failed', 'refunded', 'partially_refunded'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.report_status as enum (
    'queued', 'generating', 'ready', 'delivered', 'failed'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.job_status as enum (
    'queued', 'running', 'done', 'failed', 'dead'
  );
exception when duplicate_object then null; end $$;

create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;


-- ========== 2/7 用户档案与权益 ==========
create table if not exists public.profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  email         text,
  display_name  text,
  birth_date    date,
  birth_time    time,
  birth_place   text,
  birth_lat     double precision,
  birth_lng     double precision,
  birth_tz      text,
  locale        text not null default 'en',
  currency      text not null default 'USD',
  country_code  text,
  locale_locked boolean not null default false,
  timezone_auto boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email)
  values (new.id, coalesce(new.email, ''))
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create table if not exists public.entitlements (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references public.profiles(id) on delete cascade,
  kind          text not null check (kind in ('pro', 'report')),
  ref_id        text,
  source        text not null,
  source_ref    text,
  expires_at    timestamptz,
  created_at    timestamptz not null default now()
);
create index if not exists entitlements_user_kind_idx
  on public.entitlements (user_id, kind, expires_at);


-- ========== 3/7 套餐 / 报告目录 / 价格 / 支付方式 ==========
create table if not exists public.plans (
  code          text primary key,
  kind          text not null check (kind in ('monthly', 'yearly', 'trial')),
  price_usd_cents integer not null,
  trial_days    integer,
  duration_days integer,
  is_active     boolean not null default true,
  sort_order    integer not null default 0
);
insert into public.plans (code, kind, price_usd_cents, trial_days, duration_days, sort_order) values
  ('trial_7d',    'trial',   100,  7,    null, 1),
  ('pro_monthly', 'monthly', 999, null, 30,   2),
  ('pro_yearly',  'yearly',  7999, null, 365,  3)
on conflict (code) do nothing;

create table if not exists public.report_catalog (
  slug              text primary key,
  category          text not null check (category in ('love', 'personal', 'tarot')),
  title_i18n        jsonb not null default '{}',
  summary_i18n      jsonb not null default '{}',
  price_usd_cents   integer not null,
  requires_pro      boolean not null default false,
  delay_hours       integer not null default 24,
  prompt_key        text not null,
  needs_birth_data  boolean not null default false,
  is_active         boolean not null default true,
  sort_order        integer not null default 0
);

create table if not exists public.prices (
  id                uuid primary key default gen_random_uuid(),
  product_type      text not null check (product_type in ('plan', 'report')),
  product_code      text not null,
  currency          text not null,
  amount_cents      integer not null,
  provider          text not null default 'airwallex',
  provider_price_id text,
  is_active         boolean not null default true,
  created_at        timestamptz not null default now(),
  unique (provider, product_type, product_code, currency)
);

create table if not exists public.payment_methods (
  id                uuid primary key default gen_random_uuid(),
  provider          text not null,
  code              text not null,
  display_name_i18n jsonb not null default '{}',
  method_type       text not null check (method_type in ('card', 'wallet', 'bank_transfer', 'bnpl', 'cash')),
  countries         text[] not null default '{}',
  currencies        text[] not null default '{}',
  supports_recurring boolean not null default false,
  supports_oneoff   boolean not null default true,
  is_active         boolean not null default true,
  priority          integer not null default 100,
  unique (provider, code)
);
insert into public.payment_methods
  (provider, code, display_name_i18n, method_type, countries, currencies, supports_recurring, supports_oneoff, priority) values
  ('airwallex','visa',        '{"en":"Visa"}',                    'card',   '{}', '{USD,SGD,AUD,HKD,IDR,AED,EGP,KES}', true,  true, 10),
  ('airwallex','mastercard',  '{"en":"Mastercard"}',              'card',   '{}', '{USD,SGD,AUD,HKD,IDR,AED,EGP,KES}', true,  true, 11),
  ('airwallex','amex',        '{"en":"American Express"}',        'card',   '{}', '{USD,SGD,AUD,HKD,IDR,AED}',         true,  true, 20),
  ('airwallex','apple_pay',   '{"en":"Apple Pay"}',               'wallet', '{}', '{USD,SGD,AUD,HKD,IDR,AED}',         true,  true, 15),
  ('airwallex','google_pay',  '{"en":"Google Pay"}',              'wallet', '{}', '{USD,SGD,AUD,HKD,IDR,AED}',         true,  true, 16),
  ('airwallex','paypal',      '{"en":"PayPal"}',                  'wallet', '{}', '{USD,SGD,AUD,HKD,GBP,EUR}',         true,  true, 30),
  ('airwallex','dana',        '{"en":"DANA","id":"DANA"}',        'wallet', '{ID}', '{IDR,HKD,SGD,USD,AUD,EUR}',       true,  true, 25),
  ('airwallex','gopay',       '{"en":"GoPay","id":"GoPay"}',      'wallet', '{ID}', '{IDR}',                          false, true, 26),
  ('airwallex','ovo',         '{"en":"OVO"}',                     'wallet', '{ID}', '{IDR}',                          false, true, 27),
  ('airwallex','doku',        '{"en":"DOKU"}',                    'wallet', '{ID}', '{IDR}',                          false, true, 28),
  ('airwallex','tabby',       '{"en":"Tabby","ar":"تابي"}',       'bnpl',   '{AE,SA}', '{AED,SAR}',                   false, true, 29)
on conflict (provider, code) do nothing;


-- ========== 4/7 订阅 / 结账会话 / 支付流水 / Webhook ==========
create table if not exists public.subscriptions (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references public.profiles(id) on delete cascade,
  plan_code       text not null references public.plans(code),
  status          public.subscription_status not null default 'trialing',
  provider        text not null default 'airwallex',
  provider_customer_id     text,
  provider_subscription_id text,
  provider_payment_method_id text,
  currency        text not null default 'USD',
  current_period_start timestamptz,
  current_period_end   timestamptz,
  trial_ends_at    timestamptz,
  cancel_at_period_end boolean not null default false,
  cancelled_at     timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
drop trigger if exists subscriptions_updated_at on public.subscriptions;
create trigger subscriptions_updated_at
  before update on public.subscriptions
  for each row execute function public.set_updated_at();
create index if not exists subscriptions_user_idx
  on public.subscriptions (user_id, status);
create unique index if not exists subscriptions_provider_sub_idx
  on public.subscriptions (provider, provider_subscription_id)
  where provider_subscription_id is not null;

create table if not exists public.checkout_sessions (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references public.profiles(id) on delete cascade,
  provider        text not null default 'airwallex',
  provider_checkout_id text,
  purpose         text not null check (purpose in ('plan', 'report')),
  product_code    text not null,
  currency        text not null,
  amount_cents    integer not null,
  payment_method  text,
  status          text not null default 'open',
  metadata        jsonb not null default '{}',
  created_at      timestamptz not null default now(),
  expires_at      timestamptz
);
create index if not exists checkout_sessions_user_idx
  on public.checkout_sessions (user_id, created_at desc);

create table if not exists public.payments (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references public.profiles(id) on delete cascade,
  provider        text not null,
  provider_payment_id text,
  subscription_id uuid references public.subscriptions(id) on delete set null,
  checkout_session_id uuid references public.checkout_sessions(id) on delete set null,
  purpose         text not null check (purpose in ('plan', 'report')),
  product_code    text not null,
  payment_method  text,
  amount_cents    integer not null,
  currency        text not null,
  status          public.payment_status not null default 'pending',
  refunded_cents  integer not null default 0,
  payload         jsonb not null default '{}',
  created_at      timestamptz not null default now()
);
create index if not exists payments_user_idx
  on public.payments (user_id, created_at desc);
create unique index if not exists payments_provider_id_idx
  on public.payments (provider, provider_payment_id)
  where provider_payment_id is not null;

create table if not exists public.webhook_events (
  id              uuid primary key default gen_random_uuid(),
  provider        text not null,
  event_id        text not null,
  event_type      text not null,
  payload         jsonb not null,
  signature_valid boolean not null default false,
  processed_at    timestamptz,
  last_error      text,
  attempts        integer not null default 0,
  created_at      timestamptz not null default now(),
  unique (provider, event_id)
);
create index if not exists webhook_events_unprocessed_idx
  on public.webhook_events (processed_at) where processed_at is null;


-- ========== 5/7 每日运势 / 深度报告 / 星座配对 ==========
create table if not exists public.horoscopes (
  id            uuid primary key default gen_random_uuid(),
  sign          text not null check (sign in (
    'aries','taurus','gemini','cancer','leo','virgo',
    'libra','scorpio','sagittarius','capricorn','aquarius','pisces')),
  horoscope_date date not null,
  locale        text not null default 'en',
  content_json  jsonb not null default '{}',
  ritual_card   text,
  ritual_sign   text,
  model         text,
  prompt_version text,
  created_at    timestamptz not null default now(),
  unique (sign, horoscope_date, locale)
);
create index if not exists horoscopes_lookup_idx
  on public.horoscopes (sign, horoscope_date, locale);

create table if not exists public.reports (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references public.profiles(id) on delete cascade,
  catalog_slug  text not null references public.report_catalog(slug),
  locale        text not null default 'en',
  status        public.report_status not null default 'queued',
  input_json    jsonb not null default '{}',
  content_json  jsonb,
  deliver_at    timestamptz,
  payment_id    uuid references public.payments(id) on delete set null,
  is_purchased  boolean not null default false,
  model         text,
  prompt_version text,
  error         text,
  created_at    timestamptz not null default now(),
  completed_at  timestamptz
);
create index if not exists reports_user_idx
  on public.reports (user_id, created_at desc);
create index if not exists reports_deliver_idx
  on public.reports (status, deliver_at) where status in ('ready', 'generating');

create table if not exists public.compatibility_reads (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid references public.profiles(id) on delete set null,
  sign_a        text not null,
  sign_b        text not null,
  locale        text not null default 'en',
  scores_json   jsonb not null default '{}',
  content_json  jsonb,
  created_at    timestamptz not null default now()
);
create index if not exists compatibility_lookup_idx
  on public.compatibility_reads (sign_a, sign_b, locale);


-- ========== 6/7 异步任务队列 ==========
create table if not exists public.jobs (
  id            uuid primary key default gen_random_uuid(),
  type          text not null check (type in (
    'generate_daily_horoscope', 'generate_report', 'sync_subscription', 'send_email'
  )),
  payload       jsonb not null default '{}',
  status        public.job_status not null default 'queued',
  attempts      integer not null default 0,
  max_attempts  integer not null default 3,
  run_at        timestamptz not null default now(),
  locked_at     timestamptz,
  last_error    text,
  created_at    timestamptz not null default now(),
  completed_at  timestamptz
);
create index if not exists jobs_poll_idx
  on public.jobs (status, run_at) where status = 'queued';

create or replace function public.claim_jobs(p_limit integer default 10)
returns setof public.jobs as $$
declare
  v_job public.jobs;
begin
  for v_job in
    select * from public.jobs
    where status = 'queued' and run_at <= now()
    order by run_at
    limit p_limit
    for update skip locked
  loop
    update public.jobs
      set status = 'running', locked_at = now(), attempts = attempts + 1
      where id = v_job.id
      returning * into v_job;
    return next v_job;
  end loop;
end;
$$ language plpgsql security definer set search_path = public;


-- ========== 7/7 行级安全（RLS）==========
alter table public.profiles             enable row level security;
alter table public.entitlements         enable row level security;
alter table public.plans                enable row level security;
alter table public.report_catalog       enable row level security;
alter table public.prices               enable row level security;
alter table public.payment_methods      enable row level security;
alter table public.subscriptions        enable row level security;
alter table public.checkout_sessions    enable row level security;
alter table public.payments             enable row level security;
alter table public.webhook_events       enable row level security;
alter table public.horoscopes           enable row level security;
alter table public.reports              enable row level security;
alter table public.compatibility_reads  enable row level security;
alter table public.jobs                 enable row level security;

-- 公开只读
drop policy if exists "plans_public_read" on public.plans;
create policy "plans_public_read" on public.plans for select using (true);

drop policy if exists "catalog_public_read" on public.report_catalog;
create policy "catalog_public_read" on public.report_catalog for select using (true);

drop policy if exists "payment_methods_public_read" on public.payment_methods;
create policy "payment_methods_public_read" on public.payment_methods for select using (true);

drop policy if exists "horoscopes_public_read" on public.horoscopes;
create policy "horoscopes_public_read" on public.horoscopes for select using (true);

drop policy if exists "prices_public_read" on public.prices;
create policy "prices_public_read" on public.prices for select using (true);

-- 用户私有
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles for select using (auth.uid() = id);
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "entitlements_select_own" on public.entitlements;
create policy "entitlements_select_own" on public.entitlements for select using (auth.uid() = user_id);

drop policy if exists "subscriptions_select_own" on public.subscriptions;
create policy "subscriptions_select_own" on public.subscriptions for select using (auth.uid() = user_id);

drop policy if exists "checkout_select_own" on public.checkout_sessions;
create policy "checkout_select_own" on public.checkout_sessions for select using (auth.uid() = user_id);
drop policy if exists "checkout_insert_own" on public.checkout_sessions;
create policy "checkout_insert_own" on public.checkout_sessions for insert with check (auth.uid() = user_id);

drop policy if exists "payments_select_own" on public.payments;
create policy "payments_select_own" on public.payments for select using (auth.uid() = user_id);

drop policy if exists "reports_select_own" on public.reports;
create policy "reports_select_own" on public.reports for select using (auth.uid() = user_id);
drop policy if exists "reports_insert_own" on public.reports;
create policy "reports_insert_own" on public.reports for insert with check (auth.uid() = user_id);

drop policy if exists "compatibility_select_own" on public.compatibility_reads;
create policy "compatibility_select_own" on public.compatibility_reads
  for select using (user_id is null or auth.uid() = user_id);

-- webhook_events / jobs / visits 无 policy：仅 service_role 可访问，前端无权访问

-- ========== 访问统计表（0009 + 0014）==========
create table if not exists public.visits (
  id bigserial primary key,
  created_at timestamptz not null default now(),
  visit_date date not null default (timezone('utc', now()))::date,
  country_code text,
  country_region text,
  city text,
  path text not null default '/',
  locale text,
  referrer_host text,
  device text,
  is_bot boolean not null default false,
  visitor_hash text,
  session_id text                   -- 0014：会话标识，用于算真实跳出率与落地页
);
create index if not exists visits_created_at_idx on public.visits (created_at desc);
create index if not exists visits_date_country_idx on public.visits (visit_date, country_code);
create index if not exists visits_visitor_hash_idx on public.visits (visitor_hash);
create index if not exists visits_session_idx on public.visits (session_id);
alter table public.visits enable row level security;

-- ========== 动态 SEO 内容页表（0010）==========
create table if not exists public.seo_pages (
  id bigserial primary key,
  slug text not null,
  locale text not null,
  country text,
  primary_keyword text not null,
  secondary_keywords text[] not null default '{}',
  title text not null,
  meta_description text not null,
  h1 text not null,
  lead text not null,
  sections jsonb not null default '[]'::jsonb,
  faq jsonb not null default '[]'::jsonb,
  status text not null default 'published',
  source text not null default 'auto',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (locale, slug)
);
create index if not exists seo_pages_status_locale_idx on public.seo_pages (status, locale);
create index if not exists seo_pages_keyword_idx on public.seo_pages (primary_keyword);
alter table public.seo_pages enable row level security;
-- 无 policy：仅 service_role 可读写，前端无权伪造 SEO 页面

-- ========== AI 调用观测表（0011）==========
create table if not exists public.ai_call_logs (
  id bigserial primary key,
  purpose text not null,
  prompt_version text not null,
  model text,
  success boolean not null,
  latency_ms integer,
  error text,
  user_id uuid,
  created_at timestamptz not null default now()
);
create index if not exists ai_call_logs_created_at_idx on public.ai_call_logs (created_at desc);
create index if not exists ai_call_logs_version_idx on public.ai_call_logs (purpose, prompt_version);
alter table public.ai_call_logs enable row level security;

-- ========== 个人 AI 日运缓存（0011）==========
create table if not exists public.personal_horoscopes (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  horoscope_date date not null,
  prompt_version text not null,
  content_json jsonb not null,
  created_at timestamptz not null default now(),
  unique (user_id, horoscope_date, prompt_version)
);
alter table public.personal_horoscopes enable row level security;

-- ========== 转化漏斗事件表（0012）==========
create table if not exists public.funnel_events (
  id bigserial primary key,
  session_id text not null,
  event_name text not null,
  locale text,
  country_code text,
  path text,
  props jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists funnel_events_created_idx on public.funnel_events (created_at desc);
create index if not exists funnel_events_name_created_idx on public.funnel_events (event_name, created_at desc);
create index if not exists funnel_events_session_idx on public.funnel_events (session_id);
alter table public.funnel_events enable row level security;
-- 无 policy：仅 service_role 可读写，保证统计不可被前端伪造。

-- 站内客服工单：退款/账单/账号/报告问题的真实联系渠道。
-- 仅 service_role 写入（无 anon/authenticated 策略），避免被滥用或读取他人工单。
create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  topic text not null default 'general',
  message text not null,
  locale text,
  user_id uuid,
  status text not null default 'open',
  created_at timestamptz not null default now()
);

create index if not exists support_tickets_created_idx on public.support_tickets (created_at desc);
create index if not exists support_tickets_email_idx on public.support_tickets (email);

alter table public.support_tickets enable row level security;

-- ========== 验证：应返回 20 行，即建表成功 ==========
select table_name as "已建好的表"
from information_schema.tables
where table_schema = 'public' and table_type = 'BASE TABLE'
order by table_name;
