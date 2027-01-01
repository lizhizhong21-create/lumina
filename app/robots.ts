// robots.txt：允许搜索引擎与 AI 爬虫抓取公开页面，屏蔽后台/接口，指向 sitemap 与 llms.txt。
// GEO 抓取准入层：明确放行主流 AI 搜索/训练爬虫，让站点内容能被 ChatGPT / Perplexity /
// Claude / Gemini / Copilot / DuckDuckGo 等引用。注意 robots.txt 是"允许"清单，
// 只要不 Disallow 这些 UA 即可被抓；这里显式列出是为了意图清晰、便于审计。
import type { MetadataRoute } from 'next'

const BASE = 'https://gelstrix.com'

// 私有路径（含语言前缀版本，如 /es/account）
const PRIVATE = [
  '/api/', '/account', '/onboarding', '/login', '/signup', '/checkout/',
  ...['en','zh','id','ms','ar','sw','th','vi','fil','km','my','fa','he','ur','am','ha','yo','zu','af','fr','es','pt','hi','bn','ta','ja','ko','de','ru','tr','it','nl']
    .flatMap((loc) => ['/account','/onboarding','/login','/signup','/checkout/'].map((p) => `/${loc}${p}`)),
]

// 覆盖用户清单里各平台的底层爬虫：
// - OpenAI: OAI-SearchBot(ChatGPT Search 引用) / GPTBot(训练) / ChatGPT-User(用户触发浏览)
// - Anthropic: Claude-SearchBot(引用) / ClaudeBot(训练)
// - Perplexity: PerplexityBot
// - Google: Googlebot(搜索+AI Overviews+AI Mode) / Google-Extended(Gemini 训练开关 token)
// - Microsoft: Bingbot(Bing/Copilot)
// - Apple: Applebot(Siri / Apple Intelligence)
// - DuckDuckGo: DuckAssistBot
// - 其他: CCBot(Common Crawl，众多小引擎与模型的公共语料来源)
const AI_CRAWLERS = [
  'OAI-SearchBot', 'GPTBot', 'ChatGPT-User',
  'Claude-SearchBot', 'ClaudeBot',
  'PerplexityBot',
  'Googlebot', 'Google-Extended',
  'Bingbot',
  'Applebot', 'Applebot-Extended',
  'DuckAssistBot',
  'CCBot',
]

export default function robots(): MetadataRoute.Robots {
  // robots.txt 规范：UA 更具体的规则覆盖 "*"。
  // 通用爬虫与 AI 爬虫都需要相同的私有路径屏蔽，因此给 AI 爬虫一条共享的 Allow 规则即可，
  // 避免过去 14 × 165 行重复 Disallow 把文件膨胀到 2300+ 行。
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: PRIVATE },
      { userAgent: AI_CRAWLERS, allow: '/', disallow: PRIVATE },
    ],
    sitemap: `${BASE}/sitemap.xml`,
    host: BASE,
  }
}
