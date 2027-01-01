// 用代码生成 Open Graph 分享图（1200×630），零成本、品牌色精确。
// Next.js App Router 会自动把它作为 og:image，并生成对应 metadata。
import { ImageResponse } from 'next/og'

export const runtime = 'edge'
export const alt = 'Gelstrix — Your AI Astrologer, Gently Explained'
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
          backgroundColor: '#FDF9FF',
          fontFamily: 'Georgia, serif',
        }}
      >
        {/* 装饰星点 */}
        <div style={{ position: 'absolute', top: 90, left: 160, fontSize: 40, color: '#F26DB7' }}>✦</div>
        <div style={{ position: 'absolute', top: 140, right: 190, fontSize: 26, color: '#6A54E0' }}>✧</div>
        <div style={{ position: 'absolute', bottom: 120, left: 220, fontSize: 24, color: '#6A54E0' }}>✧</div>
        <div style={{ position: 'absolute', bottom: 150, right: 170, fontSize: 36, color: '#F26DB7' }}>✦</div>

        {/* 品牌图形 */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 110,
            height: 110,
            borderRadius: 999,
            background: 'linear-gradient(135deg, #6A54E0 0%, #C93E89 100%)',
            color: '#fff',
            fontSize: 60,
            marginBottom: 36,
          }}
        >
          ✦
        </div>

        <div style={{ fontSize: 26, letterSpacing: 8, color: '#6A54E0', marginBottom: 20 }}>
          GELSTRIX
        </div>
        <div style={{ fontSize: 62, fontWeight: 600, color: '#2E2145', textAlign: 'center', lineHeight: 1.15 }}>
          Your stars, read by AI.
        </div>
        <div style={{ fontSize: 26, color: '#6B6380', marginTop: 28, textAlign: 'center' }}>
          Meet Astra, your AI astrologer · AI horoscope · AI tarot
        </div>
      </div>
    ),
    size
  )
}
