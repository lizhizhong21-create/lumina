'use client'

// 根布局本身出错时的兜底页：不能依赖 globals.css / RootLayout，必须自带完整 html/body。
export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#FDF9FF', color: '#2E2145', fontFamily: 'system-ui, sans-serif', padding: 24 }}>
        <div style={{ maxWidth: 420, textAlign: 'center', background: '#fff', borderRadius: 20, padding: 36, boxShadow: '0 10px 40px -12px rgba(106, 84, 224, 0.18)' }} role="alert">
          <p style={{ fontSize: 12, letterSpacing: '0.25em', color: '#5842CC', margin: 0 }}>✦ GELSTRIX</p>
          <h1 style={{ fontSize: 28, margin: '16px 0 8px' }}>A brief pause in the stars</h1>
          <p style={{ fontSize: 14, lineHeight: 1.7, color: '#6B6380', margin: 0 }}>
            Something unexpected happened. Your account and data are safe — please try again.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{ marginTop: 24, border: 0, borderRadius: 999, padding: '12px 28px', minHeight: 44, background: 'linear-gradient(135deg, #6A54E0, #C93E89)', color: '#fff', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  )
}
