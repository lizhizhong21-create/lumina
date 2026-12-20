// 报告目录里的 icon 字符串 → lucide 组件。集中映射，页面不写死。
import {
  Heart, Users, Eye, GitFork, HeartHandshake, Sparkles, Sun, Map, Hash,
  CalendarDays, CircleHelp, Hourglass, type LucideIcon,
} from 'lucide-react'

export const REPORT_ICONS: Record<string, LucideIcon> = {
  heart: Heart,
  users: Users,
  eye: Eye,
  'git-fork': GitFork,
  'heart-handshake': HeartHandshake,
  sparkles: Sparkles,
  sun: Sun,
  map: Map,
  hash: Hash,
  'calendar-days': CalendarDays,
  'circle-help': CircleHelp,
  hourglass: Hourglass,
}

export function reportIcon(name: string): LucideIcon {
  return REPORT_ICONS[name] || Sparkles
}
