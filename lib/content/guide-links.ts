// 站内主题簇内链：从内置指南 + seo_pages 取当前语言的最新指南页，
// 让 72+ 长尾页不再只是 sitemap 孤岛，而是从主题中心页 1~2 跳可达。
import { createClient } from '@supabase/supabase-js'
import { ALL_STATIC_GUIDES } from '@/lib/content/seo-guides'

export type GuideLink = { slug: string; h1: string; primary_keyword: string }

export async function topGuidesForLocale(locale: string, limit = 8): Promise<GuideLink[]> {
  const bySlug = new Map<string, GuideLink>()
  for (const g of ALL_STATIC_GUIDES) {
    if (g.locale === locale) {
      bySlug.set(g.slug, { slug: g.slug, h1: g.h1, primary_keyword: g.primary_keyword })
    }
  }
  // 当前语言不足时，用英文指南补齐，保证任何语言都有可见内链
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (url && key) {
    try {
      const admin = createClient(url, key, {
        auth: { persistSession: false, autoRefreshToken: false },
        global: { fetch: (input, init) => fetch(input, { ...init, cache: 'no-store' }) },
      })
      const { data } = await admin.from('seo_pages')
        .select('slug,locale,h1,primary_keyword,updated_at')
        .eq('status', 'published')
        .order('updated_at', { ascending: false })
        .limit(300)
      for (const r of data || []) {
        if (r.locale === locale && !bySlug.has(r.slug)) {
          bySlug.set(r.slug, { slug: r.slug, h1: r.h1, primary_keyword: r.primary_keyword })
        }
      }
    } catch {
      // 表不可用时仍返回内置指南
    }
  }
  if (bySlug.size < limit) {
    for (const g of ALL_STATIC_GUIDES) {
      if (g.locale === 'en' && !bySlug.has(g.slug)) {
        bySlug.set(g.slug, { slug: g.slug, h1: g.h1, primary_keyword: g.primary_keyword })
      }
    }
  }
  return [...bySlug.values()].slice(0, limit)
}
