-- 0009 访问统计表（自建轻量埋点，替代/补充 Vercel Web Analytics）
-- 目标：即使没有 Vercel 面板权限，也能随时查到访客数、国家、页面、来源。
-- 隐私友好：不存 IP 原文，只存 Vercel 边缘注入的国家码 + 当日哈希访客标识。
-- 仅 service_role 可读写（启用 RLS 且不放开任何 policy），访客前端无法伪造。

create table if not exists public.visits (
  id bigserial primary key,
  created_at timestamptz not null default now(),
  visit_date date not null default (timezone('utc', now()))::date,
  country_code text,                 -- ISO 3166-1 alpha-2，来自 x-vercel-ip-country
  country_region text,               -- 来自 x-vercel-ip-country-region
  city text,                         -- 来自 x-vercel-ip-city（URL 解码）
  path text not null default '/',    -- 页面路径，不含 query 参数
  locale text,                       -- 页面语言
  referrer_host text,                -- 来源域名，不含完整 URL
  device text,                       -- mobile / desktop / tablet
  is_bot boolean not null default false,
  visitor_hash text                  -- 当日访客去重哈希（不含 IP 原文）
);

create index if not exists visits_created_at_idx on public.visits (created_at desc);
create index if not exists visits_date_country_idx on public.visits (visit_date, country_code);
create index if not exists visits_visitor_hash_idx on public.visits (visitor_hash);

alter table public.visits enable row level security;

-- 故意不创建任何 policy：只有 service_role 能读写，anon/authenticated 完全无权访问。

-- 验证：应返回 1 行 visits
select table_name as "已建好的表"
from information_schema.tables
where table_schema = 'public' and table_name = 'visits';
