-- ============================================================
-- 0003_catalog.sql
-- 套餐 / 报告目录 / 币种价格 / 支付方式能力矩阵
-- 多支付商的关键：价格与支付方式都带 provider 字段
-- ============================================================

-- 订阅套餐（美元为基准价）
create table public.plans (
  code          text primary key,             -- pro_monthly / pro_yearly / trial_7d
  kind          text not null check (kind in ('monthly', 'yearly', 'trial')),
  price_usd_cents integer not null,           -- 999 / 7999 / 100
  trial_days    integer,                      -- trial_7d = 7
  duration_days integer,                      -- monthly=30, yearly=365
  is_active     boolean not null default true,
  sort_order    integer not null default 0
);

insert into public.plans (code, kind, price_usd_cents, trial_days, duration_days, sort_order) values
  ('trial_7d',    'trial',   100,  7,    null, 1),
  ('pro_monthly', 'monthly', 999, null, 30,   2),
  ('pro_yearly',  'yearly',  7999, null, 365,  3);

-- 12 种深度报告目录
create table public.report_catalog (
  slug              text primary key,
  category          text not null check (category in ('love', 'personal', 'tarot')),
  title_i18n        jsonb not null default '{}',  -- {"en":"...", "id":"...", "ar":"..."}
  summary_i18n      jsonb not null default '{}',
  price_usd_cents   integer not null,             -- 499–999
  requires_pro      boolean not null default false, -- 是否必须先订阅
  delay_hours       integer not null default 24,    -- 严格 24 小时
  prompt_key        text not null,                  -- 指向 lib/ai/prompts 的模板
  needs_birth_data  boolean not null default false, -- 是否要精确出生时间
  is_active         boolean not null default true,
  sort_order        integer not null default 0
);

create table public.prices (
  id                uuid primary key default gen_random_uuid(),
  product_type      text not null check (product_type in ('plan', 'report')),
  product_code      text not null,          -- plans.code 或 report_catalog.slug
  currency          text not null,          -- ISO 4217: USD/SGD/AUD/HKD/IDR/AED...
  amount_cents      integer not null,       -- 该币种的定价（人工设定，不做实时换算）
  provider          text not null default 'airwallex',
  provider_price_id text,                   -- Airwallex 的 price_id，其他支付商填对应 ID
  is_active         boolean not null default true,
  created_at        timestamptz not null default now(),
  unique (provider, product_type, product_code, currency)
);

-- ============================================================
-- 支付方式能力矩阵：新增支付商 = 往这里加行 + 写一个适配器
-- 系统按 国家 + 币种 + 用途 自动筛选可用方式
-- ============================================================
create table public.payment_methods (
  id                uuid primary key default gen_random_uuid(),
  provider          text not null,          -- 'airwallex' | 未来 'stripe' | 'mpesa' | 'fawry'
  code              text not null,          -- 'visa' | 'mastercard' | 'dana' | 'mpesa' ...
  display_name_i18n jsonb not null default '{}',
  method_type       text not null check (method_type in ('card', 'wallet', 'bank_transfer', 'bnpl', 'cash')),
  countries         text[] not null default '{}', -- 空数组 = 全球；否则 ISO 国家码白名单
  currencies        text[] not null default '{}', -- 可展示币种
  supports_recurring boolean not null default false, -- 订阅自动续费能力
  supports_oneoff   boolean not null default true,   -- 单买能力
  is_active         boolean not null default true,
  priority          integer not null default 100,    -- 数字越小越优先展示
  unique (provider, code)
);

-- 初始数据：信用卡（全球通用，含肯尼亚/埃及，支持订阅）+ 重点市场本地钱包
insert into public.payment_methods
  (provider, code, display_name_i18n, method_type, countries, currencies, supports_recurring, supports_oneoff, priority) values
  ('airwallex','visa',        '{"en":"Visa"}',                    'card',   '{}', '{USD,SGD,AUD,HKD,IDR,AED,EGP,KES}', true,  true, 10),
  ('airwallex','mastercard',  '{"en":"Mastercard"}',              'card',   '{}', '{USD,SGD,AUD,HKD,IDR,AED,EGP,KES}', true,  true, 11),
  ('airwallex','amex',        '{"en":"American Express"}',        'card',   '{}', '{USD,SGD,AUD,HKD,IDR,AED}',         true,  true, 20),
  ('airwallex','apple_pay',   '{"en":"Apple Pay"}',               'wallet', '{}', '{USD,SGD,AUD,HKD,IDR,AED}',         true,  true, 15),
  ('airwallex','google_pay',  '{"en":"Google Pay"}',              'wallet', '{}', '{USD,SGD,AUD,HKD,IDR,AED}',         true,  true, 16),
  ('airwallex','paypal',      '{"en":"PayPal"}',                  'wallet', '{}', '{USD,SGD,AUD,HKD,GBP,EUR}',         true,  true, 30),
  -- 印尼本地（DANA 支持订阅，其余仅单买）
  ('airwallex','dana',        '{"en":"DANA","id":"DANA"}',        'wallet', '{ID}', '{IDR,HKD,SGD,USD,AUD,EUR}',       true,  true, 25),
  ('airwallex','gopay',       '{"en":"GoPay","id":"GoPay"}',      'wallet', '{ID}', '{IDR}',                          false, true, 26),
  ('airwallex','ovo',         '{"en":"OVO"}',                     'wallet', '{ID}', '{IDR}',                          false, true, 27),
  ('airwallex','doku',        '{"en":"DOKU"}',                    'wallet', '{ID}', '{IDR}',                          false, true, 28),
  -- 阿联酋本地
  ('airwallex','tabby',       '{"en":"Tabby","ar":"تابي"}',       'bnpl',   '{AE,SA}', '{AED,SAR}',                   false, true, 29);
  -- 肯尼亚 M-Pesa / 埃及 Fawry 未来由其他支付商接入：
  -- ('mpesa','mpesa', ..., '{KE}', '{KES}', ...)
  -- ('fawry','fawry', ..., '{EG}', '{EGP}', ...)
