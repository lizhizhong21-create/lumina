// AI 占星大师「星衍 / Astra」二次元头像：纯 SVG，无外部图片依赖。
// 星发少女 + 额间朱砂星记 + 手捧星盘 + 环绕星光。配色取 MASTER_VISUAL。
// aria-hidden：这是装饰性角色形象，角色信息由旁边的文字承载。

export default function MasterAvatar({ size = 132 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 160 160"
      role="img"
      aria-label="Astra, the AI astrologer"
      className="animate-float"
    >
      <defs>
        <linearGradient id="hairGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#C4B5FD" />
          <stop offset="100%" stopColor="#8B7CF6" />
        </linearGradient>
        <linearGradient id="robeGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#818CF8" />
          <stop offset="100%" stopColor="#4F46E5" />
        </linearGradient>
        <radialGradient id="haloGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#FDE68A" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* 身后光晕 */}
      <circle cx="80" cy="80" r="66" fill="url(#haloGrad)" opacity="0.5" />

      {/* 环绕星光 */}
      <g className="sparkle" fill="#FBBF24">
        <path d="M24 44 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2 z" />
        <path d="M134 38 l1.6 5 5 1.6 -5 1.6 -1.6 5 -1.6 -5 -5 -1.6 5 -1.6 z" />
        <path d="M140 104 l1.4 4.4 4.4 1.4 -4.4 1.4 -1.4 4.4 -1.4 -4.4 -4.4 -1.4 4.4 -1.4 z" />
      </g>

      {/* 头发后层 */}
      <path d="M40 92 Q34 40 80 34 Q126 40 120 92 L124 132 Q80 146 36 132 Z" fill="url(#hairGrad)" />

      {/* 身体 / 长袍 */}
      <path d="M52 118 Q80 106 108 118 L120 150 Q80 160 40 150 Z" fill="url(#robeGrad)" />
      {/* 衣领 */}
      <path d="M68 116 Q80 130 92 116 L80 108 Z" fill="#EEF2FF" opacity="0.9" />

      {/* 脸 */}
      <ellipse cx="80" cy="82" rx="27" ry="30" fill="#FDE8D7" />
      {/* 刘海 */}
      <path d="M52 74 Q54 44 80 43 Q106 44 108 74 Q96 62 88 70 Q80 60 72 70 Q62 62 52 74 Z" fill="url(#hairGrad)" />
      {/* 两侧发束 */}
      <path d="M52 74 Q46 96 52 118 L60 112 Q56 92 60 76 Z" fill="url(#hairGrad)" />
      <path d="M108 74 Q114 96 108 118 L100 112 Q104 92 100 76 Z" fill="url(#hairGrad)" />

      {/* 眼睛 */}
      <g fill="#312E81">
        <ellipse cx="70" cy="86" rx="3.4" ry="4.6" />
        <ellipse cx="90" cy="86" rx="3.4" ry="4.6" />
      </g>
      <g fill="#FFFFFF">
        <circle cx="71.2" cy="84.4" r="1.2" />
        <circle cx="91.2" cy="84.4" r="1.2" />
      </g>
      {/* 腮红 */}
      <g fill="#F9A8D4" opacity="0.6">
        <ellipse cx="62" cy="94" rx="5" ry="3" />
        <ellipse cx="98" cy="94" rx="5" ry="3" />
      </g>
      {/* 嘴 */}
      <path d="M76 99 Q80 103 84 99" stroke="#DB2777" strokeWidth="1.6" fill="none" strokeLinecap="round" />

      {/* 额间朱砂星记 */}
      <path d="M80 64 l1.6 4.4 4.4 1.6 -4.4 1.6 -1.6 4.4 -1.6 -4.4 -4.4 -1.6 4.4 -1.6 z" fill="#EC4899" />

      {/* 手捧星盘 */}
      <g transform="translate(80 138)">
        <circle r="13" fill="#EEF2FF" stroke="#6366F1" strokeWidth="1.5" />
        <circle r="9" fill="none" stroke="#A5B4FC" strokeWidth="0.8" />
        <path d="M0 -13 L0 -9 M0 9 L0 13 M-13 0 L-9 0 M9 0 L13 0" stroke="#6366F1" strokeWidth="1.2" />
        <circle r="3" fill="#FBBF24" />
      </g>
    </svg>
  )
}
