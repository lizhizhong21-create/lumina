-- ============================================================
-- 0001_init.sql
-- 基础扩展、枚举类型、通用函数
-- 面向：全球覆盖 + 多语言 + 多支付商
-- ============================================================

create extension if not exists "pgcrypto";

-- 语言代码（BCP 47 简化）：en=英语, id=印尼语, ar=阿拉伯语, sw=斯瓦希里语, zh=中文, ms=马来语
-- 不做国家封锁，语言只是展示层；推广时再按国家筛选投流。

-- 订阅状态
create type public.subscription_status as enum (
  'trialing',      -- $1 试用 7 天中
  'active',        -- 有效付费
  'past_due',      -- 扣款失败，宽限中
  'cancel_at_period_end', -- 已申请退订，周期末生效
  'cancelled',     -- 已取消
  'expired'        -- 到期
);

-- 支付状态
create type public.payment_status as enum (
  'pending', 'succeeded', 'failed', 'refunded', 'partially_refunded'
);

-- 报告生成状态
create type public.report_status as enum (
  'queued', 'generating', 'ready', 'delivered', 'failed'
);

-- 任务状态
create type public.job_status as enum (
  'queued', 'running', 'done', 'failed', 'dead'
);

-- 更新 updated_at 的通用触发器
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;
