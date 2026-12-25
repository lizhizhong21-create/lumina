# Airwallex 空中云汇接入 · 后台设置清单（2026-12-25 实测版）

本文档基于对真实 API 的逐层探测写成，不是照抄文档。照着做即可，不需要理解代码。

---

## 一、已完成的凭证（已写入 Vercel + .env.local）

| 变量 | 值 | 状态 |
|---|---|---|
| `AIRWALLEX_ENV` | `production` | ✅ 已配置 |
| `AIRWALLEX_CLIENT_ID` | `9JMHepUHR6eNogB0iOiwGQ` | ✅ 已配置，已实测认证通过 |
| `AIRWALLEX_API_KEY` | `2c85749d…13e20` | ✅ 已配置，已实测认证通过 |
| `AIRWALLEX_LEGAL_ENTITY_ID` | `le_` 开头 | ⏳ 待提供 |
| `AIRWALLEX_PAYMENT_ACCOUNT_ID` | `acct_` 开头 | ⏳ 待提供 |
| `AIRWALLEX_WEBHOOK_SECRET` | 建 Webhook 后生成 | ⏳ 待提供 |

> 若要改用沙盒测试，把 `AIRWALLEX_ENV` 改成 `sandbox`，并换成沙盒账号的 key（两套 key 完全独立，不能混用）。

---

## 二、两个 ID 去哪拿

### 1. `acct_` 收款账户 ID
路径：**开发者 → API 密钥 → 点开密钥 → API 密钥详情 → 「账户」行**
该行末尾有一个复制图标，点一下即可拿完整串（截图里被屏幕宽度截断了）。

### 2. `le_` 法律实体 ID
路径：**设置 → 法律实体（Legal Entities）→ 选中香港主体 → 复制 ID**

API 密钥页不显示这个 ID，必须单独找。

**为什么不能让我用 API 自动取**：这把是 Scoped 密钥，没有 Admin 权限。Airwallex 所有查询类接口
（`payment_accounts` / `legal_entities` / `linked_accounts` / `accounts` / `customers`）
都会返回 `Admin permissions required`，只有创建类接口放行。所以只能人工取。

---

## 三、创建结账时 API 的真实校验顺序（实测）

我们用真实 API 一层层试出来的，比看文档准确：

1. `line_items[].price_id` 必须以 `pri_` 开头，否则报
   `The ID should start with one of the allowed prefixes: 'pri_'`
2. `mode=PAYMENT` 时必须带 `invoice_data`（至少含 `name`、`email`），
   否则报 `invoice_data must be provided for PAYMENT mode in checkout.`
3. **该卖家有多个法律实体，`legal_entity_id` 必填**，否则报
   `Need to specify the legal_entity_id in the request, since the seller has multiple entities.`

代码 `lib/payments/airwallex.ts` 已在 `createCheckout` 中传了 `legal_entity_id` 与
`linked_payment_account_id`，但**还需要补 `invoice_data`**——这是接下来要改的一处。

---

## 四、要建的产品与价格

Airwallex 不接受直接传金额，必须先在后台建「产品 + 价格」，拿 `price_id`。
建价需要 `product_id`，建产品返回 `prd_` 开头 ID。

建产品（POST `/api/v1/billing/products/create`）：
```json
{ "request_id": "<uuid>", "name": "Gelstrix Pro", "description": "..." }
```
建一次性价格（POST `/api/v1/billing/prices/create`）：
```json
{ "request_id": "<uuid>", "product_id": "prd_...", "name": "Pro Monthly USD",
  "unit_amount": 999, "currency": "USD", "unit": "per_month", "type": "PAYMENT" }
```
建循环价格：
```json
{ "request_id": "<uuid>", "product_id": "prd_...", "name": "Pro Monthly USD",
  "unit_amount": 999, "currency": "USD", "unit": "per_month", "type": "RECURRING",
  "billing_type": "IN_ADVANCE", "period_type": "MONTHLY", "period_count": 1 }
```
（`type` 用 `RECURRING` / `PERIOD` 表示循环；结账时 mode 才是 `SUBSCRIPTION`。）

### 需要建的全部 15 个（先建 USD 一套即可跑通全部功能）

**订阅类 3 个**
| 产品 | 价格 | 环境变量 |
|---|---|---|
| 7 天试用（到期转 $9.99/月） | $1 | `AW_PRICE_PLAN_TRIAL_7D_USD` |
| Pro 月付 | $9.99/月 | `AW_PRICE_PLAN_PRO_MONTHLY_USD` |
| Pro 年付 | $79.99/年 | `AW_PRICE_PLAN_PRO_YEARLY_USD` |

**报告类 12 个（一次性）**
| 报告 | 价格 | 环境变量 |
|---|---|---|
| Soulmate Portrait | $9.99 | `AW_PRICE_REPORT_SOULMATE_PORTRAIT_USD` |
| Compatibility Reading | $8.99 | `AW_PRICE_REPORT_COMPATIBILITY_READING_USD` |
| Ex Insight Tarot | $6.99 | `AW_PRICE_REPORT_EX_INSIGHT_TAROT_USD` |
| Love Triangle Tarot | $7.99 | `AW_PRICE_REPORT_LOVE_TRIANGLE_TAROT_USD` |
| True Compatibility Tarot | $7.99 | `AW_PRICE_REPORT_TRUE_COMPATIBILITY_TAROT_USD` |
| Heartbreak Healing Tarot | $6.99 | `AW_PRICE_REPORT_HEARTBREAK_HEALING_TAROT_USD` |
| Natal Chart Report | $9.99 | `AW_PRICE_REPORT_NATAL_CHART_USD` |
| Astrocartography Map | $8.99 | `AW_PRICE_REPORT_CHART_MAP_USD` |
| Life Path Numerology | $5.99 | `AW_PRICE_REPORT_NUMEROLOGY_USD` |
| Annual Astrology Forecast | $9.99 | `AW_PRICE_REPORT_ANNUAL_FORECAST_USD` |
| Yes / No Tarot | $4.99 | `AW_PRICE_REPORT_YES_NO_TAROT_USD` |
| Past · Present · Future Tarot | $5.99 | `AW_PRICE_REPORT_PAST_PRESENT_FUTURE_USD` |

> 建议：先只建 1 个订阅（$1 试用）+ 1 个报告，跑通「付款 → 回调 → 开通权益」整条链路，
> 确认无误再补齐其余 13 个，避免白建。

---

## 五、Webhook

路径：**开发者 → Webhooks**
- URL：`https://gelstrix.com/api/webhooks/airwallex`
- 事件：勾选支付/结账成功相关事件（payment.succeeded、order.paid 等）
- 创建后生成 **Webhook Secret**（只显示一次），发给开发者填入 `AIRWALLEX_WEBHOOK_SECRET`

代码侧已实现：HMAC-SHA256 验签、时间戳防重放、事件幂等、会话回查（不信任 metadata 伪造）。

---

## 六、实测留下的痕迹

为验证接口连通性，在正式环境建过一个测试产品与测试价格，现已停用（`active=false`）：
- 产品 `prd_sgpd57mzchpesa8rnbb`（Gelstrix Test）
- 价格 `pri_sgpd7h8jlhpesacry8t`（USD 1.00, ONE_OFF）

停用后不会出现在用户界面、也无法被购买。如需彻底删除需 Admin 权限，可忽略。

---

## 七、常见问题

**Q：提示 `Admin permissions required`**
A：这是正常的。该密钥没有 Admin 权限，只有 create 类接口可用。不影响收款。

**Q：结账报 `Need to specify the legal_entity_id`**
A：说明卖家有多个法律实体，必须在请求里明确指定。把后台拿到的 `le_` 填进环境变量。

**Q：IP 白名单要填吗**
A：**留空**。Vercel 是 Serverless，出口 IP 动态变化，填了会导致支付莫名失败。安全靠 API Key 保密 + Webhook 验签。

**Q：上线前要不要收紧密钥权限**
A：建议。当前这把开了全权限（含 Payouts/Issuing/Spend），风险偏高。上线前重建一把只勾
Billing + Checkout + Payments + Webhooks 的最小权限密钥替换掉即可。

**Q：订阅收款还没审核通过，能测吗**
A：API 层已可用（我们已实测订阅型价格接口正常）。审核只是后台建订阅型价格的前置条件，
审核通过后建价即可，不需要改代码。
