-- ============================================================
-- 0005_content.sql
-- 每日运势 / 深度报告 / 星座配对
-- 内容全部带 locale，多语言从第一天就支持
-- ============================================================

-- 每日运势：每天 UTC 0 点由 Cron 生成 12 星座 × 各语言，全站用户共享
create table public.horoscopes (
  id            uuid primary key default gen_random_uuid(),
  sign          text not null check (sign in (
    'aries','taurus','gemini','cancer','leo','virgo',
    'libra','scorpio','sagittarius','capricorn','aquarius','pisces')),
  horoscope_date date not null,
  locale        text not null default 'en',

  -- 六维度，每维 100–200 字：personal_life/career/health/mood/travel/luck
  content_json  jsonb not null default '{}',
  ritual_card   text,   -- 每日塔罗牌
  ritual_sign   text,   -- 幸运签（爱情/职业/财富指引）

  model         text,
  prompt_version text,
  created_at    timestamptz not null default now(),
  unique (sign, horoscope_date, locale)
);

create index horoscopes_lookup_idx on public.horoscopes (sign, horoscope_date, locale);

-- 深度报告实例
create table public.reports (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references public.profiles(id) on delete cascade,
  catalog_slug  text not null references public.report_catalog(slug),
  locale        text not null default 'en',
  status        public.report_status not null default 'queued',

  -- 生成输入快照（出生数据 + 用户补充的问题）
  input_json    jsonb not null default '{}',
  -- 结构化输出：sections[] 小标题+段落
  content_json  jsonb,

  deliver_at    timestamptz,   -- created_at + delay_hours(默认24)，到期才可见
  payment_id    uuid references public.payments(id) on delete set null,
  is_purchased  boolean not null default false,
  model         text,
  prompt_version text,
  error         text,
  created_at    timestamptz not null default now(),
  completed_at  timestamptz
);

create index reports_user_idx on public.reports (user_id, created_at desc);
create index reports_deliver_idx on public.reports (status, deliver_at) where status in ('ready', 'generating');

-- 星座配对（可匿名使用，user_id 可空）
create table public.compatibility_reads (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid references public.profiles(id) on delete set null,
  sign_a        text not null,
  sign_b        text not null,
  locale        text not null default 'en',
  -- 五维分数：love/friendship/trust/communication/values，用于雷达图
  scores_json   jsonb not null default '{}',
  content_json  jsonb,
  created_at    timestamptz not null default now()
);

create index compatibility_lookup_idx
  on public.compatibility_reads (sign_a, sign_b, locale);
