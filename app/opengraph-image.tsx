// 用代码生成 Open Graph 分享图（1200×630），零成本、品牌色精确。
// Next.js App Router 会自动把它作为 og:image，并生成对应 metadata。
import { ImageResponse } from 'next/og'

export const runtime = 'edge'
export const alt = 'Gelstrix — Your stars, gently explained'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#FAFAF9',
          fontFamily: 'Georgia, serif',
        }}
      >
        {/* 装饰星点 */}
        <div style={{ position: 'absolute', top: 90, left: 160, fontSize: 40, color: '#EC4899' }}>✦</div>
        <div style={{ position: 'absolute', top: 140, right: 190, fontSize: 26, color: '#6366F1' }}>✧</div>
        <div style={{ position: 'absolute', bottom: 120, left: 220, fontSize: 24, color: '#6366F1' }}>✧</div>
        <div style={{ position: 'absolute', bottom: 150, right: 170, fontSize: 36, color: '#EC4899' }}>✦</div>

        {/* 品牌图形 */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 110,
            height: 110,
            borderRadius: 999,
            background: 'linear-gradient(135deg, #6366F1 0%, #EC4899 100%)',
            color: '#fff',
            fontSize: 60,
            marginBottom: 36,
          }}
        >
          ✦
        </div>

        <div style={{ fontSize: 26, letterSpacing: 8, color: '#6366F1', marginBottom: 20 }}>
          LUMINA
        </div>
        <div style={{ fontSize: 62, fontWeight: 600, color: '#1E1B4B', textAlign: 'center', lineHeight: 1.15 }}>
          Your stars, gently explained.
        </div>
        <div style={{ fontSize: 26, color: '#6B7280', marginTop: 28, textAlign: 'center' }}>
          Daily horoscopes · AI tarot · Cosmic insight
        </div>
      </div>
    ),
    size
  )
}
