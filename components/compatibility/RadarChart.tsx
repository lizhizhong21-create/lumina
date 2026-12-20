'use client'

import {
  RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, Tooltip,
} from 'recharts'
import { SCORE_KEYS, SCORE_LABELS, type CompatibilityScores } from '@/lib/compatibility/scores'

export function CompatibilityRadar({
  scores,
  locale,
}: {
  scores: CompatibilityScores
  locale: string
}) {
  const labels = SCORE_LABELS[locale] || SCORE_LABELS.en
  const data = SCORE_KEYS.map((key) => ({
    dimension: labels[key],
    score: scores[key],
  }))

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={data} outerRadius="72%">
          <PolarGrid stroke="#E0E7FF" />
          <PolarAngleAxis
            dataKey="dimension"
            tick={{ fill: '#6B7280', fontSize: 12 }}
          />
          <Tooltip
            contentStyle={{ borderRadius: 12, border: '1px solid #E0E7FF', fontSize: 12 }}
            formatter={(value) => [`${value}/100`, '']}
          />
          <Radar
            name="Compatibility"
            dataKey="score"
            stroke="#6366F1"
            fill="#EC4899"
            fillOpacity={0.25}
            strokeWidth={2}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  )
}
