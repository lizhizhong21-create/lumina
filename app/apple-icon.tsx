// iOS / iPadOS 添加到主屏幕时的图标（180×180 PNG），与品牌渐变一致。
import { ImageResponse } from 'next/og'

export const runtime = 'edge'
export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #6A54E0 0%, #C93E89 100%)',
          color: '#FFFFFF',
          fontSize: 100,
          fontWeight: 600,
        }}
      >
        ✦
      </div>
    ),
    size
  )
}
