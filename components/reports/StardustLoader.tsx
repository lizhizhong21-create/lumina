// 星尘粒子加载动画（需求：不要转圈圈，要星尘效果）。
// 12 个光点从不同角度缓慢浮动呼吸，配一句阶段文案。
export function StardustLoader({ label }: { label: string }) {
  const dots = Array.from({ length: 12 })
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <div className="relative h-32 w-32">
        {dots.map((_, i) => {
          const angle = (i / dots.length) * Math.PI * 2
          const radius = 30 + (i % 3) * 14
          const left = 64 + Math.cos(angle) * radius
          const top = 64 + Math.sin(angle) * radius
          return (
            <span
              key={i}
              className="absolute h-1.5 w-1.5 rounded-full bg-brand-500 animate-stardust"
              style={{
                left: `${left}px`,
                top: `${top}px`,
                animationDelay: `${(i * 0.15).toFixed(2)}s`,
              }}
            />
          )
        })}
        <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-3xl text-accent-500">
          ✦
        </span>
      </div>
      <p className="mt-2 text-center font-display text-lg text-ink">{label}</p>
      <p className="mt-1 text-center text-xs text-muted">
        Your reading is being woven together, one star at a time.
      </p>
    </div>
  )
}
