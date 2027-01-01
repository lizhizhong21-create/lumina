'use client'

// 首页激活核心：免登录、1 步输入出生日期 → 即时算出太阳星座 → 直达「我的」今日运势。
// 对标 hint.app 的 "Begin My Journey"：先给个人价值，再引导建档/注册与付费。
import { useEffect, useMemo, useRef, useState } from 'react'
import { LocaleLink } from '@/components/layout/LocaleLink'
import { getSign, signName, sunSignFromBirth, type SignKey } from '@/lib/astrology/signs'
import { buildPersonalChart } from '@/lib/astrology/personal'
import { cardFor } from '@/lib/personalization/cards'
import { FUNNEL_EVENTS, trackEvent } from '@/lib/funnel'

const TXT: Record<string, Record<string, string>> = {
  en: {
    eyebrow: '✦ START HERE · NO ACCOUNT NEEDED ✦',
    title: 'When were you born?',
    sub: 'Enter your birth date to find your Sun sign and open today’s reading written for you.',
    label: 'Your birth date',
    found: 'Your Sun sign is',
    moonFound: 'and your Moon sign is',
    cardToday: 'Astra drew this card for you today',
    glimpse: 'A first glimpse — free, no account needed',
    read: 'Read my horoscope for today',
    save: 'Save my birth chart for a deeper reading',
    hint: 'Just the date is enough to start. Add time and place later to refine your Moon and calculate your rising sign.',
    change: 'Change date',
    anyDate: 'Reading for someone else? You can enter any birth date in our reports too →',
  },
  zh: {
    eyebrow: '✦ 从这里开始 · 无需注册 ✦',
    title: '你的出生日期是哪一天？',
    sub: '输入生日，立刻找到你的太阳星座，打开专属于你的今日解读。',
    label: '出生日期',
    found: '你的太阳星座是',
    moonFound: '本命月亮落在',
    cardToday: 'Astra 今天为你抽到的牌',
    glimpse: '先送你一眼专属星象 · 免费、无需注册',
    read: '查看我的今日运势',
    save: '保存星盘，解锁更深入的解读',
    hint: '只需日期即可开始；之后补充出生时间和地点，可进一步校准月亮并算出上升星座。',
    change: '修改日期',
    anyDate: '想帮朋友查？我们的深度报告支持输入任意出生日期 →',
  },
  // 重点市场语言：印尼 / 马来 / 阿拉伯 / 斯瓦希里。
  // 此前这些语言的首屏标题与按钮会 fallback 到英文，等于在激活第一步就流失用户。
  // 术语与 lib/content/ui.ts 保持一致：id=zodiak/bagan，ms=zodiak/carta，ar=برج，sw=zodiaki。
  id: {
    eyebrow: '✦ MULAI DARI SINI · TANPA AKUN ✦',
    title: 'Kapan kamu lahir?',
    sub: 'Masukkan tanggal lahir untuk menemukan zodiak Matahari kamu dan membuka bacaan hari ini yang ditulis untukmu.',
    label: 'Tanggal lahir kamu',
    found: 'Zodiak Matahari kamu adalah',
    moonFound: 'dan zodiak Bulan kamu adalah',
    cardToday: 'Astra menarik kartu ini untukmu hari ini',
    glimpse: 'Sekilas pertama — gratis, tanpa akun',
    read: 'Baca ramalan zodiakku hari ini',
    save: 'Simpan bagan kelahiran untuk bacaan lebih dalam',
    hint: 'Cukup tanggal untuk memulai. Tambahkan jam dan tempat nanti untuk menyempurnakan Bulan dan menghitung zodiak naik.',
    change: 'Ubah tanggal',
    anyDate: 'Ingin mengecek teman? Laporan kami mendukung tanggal lahir siapa pun →',
  },
  ms: {
    eyebrow: '✦ MULA DI SINI · TIADA AKAUN ✦',
    title: 'Bilakah anda dilahirkan?',
    sub: 'Masukkan tarikh lahir untuk mencari zodiak Matahari anda dan buka bacaan hari ini yang ditulis untuk anda.',
    label: 'Tarikh lahir anda',
    found: 'Zodiak Matahari anda ialah',
    moonFound: 'dan zodiak Bulan anda ialah',
    cardToday: 'Astra memilih kad ini untuk anda hari ini',
    glimpse: 'Pandangan pertama — percuma, tiada akaun',
    read: 'Baca horoskop saya hari ini',
    save: 'Simpan carta kelahiran untuk bacaan lebih mendalam',
    hint: 'Tarikh sahaja sudah mencukupi. Tambah masa dan tempat kemudian untuk memperhalusi Bulan dan mengira zodiak naik.',
    change: 'Tukar tarikh',
    anyDate: 'Mahu semak untuk rakan? Laporan kami menyokong sebarang tarikh lahir →',
  },
  ar: {
    eyebrow: '✦ ابدأ من هنا · بدون حساب ✦',
    title: 'متى وُلدت؟',
    sub: 'أدخل تاريخ ميلادك لتكتشف برجك الشمسي وتفتح قراءة اليوم المكتوبة لك.',
    label: 'تاريخ ميلادك',
    found: 'برجك الشمسي هو',
    moonFound: 'وبرجك القمري هو',
    cardToday: 'سحبت آسترا هذه البطاقة لك اليوم',
    glimpse: 'نظرة أولى — مجانًا، بدون حساب',
    read: 'اقرأ حظي اليوم',
    save: 'احفظ خريطة ميلادك لقراءة أعمق',
    hint: 'التاريخ وحده يكفي للبدء. أضف الوقت والمكان لاحقًا لضبط القمر وحساب الطالع.',
    change: 'تغيير التاريخ',
    anyDate: 'تريد الاستعلام عن صديق؟ تقاريرنا تقبل أي تاريخ ميلاد →',
  },
  sw: {
    eyebrow: '✦ ANZA HAPA · HAKUNA AKAUNTI ✦',
    title: 'Ulizaliwa lini?',
    sub: 'Weka tarehe yako ya kuzaliwa ili kupata zodiaki yako ya Jua na kufungua usomaji wa leo ulioandikwa kwa ajili yako.',
    label: 'Tarehe yako ya kuzaliwa',
    found: 'Zodiaki yako ya Jua ni',
    moonFound: 'na zodiaki yako ya Mwezi ni',
    cardToday: 'Astra amekuchagulia kadi hii leo',
    glimpse: 'Mwonekano wa kwanza — bure, hakuna akaunti',
    read: 'Soma nyota zangu za leo',
    save: 'Hifadhi chati yako ya kuzaliwa kwa usomaji wa kina',
    hint: 'Tarehe pekee inatosha kuanza. Ongeza muda na mahali baadaye ili kuboresha Mwezi na kukokotoa zodiaki ya kupanda.',
    change: 'Badilisha tarehe',
    anyDate: 'Unataka kuuliza kwa rafiki? Ripoti zetu zinakubali tarehe yoyote ya kuzaliwa →',
  },
}

function signFromDate(value: string): SignKey | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const [, mm, dd] = value.split('-').map(Number)
  if (!Number.isFinite(mm) || !Number.isFinite(dd) || mm < 1 || mm > 12 || dd < 1 || dd > 31) return null
  return sunSignFromBirth(mm, dd)
}

export function FindMySign({ locale = 'en', hasProfile = false }: { locale?: string; hasProfile?: boolean }) {
  const t = (k: string) => (TXT[locale] || TXT.en)[k] || TXT.en[k]
  const [date, setDate] = useState('')
  const [sign, setSign] = useState<SignKey | null>(null)
  const reported = useRef<string>('')

  // 只用出生日期即可由真实星历算出太阳与本命月亮，并确定性抽一张牌：
  // 免登录、零等待先给一份「被看见」的专属回报，再引导建档与深度解读。
  const chart = useMemo(
    () => sign ? buildPersonalChart(
      { birth_date: date, birth_time: null, birth_lat: null, birth_lng: null },
      new Date()
    ) : null,
    [date, sign]
  )
  const card = chart ? cardFor(chart, locale === 'zh') : null

  useEffect(() => {
    trackEvent(FUNNEL_EVENTS.LANDING, { has_profile: hasProfile })
  }, [hasProfile])

  function onChange(value: string) {
    setDate(value)
    const next = signFromDate(value)
    setSign(next)
    if (next && reported.current !== value) {
      reported.current = value
      trackEvent(FUNNEL_EVENTS.BIRTH_DATE_ENTERED, { sign: next, has_profile: hasProfile })
    }
  }

  return (
    <section
      id="find-my-sign"
      className="mx-auto mt-5 max-w-2xl scroll-mt-20 px-5"
      data-testid="find-my-sign"
    >
      <div className="card-soft border-brand-200 bg-white/90 p-7 text-center shadow-soft">
        <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-brand-600">{t('eyebrow')}</p>
        <h2 className="mt-3 font-display text-2xl font-semibold text-ink sm:text-3xl">{t('title')}</h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-muted">{t('sub')}</p>

        <div className="mx-auto mt-6 max-w-xs">
          <label htmlFor="find-sign-date" className="mb-2 block text-left text-xs font-medium text-ink">
            {t('label')}
          </label>
          <input
            id="find-sign-date"
            type="date"
            value={date}
            max={new Date().toISOString().slice(0, 10)}
            onChange={(e) => onChange(e.target.value)}
            className="w-full rounded-xl border border-brand-200 bg-canvas px-4 py-3 text-center font-mono text-base text-ink outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
          />
        </div>

        {sign ? (
          <div className="mt-6 rounded-card border border-brand-100 bg-brand-50/70 p-5">
            <p className="text-xs text-brand-700">{t('found')}</p>
            <p className="mt-1 flex items-center justify-center gap-2 font-display text-2xl font-semibold text-ink">
              <span className="text-3xl text-brand-500">{getSign(sign).symbol}</span>
              {signName(sign, locale)}
            </p>
            {chart?.moon && card && (
              <div className="mt-4 rounded-xl border border-brand-100 bg-white/80 p-4 text-left">
                <p className="text-[11px] uppercase tracking-widest text-brand-600">{t('glimpse')}</p>
                <p className="mt-2 text-sm text-ink">
                  <span className="font-medium">{t('moonFound')}</span>{' '}
                  {getSign(chart.moon).symbol} {signName(chart.moon, locale)}
                  <span className="text-muted"> · {chart.moonSunAngle}°</span>
                </p>
                <div className="mt-3 border-t border-brand-100 pt-3">
                  <p className="text-[11px] text-muted">{t('cardToday')}</p>
                  <p className="mt-0.5 font-display text-lg font-semibold text-accent-600">{card.name}</p>
                  <p className="mt-1 text-xs leading-6 text-ink/75">{card.meaning}</p>
                </div>
              </div>
            )}
            <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-center">
              <LocaleLink
                href={`/horoscope?sign=${sign}`}
                className="btn-gradient inline-flex items-center justify-center"
                onClick={() => trackEvent(FUNNEL_EVENTS.SIGN_RESULT_SHOWN, { sign, source: 'home_widget' })}
              >
                {t('read')} →
              </LocaleLink>
              <LocaleLink
                href={`/onboarding?birthDate=${date}`}
                className="inline-flex items-center justify-center rounded-full border border-brand-300 bg-white px-6 py-3 text-sm font-medium text-brand-700 transition-colors hover:border-brand-500"
              >
                {t('save')}
              </LocaleLink>
            </div>
            <button
              type="button"
              onClick={() => onChange('')}
              className="mt-2 inline-flex min-h-11 items-center px-2 text-xs text-muted underline hover:text-brand-600"
            >
              {t('change')}
            </button>
          </div>
        ) : (
          <p className="mt-4 text-xs leading-6 text-muted">{t('hint')}</p>
        )}

        <p className="mt-2 text-[11px] text-muted">
          <LocaleLink href="/reports" className="inline-flex min-h-11 items-center justify-center text-brand-600 hover:underline" prefetch={false}>
            {t('anyDate')}
          </LocaleLink>
        </p>
      </div>
    </section>
  )
}
