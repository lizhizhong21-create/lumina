-- 0012: 转化漏斗事件表（仅 service_role 写入/读取，前端不可伪造或查询）
-- 衡量：Landing → 输入生日 → 看到个人星座 → 建档/注册 → 触达付费墙 → 发起结账 → 支付成功 → 退订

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
