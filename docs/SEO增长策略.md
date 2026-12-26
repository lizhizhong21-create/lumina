# Gelstrix 多国家 SEO / GEO 增长策略

> 目标：把「零星访问」变成「可持续的自然搜索流量」，并让内容能被 ChatGPT / Perplexity / Google AI Overviews 引用。
> 基准：2026-12-26 诊断。真实关键词库见 `docs/SEO关键词库.json`（861 个 Google Autocomplete 实采长尾词，16 个国家）。

---

## 一、现状诊断

### 已经做对的
- 32 语言 + hreflang + canonical + 动态 sitemap（1496 URL）+ robots.txt
- WebSite / Organization / Article 结构化数据
- 每日 Cron 生成 12 星座 × 12 核心语言日运（144 篇/天）

### 拉低排名的硬伤（已修或待修）
| 问题 | 影响 | 状态 |
|---|---|---|
| 9 个页面标题写死 `\| Lumina`，模板再追加一次 → `\| Lumina \| Lumina` | 标题重复、CTR 下降 | ✅ 已修并部署 |
| 12 个报告页正文仅约 387 字符 | 薄内容，几乎无法排长尾词 | 待补（下一轮） |
| 无信息型长尾内容矩阵（塔罗牌含义、星座配对、本命盘解读） | 占星塔罗站 80% 自然流量来自这类词，目前完全没有承接页 | ✅ 引擎已上线，首批 27 页生成中 |
| `/api/track` 未过滤非本站路径 | 18 条 Shopify 残留脏数据污染统计 | ✅ 已加白名单并清理 |
| 品牌名 `Lumina` 与域名 `gelstrix.com` 不一致 | 品牌词搜索与识别分裂 | 待确认（见文末） |

### 流量基线（12-25 ~ 12-26，清洗后）
- 总 40 条，真人约 18 条，独立访客约 14（US 10、HK 3、SG 2、IL/ES/DE/FI/FR 各 1）
- 来源 34 direct、2 yandex；**Google / Bing / 社交自然流量 ≈ 0**
- 没有 `checkout_sessions` 付费转化

结论：目前不是「关键词没选对」，而是**承接页根本不存在 + 站点刚上线尚未建立索引与权威度**。

---

## 二、分国家策略（按购买力 × 竞争度 × 语言供给分层）

### Tier 1：英语主力（US / GB / CA / AU / IN / PH）
- **搜索习惯**：`tarot card meanings`、`daily horoscope today [sign]`、`love compatibility astrology`、`birth chart calculator`、`tarot spreads`
- **策略**：抢高意图长尾 + 高 CPC 商业词。先做 22 张大阿卡纳牌含义（正位/逆位/爱情）、78 组星座配对、牌阵指南，全部内链到对应付费报告。
- **落地页**：`/en/guide/tarot-*`、`/en/guide/compatibility-*`、`/en/guide/birth-chart-meaning` → CTA 到 `/en/reports/*` 与 `/en/compatibility`
- **竞争策略**：不硬刚 `daily horoscope` 这类大词（被 Vogue/Astro.com 占据），用「牌名 + 场景 + 正逆位」长尾切入。

### Tier 2：欧洲高价值本地语言（DE / FR / ES / IT / BR / PT）
- **搜索习惯**：
  - DE：`Tageshoroskop Widder`、`Tarot Karten Bedeutung`、`Geburtshoroskop berechnen`
  - FR：`horoscope du jour`、`signification cartes tarot`、`compatibilité astrologique`
  - ES：`horóscopo de hoy`、`significado cartas del tarot`、`carta natal gratis`
  - BR：`horóscopo de hoje`、`significado das cartas de tarot`、`mapa natal`
- **策略**：**英语词竞争最激烈，本地语言词竞争低 3–5 倍且购买力高**。每国做 5 个核心概念页 + 22 张牌含义 + 12 星座配对，用本地语言自然写作（不做机翻）。
- **优势**：Google 对「本地语言 + hreflang 完整」的站点给更高信任度；欧洲用户对付费报告接受度好。

### Tier 3：亚洲高增长（ID / MY / SG / JP / ZH / TH / VI）
- **搜索习惯**：
  - ID：`arti kartu tarot the fool`、`ramalan zodiak hari ini`、`kecocokan zodiak`
  - JP：`タロットカード 意味 大アルカナ`、`今日の星座占い`、`星座 相性`
  - ZH：`塔罗牌含义`、`上升星座是什么意思`、`今日星座运势`
  - MY：`makna kad tarot`、`keserasian zodiak`
- **策略**：移动端为主（占比预计 >70%），内容要短段落、表格化、FAQ 折叠；用「牌名清单 + 速查表」承接 `意味一覧`、`含义大全` 这类词。
- **注意**：JP / ZH 用户更看重「准确 + 简洁」，避免欧美式冗长铺垫。

### Tier 4：长尾红利（MX / AR / AE / SA / TR / NL）
- 不主动铺量，等 Tier 1–3 有收录和转化后，用同一套主题模板低成本复制（AI 生成 + 人工抽检）。

---

## 三、关键词矩阵（一页一词，多语言共享 slug）

| 主题族 | 页面数/语言 | 商业价值 | 承接产品 |
|---|---|---|---|
| 22 张大阿卡纳牌含义 | 22 | ★★★★★ 极高（直接对应塔罗报告） | `/reports/*`、单买报告 |
| 12×12 星座配对 | 78（去重） | ★★★★★ 极高 | `/compatibility`、配对报告 |
| 本命盘 / 上升星座 / 宫位 / 相位 | 10 | ★★★★☆ 高 | 本命盘报告 |
| 塔罗牌阵 / 正逆位 / 抽牌指南 | 8 | ★★★★☆ 高 | 塔罗报告 |
| 12 星座性格 / 爱情 / 事业 | 12（已有 `/sign/*`） | ★★★☆☆ 中 | 日运、Pro 订阅 |
| 每日 / 每月 / 年度运势 | 已有 Cron + `/month/*` `/year/*` | ★★★☆☆ 中（复访与留存） | Pro 订阅 |

**总潜力**：22 牌 × 8 语言 = 176 页 + 78 配对 × 4 语言 = 312 页 + 概念页 40 ≈ **500+ 高质量承接页**，全部自动进 sitemap，无需重新部署。

---

## 四、GEO（AI 搜索优化）专项

AI 搜索（ChatGPT Search / Perplexity / Google AI Overviews）的引用逻辑与经典 SEO 不同，本项目已落地：

1. **前 100 词直接回答**：`seo_pages.lead` 字段强制 60–100 词定义式回答，事实密度高、可被整段引用
2. **FAQPage + Article JSON-LD**：每个指南页自动输出结构化数据
3. **`llms.txt`**：`https://gelstrix.com/llms.txt`，给 AI 爬虫提供站点结构、语言清单、动态指南页索引与引用规范
4. **E-E-A-T 与合规表述**：每页带「仅供自我觉察与娱乐参考」免责声明，不讲预测、不夸大
5. **内容新鲜度**：日运每日更新，指南页 `dateModified` 随更新自动刷新

---

## 五、持续学习闭环（每周自动运行）

```
周一  关键词采集.py    → Google Autocomplete 按 16 国重采，更新 docs/SEO关键词库.json
周一  自动增长.py      → 找出未覆盖主题，按 tier + 语言均衡生成 12–20 页写入 seo_pages
每日  sitemap.ts       → 自动收录新页面；日运 Cron 更新
每周  流量复盘         → 查 visits 表（国家/页面/来源）+ GSC 查询词，调整下批主题权重
```

**学习与迭代规则**：
- 某国家 / 语言的页面进入 Top 展示或带来点击 → 下轮加大该国同主题族产出
- 某主题连续 4 周零曝光 → 停止扩量，改标题/内容或合并
- 关键词库每周刷新，自动捕捉新出现的真实搜索词（如新牌、新配对、节日词）
- 每月抽检 AI 生成内容，避免事实错误或机械翻译

---

## 六、预期与衡量

| 阶段 | 时间 | 合理预期 |
|---|---|---|
| 收录期 | 1–4 周 | Google 开始收录指南页，Impressions 从 0 到数千 |
| 起量期 | 2–3 个月 | 长尾词进入前 20–50 名，出现首批自然点击 |
| 稳定期 | 4–6 个月 | 长尾矩阵形成，自然流量与报告/订阅转化开始可测 |

**诚实说明**：SEO 不存在「立刻源源不断流量」。当前能做的是把**内容供给、技术地基、自动化迭代**一次性建好，让流量随收录和域名权威度自然累积。要加速，还需要：
1. Google Search Console 验证并主动提交 sitemap（需在 GSC 后台加域并放 DNS TXT 记录）
2. 少量高质量外链 / 社区曝光（Reddit r/tarot、 Pinterest 占星图卡、TikTok 短视频导流）
3. 品牌名统一（当前 `Lumina` vs 域名 `gelstrix.com`）

---

## 七、待用户确认

1. **是否执行 `supabase/0010_seo_pages.sql`**（在 Supabase SQL Editor 粘贴运行，建 `seo_pages` 表）—— 表建好后首批 27 页即可一键上线
2. **品牌名是否从 `Lumina` 统一为 `Gelstrix`**（涉及标题、Logo、文案；统一后品牌词搜索才有积累）
3. **是否提供 Google Search Console 访问权限**（用于真实查询词/排名复盘，是「持续学习」最重要的数据源）
