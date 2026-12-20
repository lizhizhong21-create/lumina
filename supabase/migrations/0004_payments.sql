-- ============================================================
-- 0004_payments.sql
-- 订阅 / 结账会话 / 支付流水 / Webhook 幂等
-- 核心原则：自有 subscriptions 与 entitlements 是权益真相，支付商只是收钱通道
-- ============================================================

create table public.subscriptions (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references public.profiles(id) on delete cascade,
  plan_code       text not null references public.plans(code),
  status          public.subscription_status not null default 'trialing',

  provider        text not null default 'airwallex',
  provider_customer_id     text,
  provider_subscription_id text,
  provider_payment_method_id text, -- 保存的支付方式，用于续费

  currency        text not null default 'USD',
  current_period_start timestamptz,
  current_period_end   timestamptz,
  trial_ends_at    timestamptz,
  cancel_at_period_end boolean not null default false,
  cancelled_at     timestamptz,

  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create trigger subscriptions_updated_at
  before update on public.subscriptions
  for each row execute function public.set_updated_at();

create index subscriptions_user_idx on public.subscriptions (user_id, status);
create unique index subscriptions_provider_sub_idx
  on public.subscriptions (provider, provider_subscription_id)
  where provider_subscription_id is not null;

-- 每次点击「订阅/购买」先建会话，跳转支付商托管收银台
create table public.checkout_sessions (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references public.profiles(id) on delete cascade,
  provider        text not null default 'airwallex',
  provider_checkout_id text,
  purpose         text not null check (purpose in ('plan', 'report')),
  product_code    text not null,      -- plan code 或 report slug
  currency        text not null,
  amount_cents    integer not null,
  payment_method  text,               -- 用户选的支付方式 code
  status          text not null default 'open', -- open/completed/expired/cancelled
  metadata        jsonb not null default '{}',
  created_at      timestamptz not null default now(),
  expires_at      timestamptz         -- Airwallex Billing Checkout 固定 1 小时
);

create index checkout_sessions_user_idx on public.checkout_sessions (user_id, created_at desc);

create table public.payments (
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
  payload         jsonb not null default '{}', -- 原始 webhook 摘要，便于对账
  created_at      timestamptz not null default now()
);

create index payments_user_idx on public.payments (user_id, created_at desc);
create unique index payments_provider_id_idx
  on public.payments (provider, provider_payment_id)
  where provider_payment_id is not null;

-- Webhook 原始事件：幂等去重 + 失败重放
create table public.webhook_events (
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

create index webhook_events_unprocessed_idx
  on public.webhook_events (processed_at) where processed_at is null;
