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
