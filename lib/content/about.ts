// 关于我们内容唯一真相：中英双语，其余语言回退英文。
// 品牌主线：中国香港主体 Hong Kong Outsmart Technology Company Limited ——
// 连接中国与美国领先 AI 大模型技术，为全球用户提供最新 AI 服务。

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
  lead: 'A new AI services company connecting leading AI models in China and the United States for users around the world.',
  storyTitle: 'Who we are',
  story: [
    'Gelstrix is operated by Hong Kong Outsmart Technology Company Limited, a new AI services company based in Hong Kong, China. We connect the most advanced AI model technologies from China and the United States to bring the latest AI services to people everywhere — in their own language, on the devices they already use.',
    'Gelstrix is our first product: an AI astrology companion powered by Astra, our AI astrologer. It brings together the latest AI models and real astronomical calculations to turn zodiac signs, tarot spreads and birth charts into personal, gentle readings for self-reflection — never a prediction of specific events.',
    'Every reading is generated for you in the moment. No two are quite the same, because neither are you. Our goal is to make modern AI useful, approachable and quietly encouraging for a global audience, whatever their background or mother tongue.',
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
  lead: '一家全新的 AI 服务商，链接中国与美国领先的 AI 大模型技术，为全球用户提供最新的 AI 服务。',
  storyTitle: '我们是谁',
  story: [
    'Gelstrix 由 Hong Kong Outsmart Technology Company Limited 运营，这是一家注册于中国香港的全新 AI 服务商。我们链接中国与美国最先进的 AI 大模型技术，把最新的 AI 服务带给全球用户——用他们熟悉的语言，在他们手边的设备上。',
    'Gelstrix 是我们的第一款产品：由 AI 占星师Astra驱动的 AI 星座与塔罗陪伴服务。我们把前沿 AI 大模型与真实天文星盘计算结合起来，将星座、塔罗与出生星盘转化为贴近你、温和的自我反思内容，而不是对具体事件的预测。',
    '每一篇解读都在你提问的当下为你生成。没有两篇完全相同，因为也没有两个人完全相同。我们希望让现代 AI 对世界各地的每个人都好用、易亲近，无论来自哪种文化、使用哪种母语。',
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
