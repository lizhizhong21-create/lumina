// 合规地区限制：与支付服务商 Airwallex（空中云汇）的制裁合规要求保持一致。
//
// 名单口径（保守，按「先不提供服务」执行；最后核对 2026-12-30）：
//   1. OFAC 全面制裁：CU 古巴、IR 伊朗、KP 朝鲜、SY 叙利亚
//   2. 俄罗斯 / 白俄罗斯广泛制裁：RU、BY
//   3. 其他 OFAC 国家级制裁、卡组织与收单行普遍拒付：AF、IQ、LY、MM、NI、SD、SO、SS、VE、YE
//
// 说明：这是面向支付合规的技术名单，不构成法律意见；以 Airwallex 与收单行最新政策为准。
// 如需增删，设置环境变量 RESTRICTED_COUNTRIES（逗号分隔 ISO 3166-1 alpha-2 国家码）即可覆盖，
// 例如 RESTRICTED_COUNTRIES=CU,IR,KP,SY,RU,BY。

export const DEFAULT_RESTRICTED_COUNTRIES = [
  'AF', // Afghanistan
  'BY', // Belarus
  'CU', // Cuba
  'IR', // Iran
  'IQ', // Iraq
  'KP', // North Korea
  'LY', // Libya
  'MM', // Myanmar
  'NI', // Nicaragua
  'RU', // Russia
  'SD', // Sudan
  'SO', // Somalia
  'SS', // South Sudan
  'SY', // Syria
  'VE', // Venezuela
  'YE', // Yemen
] as const

/** 返回当前生效的受限国家集合（大写 ISO2）。 */
export function restrictedCountries(): Set<string> {
  const raw = process.env.RESTRICTED_COUNTRIES
  if (raw !== undefined) {
    const custom = raw
      .split(',')
      .map((s) => s.trim().toUpperCase())
      .filter((s) => /^[A-Z]{2}$/.test(s))
    // 显式设为空字符串表示不限制；否则按自定义名单执行
    return new Set(custom)
  }
  return new Set<string>(DEFAULT_RESTRICTED_COUNTRIES)
}

export function isRestrictedCountry(code?: string | null): boolean {
  if (!code) return false
  return restrictedCountries().has(code.trim().toUpperCase())
}

/** 允许搜索引擎与 AI 爬虫抓取公开 SEO/GEO 入口，避免影响收录。 */
export function isSearchCrawler(ua: string): boolean {
  return /bot|crawler|spider|slurp|facebookexternalhit|applebot|perplexitybot|claudebot|gptbot|ccbot|google-inspectiontool/i.test(
    ua
  )
}

interface Notice {
  title: string
  body: string
  note: string
  dir?: 'rtl'
}

const NOTICES: Record<string, Notice> = {
  en: {
    title: 'Service unavailable in your region',
    body: 'Due to payment and regulatory requirements, Gelstrix is not currently available in your country or region.',
    note: 'This restriction comes from our payment provider’s compliance rules. We’re sorry for the inconvenience.',
  },
  zh: {
    title: '暂未向您所在地区开放',
    body: '受支付与合规要求限制，Gelstrix 目前暂未向您所在的国家或地区提供服务。',
    note: '该限制来自支付服务商的合规规则，给您带来不便敬请谅解。',
  },
  ru: {
    title: 'Сервис недоступен в вашем регионе',
    body: 'В связи с требованиями платёжного обслуживания и регулирования сервис Gelstrix временно недоступен в вашей стране или регионе.',
    note: 'Ограничение связано с правилами соответствия нашего платёжного провайдера. Приносим извинения за неудобства.',
  },
  ar: {
    title: 'الخدمة غير متاحة في منطقتك',
    body: 'بسبب متطلبات الدفع والامتثال التنظيمي، خدمة Gelstrix غير متاحة حالياً في بلدك أو منطقتك.',
    note: 'ينبع هذا القيد من قواعد الامتثال لدى مزوّد الدفع لدينا. نعتذر عن أي إزعاج.',
    dir: 'rtl',
  },
  fa: {
    title: 'سرویس در منطقه شما در دسترس نیست',
    body: 'به دلیل الزامات پرداخت و مقررات، سرویس Gelstrix در حال حاضر در کشور یا منطقه شما ارائه نمی‌شود.',
    note: 'این محدودیت بر اساس قوانین انطباق ارائه‌دهنده پرداخت ما است. از این بابت پوزش می‌خواهیم.',
    dir: 'rtl',
  },
  es: {
    title: 'Servicio no disponible en tu región',
    body: 'Por requisitos de pago y cumplimiento normativo, Gelstrix no está disponible actualmente en tu país o región.',
    note: 'Esta restricción proviene de las normas de cumplimiento de nuestro proveedor de pagos. Lamentamos las molestias.',
  },
  pt: {
    title: 'Serviço indisponível na sua região',
    body: 'Por requisitos de pagamento e conformidade, o Gelstrix não está disponível no seu país ou região neste momento.',
    note: 'Esta restrição decorre das regras do nosso provedor de pagamentos. Pedimos desculpa pelo transtorno.',
  },
  fr: {
    title: 'Service indisponible dans votre région',
    body: 'Pour des raisons de paiement et de conformité réglementaire, Gelstrix n’est pas accessible depuis votre pays ou région.',
    note: 'Cette restriction découle des règles de conformité de notre prestataire de paiement. Nous sommes désolés pour la gêne occasionnée.',
  },
}

/** 中性、低带宽的 451 提示页（无外部依赖，遵循品牌亮色视觉）。 */
export function restrictedPageHtml(locale?: string): string {
  const n = NOTICES[locale || 'en'] || NOTICES.en
  const rtl = n.dir === 'rtl' ? ' dir="rtl"' : ''
  return `<!doctype html><html lang="${locale || 'en'}"${rtl}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${n.title} | Gelstrix</title><style>*{box-sizing:border-box}body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#FAFAF9;color:#1E1B4B;font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;padding:24px}main{max-width:520px;text-align:center}.brand{font-family:"Cormorant Garamond",Georgia,serif;font-size:32px;letter-spacing:.06em;color:#6366F1;margin-bottom:28px}h1{font-family:"Cormorant Garamond",Georgia,serif;font-size:30px;font-weight:600;line-height:1.25;margin:0 0 16px}p{font-size:15px;line-height:1.7;color:#475569;margin:0 0 10px}.note{font-size:13px;color:#64748B;margin-top:20px}.rule{width:48px;height:2px;background:#EC4899;margin:24px auto 0;border-radius:2px}</style></head><body><main><div class="brand">✦ GELSTRIX</div><h1>${n.title}</h1><p>${n.body}</p><p class="note">${n.note}</p><div class="rule"></div></main></body></html>`
}
