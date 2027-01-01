// 用户中心数据：当前订阅状态、权益、历史报告。
import { createClient } from '@/lib/supabase/server'

export interface AccountData {
  loggedIn: boolean
  email: string | null
  isPro: boolean
  expiresAt: string | null
  planCode: string | null
  status: string | null
  cancelAtPeriodEnd: boolean
  periodEnd: string | null
  reports: Array<{ id: string; slug: string; status: string; createdAt: string; deliverAt: string | null; subject: string | null }>
  demoMode: boolean
}

function supabaseReady(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_URL !== 'https://placeholder.supabase.co' &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY !== 'placeholder-anon-key'
  )
}

const EMPTY: AccountData = {
  loggedIn: false, email: null, isPro: false, expiresAt: null,
  planCode: null, status: null, cancelAtPeriodEnd: false, periodEnd: null,
  reports: [], demoMode: true,
}

export async function getAccountData(): Promise<AccountData> {
  if (!supabaseReady()) return { ...EMPTY, demoMode: true }
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { ...EMPTY, demoMode: false }

    const [profileRes, subRes, entRes, reportsRes] = await Promise.all([
      supabase.from('profiles').select('email').eq('id', user.id).maybeSingle(),
      supabase.from('subscriptions').select('plan_code, status, current_period_end, cancel_at_period_end')
        .eq('user_id', user.id).in('status', ['trialing', 'active', 'past_due', 'cancel_at_period_end'])
        .order('created_at', { ascending: false }).limit(1).maybeSingle(),
      supabase.from('entitlements').select('expires_at')
        .eq('user_id', user.id).eq('kind', 'pro')
        .or('expires_at.is.null,expires_at.gt.now()')
        .order('expires_at', { ascending: false }).limit(1).maybeSingle(),
      supabase.from('reports').select('id, catalog_slug, status, created_at, deliver_at, input_json')
        .eq('user_id', user.id).order('created_at', { ascending: false }).limit(20),
    ])

    const sub = subRes.data
    return {
      loggedIn: true,
      email: profileRes.data?.email || user.email || null,
      isPro: Boolean(entRes.data),
      expiresAt: entRes.data?.expires_at || sub?.current_period_end || null,
      planCode: sub?.plan_code || null,
      status: sub?.status || null,
      cancelAtPeriodEnd: sub?.cancel_at_period_end || false,
      periodEnd: sub?.current_period_end || null,
      reports: (reportsRes.data || []).map((r) => {
        const input = (r.input_json || {}) as {
          profile?: { birthDate?: string }
          extra?: { subjectLabel?: string }
        }
        const label = input.extra?.subjectLabel
        const date = input.profile?.birthDate
        return {
          id: r.id,
          slug: r.catalog_slug,
          status: r.status,
          createdAt: r.created_at,
          deliverAt: r.deliver_at,
          subject: label || date || null,
        }
      }),
      demoMode: false,
    }
  } catch {
    return { ...EMPTY, demoMode: false }
  }
}
