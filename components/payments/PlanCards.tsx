'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Check } from 'lucide-react'
import { startCheckout } from '@/app/actions/payments'
import type { CheckoutPurpose } from '@/lib/payments'
import type { CheckoutActionResult } from '@/app/actions/payments'
import { cn } from '@/lib/utils'
import { uiCopy } from '@/lib/content/ui'
import { formatLocalPrice, hasLocalRate } from '@/lib/payments/pricing'
import { FUNNEL_EVENTS, trackEvent } from '@/lib/funnel'

// 定价页文案：这是离付款最近的一屏，重点市场用户在此看到英文会直接放弃。
// 补齐 id / ms / ar / sw，与 uiCopy 的术语保持一致。
const FEATURES: Record<string, string[]> = {
  en: [
    'All six daily horoscope dimensions, for all 12 signs',
    'Personal AI tarot card & lucky sign every day',
    'All 12 in-depth AI reports unlocked',
    'Generate readings for any birth date — yourself or someone else',
    'Cancel anytime in one tap',
  ],
  zh: [
    '每日全部六个运势维度，12 星座自由切换',
    '每日专属 AI 塔罗牌与幸运指引',
    '12 份深度 AI 报告全部解锁',
    '支持输入任意出生日期，为自己或他人生成',
    '一键随时取消',
  ],
  id: [
    'Keenam dimensi horoskop harian, untuk 12 zodiak',
    'Kartu tarot AI pribadi & zodiak keberuntungan setiap hari',
    'Semua 12 laporan AI mendalam terbuka',
    'Buat bacaan untuk tanggal lahir siapa pun — diri sendiri atau orang lain',
    'Batalkan kapan saja dengan satu ketukan',
  ],
  ms: [
    'Semua enam dimensi horoskop harian, untuk 12 zodiak',
    'Kad tarot AI peribadi & zodiak bertuah setiap hari',
    'Semua 12 laporan AI mendalam dibuka',
    'Jana bacaan untuk sebarang tarikh lahir — diri sendiri atau orang lain',
    'Batal bila-bila masa dengan satu ketikan',
  ],
  ar: [
    'الأبعاد الستة اليومية للأبراج، لجميع الأبراج الاثني عشر',
    'بطاقة تاروت بالذكاء الاصطناعي وبرج الحظ كل يوم',
    'جميع التقارير الاثني عشر المعمّقة متاحة',
    'أنشئ قراءات لأي تاريخ ميلاد — لك أو لشخص آخر',
    'إلغاء في أي وقت بخطوة واحدة',
  ],
  sw: [
    'Vipimo vyote sita vya nyota vya kila siku, kwa zodiaki zote 12',
    'Kadi ya tarot ya AI binafsi na zodiaki ya bahati kila siku',
    'Ripoti zote 12 za kina za AI zimefunguliwa',
    'Tengeneza usomaji kwa tarehe yoyote ya kuzaliwa — kwako au kwa mtu mwingine',
    'Ghairi wakati wowote kwa kugusa mara moja',
  ],
}

const PLAN_LABELS: Record<string, Record<string, string>> = {
  zh: { trial_7d: '7 天试用', pro_monthly: '月度', pro_yearly: '年度' },
  id: { trial_7d: 'Uji coba 7 hari', pro_monthly: 'Bulanan', pro_yearly: 'Tahunan' },
  ms: { trial_7d: 'Percubaan 7 hari', pro_monthly: 'Bulanan', pro_yearly: 'Tahunan' },
  ar: { trial_7d: 'تجربة 7 أيام', pro_monthly: 'شهري', pro_yearly: 'سنوي' },
  sw: { trial_7d: 'Majaribio ya siku 7', pro_monthly: 'Kila mwezi', pro_yearly: 'Kila mwaka' },
}

const BADGES: Record<string, Record<string, string>> = {
  zh: { 'Start here': '从这里开始', 'Best value': '最划算' },
  id: { 'Start here': 'Mulai di sini', 'Best value': 'Paling hemat' },
  ms: { 'Start here': 'Mula di sini', 'Best value': 'Paling berbaloi' },
  ar: { 'Start here': 'ابدأ من هنا', 'Best value': 'الأفضل قيمة' },
  sw: { 'Start here': 'Anza hapa', 'Best value': 'Thamani bora' },
}

// 套餐专属 CTA：让用户点之前就知道「点了会发生什么」，而不是三个一模一样的「选择方案」
const PLAN_CTA: Record<string, Record<string, string>> = {
  trial_7d: {
    en: 'Start my $1 trial', zh: '开始 $1 试用',
    id: 'Mulai uji coba $1 saya', ms: 'Mulakan percubaan $1 saya',
    ar: 'ابدأ تجربتي بدولار واحد', sw: 'Anza majaribio yangu ya $1',
  },
  pro_monthly: {
    en: 'Go monthly', zh: '选择月度',
    id: 'Pilih bulanan', ms: 'Pilih bulanan',
    ar: 'اختر الاشتراك الشهري', sw: 'Chagua kila mwezi',
  },
  pro_yearly: {
    en: 'Go yearly · save 33%', zh: '选择年度 · 省 33%',
    id: 'Pilih tahunan · hemat 33%', ms: 'Pilih tahunan · jimat 33%',
    ar: 'اختر السنوي · وفّر 33%', sw: 'Chagua kila mwaka · okoa 33%',
  },
}

const TRUST_ROW: Record<string, string> = {
  en: 'Secure checkout by Airwallex · 7-day refund · cancel in one tap',
  zh: 'Airwallex 安全收银 · 7 天退款 · 一键取消',
  id: 'Pembayaran aman oleh Airwallex · garansi uang kembali 7 hari · batal satu ketukan',
  ms: 'Pembayaran selamat oleh Airwallex · pulangan wang 7 hari · batal satu ketikan',
  ar: 'دفع آمن عبر Airwallex · استرداد خلال 7 أيام · إلغاء بخطوة واحدة',
  sw: 'Malipo salama kupitia Airwallex · marejesho ya siku 7 · ghairi kwa kugusa mara moja',
}

export function PlanCards({
  plans,
  currency,
  locale,
  compact = false,
}: {
  plans: Array<{
    code: string
    months: string
    price: string
    unit: string
    badge?: string
    perMonth?: string
    usdPrice?: string
    localApprox?: string
  }>
  currency: string
  locale: string
  compact?: boolean
}) {
  const router = useRouter()
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState('')
  const u = uiCopy(locale)
  const prefix = locale && locale !== 'en' ? `/${locale}` : ''
  const features = FEATURES[locale] || FEATURES.en
  const badgeDict = BADGES[locale]
  const planLabelDict = PLAN_LABELS[locale]

  useEffect(() => {
    trackEvent(FUNNEL_EVENTS.PRICING_VIEW, { compact })
  }, [compact])

  async function subscribe(code: string) {
    setBusy(code)
    setError('')
    trackEvent(FUNNEL_EVENTS.CHECKOUT_START, { purpose: 'plan', product: code })
    const res: CheckoutActionResult = await startCheckout({
      purpose: 'plan' as CheckoutPurpose,
      productCode: code,
      currency,
      locale,
    })
    if (res.ok && res.redirectUrl) {
      router.push(res.redirectUrl)
    } else if (res.errorCode === 'need_login') {
      router.push(`${prefix}/login?next=/pricing`)
    } else {
      setError(res.error || 'Something went wrong')
      setBusy(null)
    }
  }

  return (
    <div>
      <div className={cn('grid gap-4', compact ? 'md:grid-cols-3' : 'md:grid-cols-3')}>
        {plans.map((plan) => {
          const featured = plan.code === 'pro_yearly'
          return (
            <div
              key={plan.code}
              className={cn(
                'card-soft flex flex-col p-6',
                featured && 'border-2 border-brand-500'
              )}
            >
              {plan.badge && (
                <span className={cn(
                  'mb-3 inline-block w-fit rounded-full px-3 py-1 text-xs',
                  featured
                    ? 'bg-gradient-to-r from-brand-500 to-accent-500 text-white'
                    : 'bg-brand-50 text-brand-700'
                )}>
                  {badgeDict?.[plan.badge] || plan.badge}
                </span>
              )}
              <h3 className="font-display text-xl text-ink">
                {planLabelDict?.[plan.code] || plan.months}
              </h3>
              <p className="mt-3">
                <span className="font-mono text-3xl text-ink">{plan.price}</span>
                <span className="ml-1.5 text-[11px] text-muted">USD</span>
              </p>
              {plan.localApprox && (
                <p className="mt-1 text-xs text-brand-600">{plan.localApprox}</p>
              )}
              <p className="mt-1 text-xs text-muted">{plan.unit}</p>
              {plan.perMonth && <p className="mt-1 text-xs text-accent-600">{plan.perMonth}</p>}

              <button
                onClick={() => subscribe(plan.code)}
                disabled={busy === plan.code}
                className={cn(
                  'mt-5 w-full rounded-full px-5 py-3 text-sm font-medium transition-transform disabled:opacity-60',
                  featured
                    ? 'btn-gradient'
                    : 'border border-brand-500 text-brand-600 hover:-translate-y-0.5'
                )}
              >
                {busy === plan.code ? u.processing : (PLAN_CTA[plan.code]?.[locale] || PLAN_CTA[plan.code]?.en || u.choosePlan)}
              </button>
              {/* 信任信号紧贴按钮，而不是留在页脚：这是点击前最后一刻的顾虑 */}
              <p className="mt-2 text-center text-[11px] leading-5 text-muted">
                {TRUST_ROW[locale] || TRUST_ROW.en}
              </p>
            </div>
          )
        })}
      </div>

      {!compact && (
        <ul className="mx-auto mt-8 max-w-md space-y-2">
          {features.map((f) => (
            <li key={f} className="flex items-center gap-2 text-sm text-ink/80">
              <Check size={16} className="shrink-0 text-accent-600" /> {f}
            </li>
          ))}
        </ul>
      )}

      {error && <p className="mt-4 text-center text-sm text-accent-600">{error}</p>}
      <p className="mt-6 text-center text-xs leading-relaxed text-muted">
        {u.billedInUsd
          .replace('{local}', hasLocalRate(currency) ? formatLocalPrice(999, currency) : '$9.99')
          .replace('{currency}', currency)}
        {' · '}
        {u.trustLine}
      </p>
    </div>
  )
}
