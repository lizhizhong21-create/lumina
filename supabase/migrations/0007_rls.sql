-- ============================================================
-- 0007_rls.sql
-- 行级安全（RLS）：零基础最容易漏、也最危险的一步
-- 规则：用户只能读写自己的数据；公开只读目录；服务端表禁止匿名访问
-- ============================================================

-- 先全部开启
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

-- ---------- 公开只读：任何人可读，仅服务端可写 ----------
create policy "plans_public_read" on public.plans
  for select using (true);
create policy "catalog_public_read" on public.report_catalog
  for select using (true);
create policy "payment_methods_public_read" on public.payment_methods
  for select using (true);
create policy "horoscopes_public_read" on public.horoscopes
  for select using (true);
-- prices 含支付商 ID，也可公开读（不含密钥），便于前端展示币种价格
create policy "prices_public_read" on public.prices
  for select using (true);

-- ---------- 用户私有：只能操作自己的行 ----------
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

create policy "entitlements_select_own" on public.entitlements
  for select using (auth.uid() = user_id);

create policy "subscriptions_select_own" on public.subscriptions
  for select using (auth.uid() = user_id);

create policy "checkout_select_own" on public.checkout_sessions
  for select using (auth.uid() = user_id);
create policy "checkout_insert_own" on public.checkout_sessions
  for insert with check (auth.uid() = user_id);

create policy "payments_select_own" on public.payments
  for select using (auth.uid() = user_id);

create policy "reports_select_own" on public.reports
  for select using (auth.uid() = user_id);
create policy "reports_insert_own" on public.reports
  for insert with check (auth.uid() = user_id);

create policy "compatibility_select_own" on public.compatibility_reads
  for select using (user_id is null or auth.uid() = user_id);

-- ---------- 纯服务端表：不建任何 policy = 匿名/登录用户都无权访问 ----------
-- webhook_events / jobs 只通过 service_role key 操作（绕过 RLS）
-- 写入类操作（subscriptions/payments/entitlements 的 insert/update）
-- 也只走服务端 service_role，前端无写权限，防止篡改权益。

-- 说明：service_role key 天然绕过 RLS，因此服务端可写上述所有表，
-- 但普通用户即使拿到 anon key 也无法越权。
