// 演示收银台：未配置 Airwallex 时，模拟"确认支付"并开通权益，用于全流程验收。
// 接入真实账号后，startCheckout 会改为跳转 Airwallex 托管页，这个页面自然不再使用。
import Link from 'next/link'
import { DemoCheckoutButton } from './DemoCheckoutButton'

export default function DemoCheckoutPage({
  searchParams,
}: {
  searchParams: { session?: string; purpose?: string; product?: string; amount?: string; currency?: string }
}) {
  const amount = Number(searchParams.amount || 0) / 100
  const purpose = searchParams.purpose === 'plan' ? '订阅套餐' : '深度报告'

  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas px-5 pb-20">
      <div className="card-soft w-full max-w-sm p-8 text-center">
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-600">
          ✦
        </span>
        <p className="mt-4 font-mono text-xs uppercase tracking-[0.2em] text-brand-500">
          Demo checkout
        </p>
        <h1 className="mt-2 font-display text-2xl text-ink">模拟收银台</h1>
        <p className="mt-3 text-sm leading-6 text-muted">
          这是演示支付页，不会产生真实扣款。接入 Airwallex 账号后将跳转到其官方托管收银台。
        </p>
        <div className="mt-6 rounded-card bg-brand-50 p-4 text-left">
          <div className="flex justify-between text-sm">
            <span className="text-muted">类型</span>
            <span className="text-ink">{purpose}</span>
          </div>
          <div className="mt-2 flex justify-between text-sm">
            <span className="text-muted">商品</span>
            <span className="font-mono text-ink">{searchParams.product || '—'}</span>
          </div>
          <div className="mt-2 flex justify-between border-t border-brand-100 pt-2">
            <span className="text-muted">金额</span>
            <span className="font-mono text-lg text-ink">
              ${amount.toFixed(2)} {searchParams.currency || 'USD'}
            </span>
          </div>
        </div>
        <DemoCheckoutButton
          session={searchParams.session || ''}
          purpose={searchParams.purpose || ''}
          product={searchParams.product || ''}
        />
        <Link href="/account" className="mt-4 inline-block text-xs text-muted hover:text-brand-600">
          取消并返回
        </Link>
      </div>
    </main>
  )
}
