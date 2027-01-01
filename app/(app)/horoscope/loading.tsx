// 运势页 RSC 需读取当日星象与档案（2–5 秒），先给骨架屏避免白屏等待。
export default function HoroscopeLoading() {
  return (
    <main className="mx-auto max-w-3xl px-5 pb-28 pt-10" aria-busy="true" aria-label="Loading your reading">
      <div className="animate-pulse space-y-6">
        <div className="mx-auto h-4 w-40 rounded-full bg-brand-100" />
        <div className="mx-auto h-10 w-64 rounded-xl bg-brand-100" />
        <div className="flex gap-2 overflow-hidden py-2">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-20 w-20 shrink-0 rounded-2xl bg-brand-100/80" />
          ))}
        </div>
        <div className="card-soft space-y-4 p-7">
          <div className="h-6 w-2/3 rounded bg-brand-100" />
          <div className="h-4 w-full rounded bg-brand-50" />
          <div className="h-4 w-5/6 rounded bg-brand-50" />
          <div className="h-4 w-3/4 rounded bg-brand-50" />
        </div>
        <div className="card-soft h-28 rounded-card bg-brand-50/60" />
      </div>
    </main>
  )
}
