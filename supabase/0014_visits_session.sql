-- 0014: visits 增加会话标识，用于计算真实跳出率与落地页
--
-- 背景：visits 原本只有 visitor_hash（IP+UA+当日盐值的哈希），是「当日去重访客」，
-- 无法区分同一天内的多个访问会话，因此算不出跳出率（会话内只看了 1 个页面就离开的比例）。
-- 漏斗表 funnel_events 早已有 session_id（cookie gelstrix_sid），这里让访问统计复用同一个会话。
--
-- 幂等：可重复执行，不会破坏已有数据。已有行 session_id 为 NULL，统计时按 visitor_hash 兜底。

alter table public.visits add column if not exists session_id text;

create index if not exists visits_session_idx on public.visits (session_id);

-- 验证：应返回 1 行，且 session_id 存在
select column_name as "已加的列"
from information_schema.columns
where table_schema = 'public' and table_name = 'visits' and column_name = 'session_id';
