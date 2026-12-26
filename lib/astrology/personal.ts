// 个人星盘计算（纯本地星历，零大模型调用、毫秒级）。
// 使用已安装的 astronomy-engine（开源 VSOP87/ELP2000 星历）算真实月亮、上升与当日过境，
// 让同一太阳星座的不同用户看到真正不同的内容，而不是随机洗牌。
import * as Astro from 'astronomy-engine'
import { ZODIAC_SIGNS, sunSignFromBirth, type SignKey } from './signs'

const DEG = Math.PI / 180
const OBLIQUITY = 23.4392911 * DEG

export interface BirthProfile {
  birth_date: string | null        // YYYY-MM-DD
  birth_time: string | null        // HH:mm
  birth_place?: string | null
  birth_lat: number | null
  birth_lng: number | null
  birth_tz?: string | null         // IANA 时区，如 Asia/Shanghai
  locale?: string
  country_code?: string | null
}

export interface PersonalChart {
  sun: SignKey
  moon: SignKey | null
  rising: SignKey | null
  elements: { fire: number; earth: number; air: number; water: number }
  todayMoon: SignKey
  todaySun: SignKey
  /** 当日月亮与本命太阳的相位角（0-180） */
  moonSunAngle: number
  aspect: 'conjunction' | 'sextile' | 'square' | 'trine' | 'opposition' | 'other'
  /** 今日最值得关注的维度（按个性化权重排序） */
  focusOrder: Array<'personal_life' | 'career' | 'health' | 'mood' | 'travel' | 'luck'>
  /** 个性化确定性标签，用于组装 prompt 与前端展示 */
  tone: string
  personalized: boolean
}

/** 黄经（0-360）→ 十二星座 */
export function signFromLongitude(lon: number): SignKey {
  const norm = ((lon % 360) + 360) % 360
  return ZODIAC_SIGNS[Math.floor(norm / 30)].key
}

/** 出生时刻转 UTC Date（无出生时间/时区时回退中午 UTC） */
function birthInstant(profile: BirthProfile): Date | null {
  if (!profile.birth_date) return null
  const datePart = profile.birth_date
  const timePart = profile.birth_time || '12:00'
  const local = `${datePart}T${timePart.length === 5 ? timePart + ':00' : timePart}`
  if (profile.birth_tz) {
    try {
      // 用 Intl 反推 UTC 偏移，避免依赖外部时区库
      const probe = new Date(local + 'Z')
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: profile.birth_tz,
        year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
      }).formatToParts(probe)
      const get = (t: string) => Number(parts.find((p) => p.type === t)?.value || 0)
      const asUtc = Date.UTC(get('year'), get('month') - 1, get('day'),
        get('hour') === 24 ? 0 : get('hour'), get('minute'), get('second'))
      const offsetMs = asUtc - probe.getTime()
      return new Date(probe.getTime() - offsetMs)
    } catch {
      // 非法时区则回退 UTC
    }
  }
  return new Date(local + 'Z')
}

/** 上升点黄经：RAMC + 纬度 → ASC 黄经 */
export function risingLongitude(date: Date, lat: number): number {
  const lstHours = Astro.SiderealTime(date)
  const ramc = lstHours * 15 * DEG
  const phi = lat * DEG
  const asc = Math.atan2(
    Math.cos(ramc),
    -Math.sin(ramc) * Math.cos(OBLIQUITY) - Math.tan(phi) * Math.sin(OBLIQUITY)
  )
  return ((asc / DEG) % 360 + 360) % 360
}

function angleDiff(a: number, b: number): number {
  const d = Math.abs(((a - b) % 360 + 360) % 360)
  return d > 180 ? 360 - d : d
}

function classifyAspect(angle: number): PersonalChart['aspect'] {
  if (angle <= 8) return 'conjunction'
  if (Math.abs(angle - 60) <= 6) return 'sextile'
  if (Math.abs(angle - 90) <= 7) return 'square'
  if (Math.abs(angle - 120) <= 8) return 'trine'
  if (Math.abs(angle - 180) <= 8) return 'opposition'
  return 'other'
}

const ELEMENT_OF: Record<SignKey, keyof PersonalChart['elements']> = {
  aries: 'fire', leo: 'fire', sagittarius: 'fire',
  taurus: 'earth', virgo: 'earth', capricorn: 'earth',
  gemini: 'air', libra: 'air', aquarius: 'air',
  cancer: 'water', scorpio: 'water', pisces: 'water',
}

/** 根据相位与元素分布决定今日维度侧重（确定性、可解释、可迭代） */
function focusOrder(chart: Pick<PersonalChart, 'sun' | 'moon' | 'rising' | 'aspect' | 'todayMoon'>): PersonalChart['focusOrder'] {
  const dominant = ELEMENT_OF[chart.moon || chart.sun]
  const base: Array<'personal_life' | 'career' | 'health' | 'mood' | 'travel' | 'luck'> = [
    'personal_life', 'career', 'health', 'mood', 'travel', 'luck',
  ]
  const score: Record<string, number> = {
    personal_life: 1, career: 1, health: 1, mood: 1, travel: 1, luck: 1,
  }
  // 月亮元素决定情绪与关系侧重
  if (dominant === 'water') { score.mood += 3; score.personal_life += 2 }
  if (dominant === 'earth') { score.career += 3; score.health += 2 }
  if (dominant === 'air') { score.travel += 2; score.personal_life += 2; score.career += 1 }
  if (dominant === 'fire') { score.career += 2; score.luck += 3 }
  // 相位决定节奏：紧张相位偏向情绪与休息，和谐相位偏向行动与外出
  if (chart.aspect === 'square' || chart.aspect === 'opposition') {
    score.mood += 3; score.health += 2
  } else if (chart.aspect === 'trine' || chart.aspect === 'sextile') {
    score.career += 2; score.travel += 2; score.luck += 1
  }
  // 当日月亮所在的领域补一点权重
  if (chart.todayMoon === 'cancer' || chart.todayMoon === 'pisces') score.mood += 1
  if (chart.todayMoon === 'capricorn' || chart.todayMoon === 'virgo') score.career += 1
  return [...base].sort((a, b) => score[b] - score[a])
}

/**
 * 由用户出生档案 + 目标日期计算完整个人星盘上下文。
 * 缺少出生信息时 personalized=false，调用方应展示通用底座内容。
 */
export function buildPersonalChart(profile: BirthProfile | null | undefined, date = new Date()): PersonalChart {
  const todaySun = signFromLongitude(Astro.SunPosition(date).elon)
  const todayMoon = signFromLongitude(Astro.EclipticGeoMoon(date).lon)
  const todayMoonLon = Astro.EclipticGeoMoon(date).lon

  const empty: PersonalChart = {
    sun: todaySun,
    moon: null,
    rising: null,
    elements: { fire: 0, earth: 0, air: 0, water: 0 },
    todayMoon,
    todaySun,
    moonSunAngle: 0,
    aspect: 'other',
    focusOrder: ['personal_life', 'career', 'health', 'mood', 'travel', 'luck'],
    tone: 'general',
    personalized: false,
  }
  if (!profile?.birth_date) return empty

  const [, m, d] = profile.birth_date.split('-').map(Number)
  const sun = m && d ? sunSignFromBirth(m, d) : todaySun
  const instant = birthInstant(profile)
  if (!instant) return { ...empty, sun }

  const moonLon = Astro.EclipticGeoMoon(instant).lon
  const moon = signFromLongitude(moonLon)
  const hasCoords = typeof profile.birth_lat === 'number' && typeof profile.birth_lng === 'number'
  const rising = hasCoords ? signFromLongitude(risingLongitude(instant, profile.birth_lat!)) : null

  const elements: PersonalChart['elements'] = { fire: 0, earth: 0, air: 0, water: 0 }
  elements[ELEMENT_OF[sun]] += 1
  elements[ELEMENT_OF[moon]] += 1
  if (rising) elements[ELEMENT_OF[rising]] += 1

  const angle = angleDiff(moonLon, todayMoonLon)
  const aspect = classifyAspect(angle)
  const chart: PersonalChart = {
    sun, moon, rising, elements, todayMoon, todaySun,
    moonSunAngle: Math.round(angle),
    aspect,
    focusOrder: [],
    tone: '',
    personalized: true,
  }
  chart.focusOrder = focusOrder(chart)
  chart.tone = `${aspect}-${ELEMENT_OF[moon]}`
  return chart
}
