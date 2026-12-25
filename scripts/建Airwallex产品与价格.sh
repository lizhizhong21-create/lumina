#!/usr/bin/env bash
# 批量在 Airwallex 创建 Gelstrix 的产品与价格（USD 一套，15 个）
# 用法：
#   export AIRWALLEX_CLIENT_ID=...
#   export AIRWALLEX_API_KEY=...
#   ./scripts/建Airwallex产品与价格.sh
#
# 幂等：已存在同名产品/价格时跳过，不重复创建。
# 输出：.env.local 需要追加的 15 个 AW_PRICE_* 变量（已脱敏请自行核对）
set -euo pipefail

BASE="https://api.airwallex.com"
KEY="${AIRWALLEX_API_KEY:?请先 export AIRWALLEX_API_KEY}"
CID="${AIRWALLEX_CLIENT_ID:?请先 export AIRWALLEX_CLIENT_ID}"

TOKEN=$(curl -s --max-time 20 -X POST "$BASE/api/v1/authentication/login" \
  -H "x-api-key: $KEY" -H "x-client-id: $CID" \
  | python3 -c "import sys,json;print(json.load(sys.stdin)['token'])")

api() { # api <path> <json>
  curl -s --max-time 30 -X POST "$BASE$1" \
    -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
    -d "$2"
}

rid() { python3 -c "import uuid;print(uuid.uuid4())"; }

# 读取已有产品，价格名到 price_id 的映射靠价格列表反查
existing_products=$(curl -s --max-time 20 -H "Authorization: Bearer $TOKEN" \
  "$BASE/api/v1/billing/products?page_size=100")
existing_prices=$(curl -s --max-time 20 -H "Authorization: Bearer $TOKEN" \
  "$BASE/api/v1/billing/prices?page_size=100")

# 格式: 名称|类型|金额(主货币单位)|单位|周期|环境变量后缀
CATALOG=$(cat <<'EOF'
Gelstrix Pro Monthly|SUBSCRIPTION|9.99|per_month|MONTH|PLAN_PRO_MONTHLY_USD
Gelstrix Pro Yearly|SUBSCRIPTION|79.99|per_year|YEAR|PLAN_PRO_YEARLY_USD
Gelstrix 7-Day Trial|SUBSCRIPTION|1.00|per_week|WEEK|PLAN_TRIAL_7D_USD
Soulmate Portrait|PAYMENT|9.99|per_report||REPORT_SOULMATE_PORTRAIT_USD
Compatibility Reading|PAYMENT|8.99|per_report||REPORT_COMPATIBILITY_READING_USD
Ex Insight Tarot|PAYMENT|6.99|per_report||REPORT_EX_INSIGHT_TAROT_USD
Love Triangle Tarot|PAYMENT|7.99|per_report||REPORT_LOVE_TRIANGLE_TAROT_USD
True Compatibility Tarot|PAYMENT|7.99|per_report||REPORT_TRUE_COMPATIBILITY_TAROT_USD
Heartbreak Healing Tarot|PAYMENT|6.99|per_report||REPORT_HEARTBREAK_HEALING_TAROT_USD
Natal Chart Report|PAYMENT|9.99|per_report||REPORT_NATAL_CHART_USD
Astrocartography Map|PAYMENT|8.99|per_report||REPORT_CHART_MAP_USD
Life Path Numerology|PAYMENT|5.99|per_report||REPORT_NUMEROLOGY_USD
Annual Astrology Forecast|PAYMENT|9.99|per_report||REPORT_ANNUAL_FORECAST_USD
Yes No Tarot|PAYMENT|4.99|per_report||REPORT_YES_NO_TAROT_USD
Past Present Future Tarot|PAYMENT|5.99|per_report||REPORT_PAST_PRESENT_FUTURE_USD
EOF
)

echo "开始创建…"
while IFS='|' read -r NAME TYPE AMOUNT UNIT PERIOD VARSUF; do
  [ -z "$NAME" ] && continue

  # 找已有产品
  PRD=$(printf '%s' "$existing_products" | python3 -c "
import sys,json
items=json.load(sys.stdin).get('items',[])
hit=[i['id'] for i in items if i.get('name')=='''$NAME''']
print(hit[0] if hit else '')
")

  if [ -z "$PRD" ]; then
    RESP=$(api "/api/v1/billing/products/create" \
      "{\"request_id\":\"$(rid)\",\"name\":\"$NAME\",\"description\":\"Gelstrix AI astrology product\"}")
    PRD=$(printf '%s' "$RESP" | python3 -c "import sys,json;print(json.load(sys.stdin).get('id',''))")
    if [ -z "$PRD" ]; then echo "  [失败] 产品 $NAME: $RESP"; continue; fi
    echo "  [新建成品] $NAME -> $PRD"
    sleep 0.4
  else
    echo "  [已存在] $NAME -> $PRD"
  fi

  # 找该产品下已有的同名价格
  PRI=$(printf '%s' "$existing_prices" | python3 -c "
import sys,json
items=json.load(sys.stdin).get('items',[])
hit=[i['id'] for i in items if i.get('product_id')=='''$PRD''']
print(hit[0] if hit else '')
")

  if [ -z "$PRI" ]; then
    # 官方格式（实测 2026-12-25 确认）：
    # - 金额用主货币单位（9.99 表示 $9.99），不是分
    # - 循环价格靠 recurring 对象识别，不传 type
    # - 一次性价格不传 recurring
    if [ "$TYPE" = "SUBSCRIPTION" ]; then
      BODY="{\"request_id\":\"$(rid)\",\"product_id\":\"$PRD\",\"name\":\"$NAME USD\",\"currency\":\"USD\",\"pricing_model\":\"PER_UNIT\",\"unit_amount\":$AMOUNT,\"recurring\":{\"period\":1,\"period_unit\":\"$PERIOD\"}}"
    else
      BODY="{\"request_id\":\"$(rid)\",\"product_id\":\"$PRD\",\"name\":\"$NAME USD\",\"currency\":\"USD\",\"pricing_model\":\"PER_UNIT\",\"unit_amount\":$AMOUNT}"
    fi
    RESP=$(api "/api/v1/billing/prices/create" "$BODY")
    PRI=$(printf '%s' "$RESP" | python3 -c "import sys,json;print(json.load(sys.stdin).get('id',''))")
    if [ -z "$PRI" ]; then echo "  [失败] 价格 $NAME: $RESP"; continue; fi
    echo "  [新建成品] 价格 $NAME -> $PRI"
    sleep 0.4
  else
    echo "  [已存在] 价格 $NAME -> $PRI"
  fi

  echo "AW_PRICE_${VARSUF}=${PRI}"
done <<< "$CATALOG"

echo
echo "完成。请把上面 15 行 AW_PRICE_* 追加到 .env.local 与 Vercel 环境变量。"
echo "注意：若你的 Airwallex 后台需要手动关联收款账户，请在后台逐个确认价格已挂到你的香港收款账户。"
