-- ============================================================
-- 0006_jobs.sql
-- 异步任务队列：每日运势生成、深度报告生成、支付状态同步
-- 用 Vercel Cron 每 5 分钟轮询处理，或 Supabase Edge Function
-- ============================================================

create table public.jobs (
  id            uuid primary key default gen_random_uuid(),
  type          text not null check (type in (
    'generate_daily_horoscope',
    'generate_report',
    'sync_subscription',
    'send_email'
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

create index jobs_poll_idx on public.jobs (status, run_at) where status = 'queued';

-- 领取任务（原子）：防止多实例重复处理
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
