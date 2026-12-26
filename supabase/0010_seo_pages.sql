-- 0010 动态 SEO 内容页表（持续流量引擎）
-- 用途：承接多国家长尾关键词，由 scripts/seo/自动增长.py 持续生成并写入，
--       无需重新部署即可上线新页面；sitemap.ts 自动收录所有 published 页面。
-- 隐私/安全：启用 RLS 且不创建任何 policy，仅 service_role 可读写，前端无法伪造内容。

create table if not exists public.seo_pages (
  id bigserial primary key,
  slug text not null,                  -- URL 段，如 /guide/tarot-card-meanings
  locale text not null,                -- en / zh / es / fr / de / pt / id / ms / ja ...
  country text,                        -- 目标国家，如 US / DE / BR / ID
  primary_keyword text not null,       -- 一页一词，唯一主关键词
  secondary_keywords text[] not null default '{}',
  title text not null,
  meta_description text not null,
  h1 text not null,
  lead text not null,                  -- 前 100 词直接回答问题（GEO / AI 搜索引用核心）
  sections jsonb not null default '[]'::jsonb,  -- [{ "heading": "...", "body": "..." }]
  faq jsonb not null default '[]'::jsonb,       -- [{ "q": "...", "a": "..." }]
  status text not null default 'published',     -- published / draft / archived
  source text not null default 'auto',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (locale, slug)
);

create index if not exists seo_pages_status_locale_idx on public.seo_pages (status, locale);
create index if not exists seo_pages_keyword_idx on public.seo_pages (primary_keyword);

alter table public.seo_pages enable row level security;

-- 验证：应返回 1 行 seo_pages
select table_name as "已建好的表"
from information_schema.tables
where table_schema = 'public' and table_name = 'seo_pages';
