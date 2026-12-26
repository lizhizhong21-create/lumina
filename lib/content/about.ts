// 关于我们内容唯一真相：中英双语，其余语言回退英文。
// 品牌故事主线：来自中国香港的 AI 服务公司 + 东方神秘智慧 + AI 模型。

export type AboutValue = { title: string; body: string }

export type AboutCopy = {
  eyebrow: string
  title: string
  lead: string
  storyTitle: string
  story: string[]
  beliefTitle: string
  values: AboutValue[]
  promiseTitle: string
  promise: string
  contactTitle: string
  contact: string
}

const EN: AboutCopy = {
  eyebrow: 'Our story',
  title: 'About Gelstrix',
  lead: 'Eastern mystic wisdom, gently reinterpreted through artificial intelligence.',
  storyTitle: 'Who we are',
  story: [
    'We are an AI services company based in Hong Kong, China. Gelstrix began with a simple question: what if the ancient symbolic traditions of the East could meet modern AI—not to predict the future, but to help people understand themselves a little better?',
    'So we built a companion that draws inspiration from Eastern mysticism and reads it through AI models. Signs, tarot, and birth charts become a language for reflection—woven into readings that feel personal, considered, and quietly encouraging.',
    'Every reading is generated for you in the moment. No two are quite the same, because neither are you. The result is a space to pause, to wonder, and to see your-day from a softer angle.',
  ],
  beliefTitle: 'What we believe',
  values: [
    {
      title: 'Wisdom, not certainty',
      body: 'Eastern traditions have offered people meaning for centuries. We treat them as a source of reflection, never as a set of fixed answers.',
    },
    {
      title: 'Technology with warmth',
      body: 'AI is our brush, not the painting. We use models to shape language that listens, comforts, and invites you to think.',
    },
    {
      title: 'Made for everyone',
      body: 'Astrology is a shared human curiosity. We build for people everywhere, in dozens of languages, on the devices they already carry.',
    },
  ],
  promiseTitle: 'A gentle promise',
  promise:
    'Gelstrix is for entertainment and self-reflection only. It is a companion, never a prediction, and never a substitute for professional advice. We keep your birth details private and use them only to make your readings feel like your own.',
  contactTitle: 'Say hello',
  contact:
    'Questions, ideas, or just want to share a reading that resonated? Reach out through our support channel—we read every message.',
}

const ZH: AboutCopy = {
  eyebrow: '我们的故事',
  title: '关于 Gelstrix',
  lead: '把东方的神秘智慧，用人工智能重新温柔地讲述。',
  storyTitle: '我们是谁',
  story: [
    '我们是一家来自中国香港的 AI 服务公司。Gelstrix 的起点，是一个很简单的念头：如果东方的古老象征传统能与现代 AI 相遇——不是为了预测未来，而是帮人们更好地读懂自己，会怎样？',
    '于是我们做了一个伙伴：它从东方神秘学中汲取灵感，再借由 AI 模型重新解读。星座、塔罗、星盘，都成了一种自我反思的语言，被编织成贴近你、经过斟酌、又带着温柔鼓励的解读。',
    '每一篇内容都在你提问的当下为你生成。没有两篇完全相同，因为也没有两个人完全相同。它是一个让你停下来、想一想、用更柔和的角度看待自己生活的地方。',
  ],
  beliefTitle: '我们相信',
  values: [
    {
      title: '是智慧，不是定论',
      body: '东方传统几千年来一直给人以启发。我们把它当作反思的源泉，而不是一套写死的答案。',
    },
    {
      title: '有温度的技术',
      body: 'AI 是我们的画笔，不是画作本身。我们用模型打磨出会倾听、会安慰、也引人思考的文字。',
    },
    {
      title: '为每一个人而做',
      body: '对星空的好奇属于所有人。我们为世界各地的人们打造产品，支持数十种语言，就在你随手可得的设备上。',
    },
  ],
  promiseTitle: '一份温柔的承诺',
  promise:
    'Gelstrix 仅供娱乐与自我反思。它是陪伴，不是预言，也不能替代专业建议。我们严格保护你的出生信息，只用它来让你的解读更贴近你。',
  contactTitle: '打个招呼',
  contact:
    '有疑问、有想法，或只是想分享一篇让你有感触的解读？欢迎通过站内客服渠道联系我们——每一条消息我们都会认真读。',
}

export function aboutCopy(locale: string): AboutCopy {
  return locale === 'zh' ? ZH : EN
}
