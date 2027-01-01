import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: ['class'],
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // 亮色主题 + 温和二次元：保留清爽底色，加入粉紫梦幻色
        canvas: '#FDF9FF',        // 背景：带一点粉紫的米白
        ink: '#2E2145',           // 主文字：柔和深紫
        brand: {
          DEFAULT: '#6A54E0',     // 主色：柔和靛紫（AA 对比度 5.3:1 on white）
          50: '#F4F1FF',
          100: '#EDE7FF',
          200: '#DCD2FF',
          300: '#C3B2FF',
          400: '#9D86FA',
          500: '#6A54E0',
          600: '#5842CC',
          700: '#4E3FB8',
        },
        accent: {
          DEFAULT: '#F26DB7',     // 强调粉：更甜
          100: '#FDE4F3',
          300: '#F9AED8',
          400: '#F583C4',
          500: '#F26DB7',
          600: '#B9327A',      // 文字/按钮用深色粉，白字对比度 5.5:1
        },
        // 二次元星光色
        sparkle: '#FFD86B',
        mint: '#8FE3D0',
        muted: '#6B6380',       // 次要文字提升至 WCAG AA 5.4:1
      },
      fontFamily: {
        display: ['var(--font-display)', 'Georgia', 'serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
      borderRadius: {
        card: '20px',
        'kawaii': '28px',
      },
      boxShadow: {
        soft: '0 10px 40px -12px rgba(124, 107, 245, 0.18)',
        lift: '0 20px 50px -16px rgba(124, 107, 245, 0.28)',
        glow: '0 0 24px -4px rgba(242, 109, 183, 0.45)',
      },
      backgroundImage: {
        'dream': 'linear-gradient(135deg, #F4F1FF 0%, #FDE4F3 55%, #FFF6E0 100%)',
        'candy': 'linear-gradient(135deg, #6A54E0 0%, #C93E89 100%)',
      },
      keyframes: {
        'stardust': {
          '0%': { transform: 'translateY(0) scale(1)', opacity: '0.2' },
          '50%': { transform: 'translateY(-6px) scale(1.15)', opacity: '1' },
          '100%': { transform: 'translateY(0) scale(1)', opacity: '0.2' },
        },
        'twinkle': {
          '0%, 100%': { opacity: '0.3', transform: 'scale(0.85)' },
          '50%': { opacity: '1', transform: 'scale(1.1)' },
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
      },
      animation: {
        'stardust': 'stardust 1.8s ease-in-out infinite',
        'twinkle': 'twinkle 2.4s ease-in-out infinite',
        'float': 'float 4s ease-in-out infinite',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
}

export default config
