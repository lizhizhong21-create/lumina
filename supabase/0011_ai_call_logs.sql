-- 0011 AI 调用观测表（自有调用逻辑的反馈闭环）
-- 用于记录每次大模型调用的目的、prompt 版本、模型、耗时、成功/失败原因，
-- 便于按版本对比效果、排查失败与估算成本。仅 service_role 可读写。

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

-- 个人 AI 日运缓存：按 (user_id, date, prompt_version) 去重，prompt 升级后自动重生成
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

select table_name as "已建好的表"
from information_schema.tables
where table_schema = 'public' and table_name in ('ai_call_logs', 'personal_horoscopes');
