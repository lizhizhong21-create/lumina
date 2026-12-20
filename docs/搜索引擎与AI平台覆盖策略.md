# 搜索引擎与 AI 大模型覆盖策略（GEO）

> 更新：2026-12-19。这份文档回答：用户列的 50+ 个平台怎么覆盖、已经做了什么、还差什么。
> 结论先行：**不需要逐个平台优化。** 这些平台归为 3 类，前两类共用一套动作，做一次全平台受益。

## 一、核心认知（2026 年底核实）

1. GEO（生成式引擎优化）的优化对象不是"排名第一"，而是"让 AI 生成答案时引用你"。
2. 绝大多数 AI 引擎（ChatGPT、Gemini、Claude、Perplexity、Copilot 等）底层都依赖**同一套抓取 + 索引 + 检索**机制。优化一次，多个平台同时受益。
3. 真正起作用的只有三件事：**让 AI 爬虫能抓到你 → 内容结构化 → 被权威来源提及**。
4. 有反面案例：2026 年 3·15 曝光过用 GEO 批量投喂虚构软文操控 AI 答案的做法。我们走正路——真实内容 + 规范标记，不刷、不骗。

## 二、用户清单的三大类

### 第 1 类：AI 搜索引擎（会抓网页、直接引用）——需重点覆盖
Perplexity、Google AI Mode、Google AI Overviews、ChatGPT Search、Microsoft Copilot Search、Bing AI、Kagi、Brave Search、DuckDuckGo、Andi Search、Komo、Exa、Consensus、lenso.ai、Phind、Elicit

### 第 2 类：通用大模型（底层共用检索）——同第 1 类动作覆盖
GPT-6.3 Astra / 6.2 Sol / 6.1 Terra、Gemini 4 Neon / Carbon / Hydrogen / Helium、Claude Fable 5.2 / Opus 5.5 / Sonnet 5.5 / Haiku 5.5、Grok 4.3、Llama 4、Muse Glimmer 1.5、Mistral Large、GPT-Live-1.2、GPT-6.x 系列

- 这些是同一厂商的不同模型版本，检索/抓取机制共用，不存在"为每个版本单独优化"。
- 说明：清单里的 GPT-6.3 Astra 为 2026-12-11 刚发布，Claude Fable 5.2、Gemini 4 Neon 均为同期真实模型，清单有效。

### 第 3 类：图像 / 音视频生成模型——与文字引用基本无关
GPT Image 2、Midjourney V7、FLUX、Stable Diffusion 3.5、Sora、Veo 3.x、Runway、Suno、Udio

- 这些不产生"搜索引用流量"，只要在品牌视觉素材上保持名称/域名一致即可，无需单独 GEO。

## 三、已完成的 GEO 基建（代码中）

| 动作 | 覆盖平台 | 状态 |
|---|---|---|
| 每个语言独立 URL + hreflang + x-default | Google / Bing / 所有 AI 引擎 | ✅ 已完成 |
| 多语言 sitemap（17 页 × 32 语言） | 同上 | ✅ 已完成（本轮又加了 /faq /about） |
| WebSite + Organization JSON-LD 全站 | Google / AI 引擎理解站点主体 | ✅ 已完成 |
| FAQPage JSON-LD（FAQ 页） | ChatGPT / Perplexity / Google 富摘要直接引用问答 | ✅ 本轮完成 |
| AboutPage JSON-LD | 品牌故事被引用 | ✅ 本轮完成 |
| robots.txt 放行主流 AI 爬虫 | 见下方爬虫清单 | ✅ 本轮扩展 |
| **llms.txt**（站点根目录） | 2026 年 AI 引擎主动读取的站点说明 | ✅ 本轮新增 |

### robots.txt 当前放行的 AI 爬虫（13 个）
- OpenAI：OAI-SearchBot（ChatGPT Search 引用）、GPTBot（训练）、ChatGPT-User（用户触发浏览）
- Anthropic：Claude-SearchBot（引用）、ClaudeBot（训练）
- Perplexity：PerplexityBot
- Google：Googlebot（搜索 + AI Overviews + AI Mode）、Google-Extended（Gemini 训练开关）
- Microsoft：Bingbot（Bing / Copilot）
- Apple：Applebot、Applebot-Extended（Siri / Apple Intelligence）
- DuckDuckGo：DuckAssistBot
- Common Crawl：CCBot（众多小引擎与模型的公共语料源）

> 注意区分"训练爬虫"和"搜索引用爬虫"：GPTBot/ClaudeBot 管训练，OAI-SearchBot/PerplexityBot/Claude-SearchBot 管在 AI 答案里露出。后者一旦被 robots 挡掉，AI 答案里就很难出现你。我们已经全部放行。

## 四、上线后还需要做（依赖站点真正上线，不是代码）

1. **提交 sitemap**：Google Search Console、Bing Webmaster Tools 各提交一次 `https://gelstrix.com/sitemap.xml`。
2. **验证收录**：上线后搜 `site:gelstrix.com`，确认页面被索引。
3. **GEO 基线体检**：在 ChatGPT / Perplexity / Gemini 里问"daily horoscope app""AI tarot reading"等问题，看是否提及 Lumina；记录基线，后续定期复测。
4. **权威提及**：争取被目录站、评测文章、社交媒体提及（AI 引擎很看重"多个独立来源都提到你"）。这是持续运营动作，不是代码。
5. **国内平台海外版**：如百度国际版、腾讯元宝海外版等，若目标市场涉及中文用户，可在上线后评估；当前重点项目市场（肯尼亚/埃及/印尼/阿联酋/东南亚/拉美）以英文和本地语言为主，优先做上面 1–4。

## 五、验证情况
- `npx tsc --noEmit`：退出码 0，零错误。
- 完整页面渲染仍受沙箱 `.next` 写入限制无法实测；部署 Vercel 后需实测 `/faq`、`/about`、`/llms.txt` 与 hreflang 输出。
