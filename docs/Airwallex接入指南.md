# Airwallex 空中云汇接入指南

代码已经全部写好，支付适配层、结账、Webhook、退订、用户中心都能跑（现在是演示模式）。
**你不用懂代码**——把下面这些东西给我，我填进配置就能切成真实支付。

---

## 一、现在的状态（演示模式）

没填任何 Airwallex 参数时：
- 定价页正常显示套餐，点"选择套餐"会跳到**站内模拟收银台**
- 点"确认支付（演示）"→ 模拟开通权益 → 用户中心显示 Pro
- 一键退订、报告历史都能走通
- 全程**不产生真实扣款**

---

## 二、切成真实支付，需要你提供什么

### 第 1 组：API 凭证（在 Airwallex 后台 Developer 菜单获取）

| 要给我的 | 在哪里找 | 说明 |
|---|---|---|
| **Client ID** | Developer → API Keys | 客户唯一标识 |
| **API Key** | Developer → API Keys | 创建时立刻复制，只显示一次 |
| **Legal Entity ID** | 账户设置 / 后台 | 收款主体（你的香港公司）ID，`le_` 开头 |
| **Payment Account ID** | 账户设置 / 后台 | 收款账户 ID，`acct_` 开头 |
| **Webhook Secret** | Developer → Webhooks | 创建 Webhook 后生成，只显示一次 |

同时告诉我：**先用 sandbox（测试）还是直接 production（正式）**。强烈建议先 sandbox 跑通。

### 第 2 组：产品和价格 ID（在 Airwallex 后台 Billing → Products 创建）

Airwallex 不接受我们直接传金额，要在后台先建"产品 + 价格"，拿到 `price_id`。
每个币种要单独建一个价格。起步建议先建 **USD** 的 6 个：

| 产品 | 模式 | 价格 | 我会存成环境变量 |
|---|---|---|---|
| 7 天试用 | SUBSCRIPTION | $1 | `AW_PRICE_PLAN_TRIAL_7D_USD` |
| Pro 月付 | SUBSCRIPTION | $9.99 | `AW_PRICE_PLAN_PRO_MONTHLY_USD` |
| Pro 年付 | SUBSCRIPTION | $79.99 | `AW_PRICE_PLAN_PRO_YEARLY_USD` |
| 报告·低档 | PAYMENT | $4.99 | 见下方命名 |
| 报告·中档 | PAYMENT | $6.99 | 见下方命名 |
| 报告·高档 | PAYMENT | $9.99 | 见下方命名 |

报告 price_id 的命名规则：**slug 里的连字符 `-` 一律改成下划线 `_`**，例如：

| 报告 | 环境变量名 | 价格 |
|---|---|---|
| 灵魂伴侣画像 | `AW_PRICE_REPORT_SOULMATE_PORTRAIT_USD` | $9.99 |
| 契合度解读 | `AW_PRICE_REPORT_COMPATIBILITY_READING_USD` | $8.99 |
| 前任洞察塔罗 | `AW_PRICE_REPORT_EX_INSIGHT_TAROT_USD` | $6.99 |
| 三角恋塔罗 | `AW_PRICE_REPORT_LOVE_TRIANGLE_TAROT_USD` | $7.99 |
| 真实契合度塔罗 | `AW_PRICE_REPORT_TRUE_COMPATIBILITY_TAROT_USD` | $7.99 |
| 心碎疗愈塔罗 | `AW_PRICE_REPORT_HEARTBREAK_HEALING_TAROT_USD` | $6.99 |
| 本命星盘报告 | `AW_PRICE_REPORT_NATAL_CHART_USD` | $9.99 |
| 星盘地图报告 | `AW_PRICE_REPORT_CHART_MAP_USD` | $8.99 |
| 生命灵数报告 | `AW_PRICE_REPORT_NUMEROLOGY_USD` | $5.99 |
| 年度占星预测 | `AW_PRICE_REPORT_ANNUAL_FORECAST_USD` | $9.99 |
| 是否塔罗 | `AW_PRICE_REPORT_YES_NO_TAROT_USD` | $4.99 |
| 过去·现在·未来塔罗 | `AW_PRICE_REPORT_PAST_PRESENT_FUTURE_USD` | $5.99 |

**你要做的**：在 Airwallex 后台按上面 12 个产品建好价格，把 price_id 按这张表的变量名给我即可。`.env.example` 里已经列好全部变量名，复制过去填值就行。

⚠️ 已修复一处历史隐患：旧代码会把 `soulmate-portrait` 读成 `AW_PRICE_REPORT_SOULMATE-PORTRAIT_USD`（带连字符），现在代码和文档都统一为下划线版本，你按上表填就不会出错。

后续要加 SGD/AUD/HKD/IDR/AED 等币种，同样每个币种再建一套价格给我。

### 第 3 组：Webhook 地址（这个不用你填，是我告诉 Airwallex 填什么）

等部署上线后，我把这个地址给你，你在 Airwallex 后台 Webhooks 里填：
```
https://gelstrix.com/api/webhooks/airwallex
```
并勾选这几个事件（订阅支付成功、单次支付成功）：
- `billing_checkout.completed`（或你后台 API 版本对应的等价事件）
- `payment_intent.succeeded`

Webhook Secret 生成后给我（第 1 组里已列）。

---

## 三、你把信息给我之后，我做什么

1. 把凭证和 price_id 填进 `.env.local`（本地）和 Vercel 环境变量（线上）
2. 用 sandbox 卡号跑一遍：订阅 → Webhook 回调 → 权益开通 → 退订
3. 核对 Airwallex 后台订单与网站记录对得上
4. 确认无误后把 `AIRWALLEX_ENV` 从 `sandbox` 改成 `production`
5. 正式上线

**全程你不需要碰代码**，只需要提供上面的凭证和价格 ID，以及在后台点点鼠标建产品。

---

## 四、关于多支付商（你计划的第二、第三个平台）

架构已经支持：
- 支付适配层 `lib/payments/` 里，Airwallex 只是其中一个适配器
- 加第二个平台（如 Stripe / M-Pesa / Fawry）= 写一个新适配器文件 + 在工厂注册 + 往 `prices` / `payment_methods` 表加行
- 业务代码（权益、订阅、付费墙）**一行都不用改**

以后你要接肯尼亚 M-Pesa、埃及 Fawry 时，直接告诉我，我照这个模式加。

---

## 五、合规提醒（海外用户）

- $1 试用页面已写明"7 天后按 $9.99/月续费、可随时取消、7 天退款"
- 退订入口在用户中心显眼位置，一键操作，不需联系客服
- 这些是欧盟/英国/美国对订阅的硬性要求，已经做进界面了
