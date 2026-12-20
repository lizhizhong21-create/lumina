// 深度报告的确定性占位内容。无 API key / 生成失败时使用。
// 按报告类型的段落结构生成，保证详情页"分段卡片"完整可看。
import { getReportPromptSpec, type SectionSpec } from './report-prompts'
import { getReport } from '../reports/catalog'
import type { GeneratedReport } from './generate-report'
import type { ReportGenerationInput } from './types'

const DISCLAIMERS: Record<string, string> = {
  en: 'For reflection and entertainment only. This is not a prediction or professional advice.',
  zh: '仅供娱乐与自我探索参考，不构成预测或专业建议。',
  id: 'Untuk refleksi dan hiburan saja, bukan ramalan atau nasihat profesional.',
  ar: 'للتفكير والترفيه فقط، وليس تنبؤاً أو نصيحة مهنية.',
  sw: 'Kwa tafakari na burudani tu, si utabiri wala ushauri wa kitaalamu.',
  ms: 'Untuk refleksi dan hiburan sahaja, bukan ramalan atau nasihat profesional.',
}

// 每段正文按 key 给一段温和、具体的示例文字（英文/中文），其他语言回退英文。
const BODY_EN: Record<string, string> = {
  core: 'You may find that the connections which stay with you are built less on spectacle and more on a quiet sense of being understood. Notice the moments when you feel most at ease — they tend to point toward what genuinely matters.',
  qualities: 'There is a recurring pull toward people who are steady, curious and kind in small ways. These qualities may not always be the loudest, but they often become the ones you remember long after.',
  patterns: 'You might notice a gentle pattern: you give generously, then need time to replenish. Recognizing this is not a flaw — it is simply how your energy works, and it can inform how you choose to invest.',
  nurture: 'Lasting closeness often grows from small, repeated gestures. A check-in message, an honest but kind word, or simply making time can matter more than grand declarations.',
  closing: 'Consider this a mirror rather than a map. What resonates, keep; what does not, leave aside. You are free to write your own story.',
  overview: 'Taken together, these two energies tend to meet in an interesting middle ground — neither identical nor opposed, but curious about one another.',
  strengths: 'There is an ease that appears when you both lean into honesty and humour. Shared values around care and growth give the connection a steady base.',
  growth: 'Differences are not obstacles by default. With patience, the very places you diverge can become where you learn the most about each other.',
  communication: 'Try leading with curiosity rather than conclusion. A simple "help me understand" can soften even a difficult conversation.',
  'growing-together': 'Growth is rarely a straight line. What matters is a shared willingness to return, repair and keep showing up.',
  spread: 'The cards drawn here invite reflection rather than a verdict. Each one holds up a mirror to a different facet of the situation.',
  lesson: 'One lesson that may surface is the value of knowing what you need before deciding what to do next.',
  release: 'You may be allowed to set down what no longer serves you. Letting go is not the same as forgetting.',
  carry: 'What remains are the strengths you discovered — clarity, resilience, a deeper sense of what you want.',
  acknowledge: 'Heartbreak asks for patience. Whatever you feel is valid, and there is no correct timeline for moving through it.',
  cards: 'The cards offer a gentler perspective: healing often begins with small, kind acts toward yourself.',
  restore: 'Rest, routine and the company of someone safe can help you find your footing again. Start small.',
  forward: 'In time, the sharp edges soften. You do not have to rush the process to be moving forward.',
  sun: 'Your sun sign points to the core of how you seek to express yourself — your vitality, your will, the parts of you that feel most alive.',
  moon: 'Your moon sign speaks to your inner world: what comforts you, what you need to feel safe, how you process emotion.',
  rising: 'Your rising sign colours how you first meet the world and how others may initially perceive you.',
  together: 'Read together, these three layers describe a person who is both consistent and complex — a whole, not a single label.',
  grow: 'Growth may come from giving each layer its due: honouring your needs, expressing your gifts, and staying open to change.',
  intro: 'Place and energy are linked in subtle ways. Think of this less as a rule and more as a lens for reflection.',
  regions: 'Some places may feel naturally energizing, drawing out your curiosity and sociability. Notice what resonates.',
  quiet: 'Other settings may invite quiet and inwardness — useful for rest, reflection and hearing your own thoughts.',
  reflection: 'Use this as one input among many. The right place is ultimately the one where you feel able to be yourself.',
  path: 'Your life path number is derived from your birth date and is read as a theme you may keep returning to.',
  themes: 'Recurring themes may include growth through change, learning to trust your own voice, and building something steady.',
  gifts: 'Natural gifts associated with this number include empathy, determination and an ability to see things through.',
  practice: 'Try a short evening reflection: note one thing that felt true today and one thing you would like to explore.',
  overview2: 'The year ahead may carry a noticeable theme of gradual reorientation rather than sudden change.',
  major: 'One or two significant planetary movements encourage you to revisit what matters and adjust your pace.',
  areas: 'Areas such as relationships, work and wellbeing may each ask for a little more attention in turn.',
  timing: 'Think of the year in seasons: some months for action, others for rest and integration.',
  walking: 'You do not need to have it all figured out. Small, honest steps are enough.',
  question: 'You have been holding a question close. The cards are invited as a way to look at it from a new angle.',
  cards2: 'The cards suggest a situation that is still developing, where patience and clarity both have a place.',
  answer: 'Rather than a simple yes or no, the reading points toward what would need to be true for a good outcome.',
  next: 'A gentle next step: give yourself a little space, then choose the action that feels calm rather than urgent.',
  past: 'The past card reflects what shaped you — experiences that still inform how you approach things now.',
  present: 'The present card speaks to where you stand: a moment of transition, with more choice than it may appear.',
  future: 'The future card shows a possibility, not a promise. It can still change with the choices you make.',
  thread: 'A thread runs through all three: a gradual movement toward greater clarity and self-trust.',
}

const BODY_ZH: Record<string, string> = {
  core: '你可能会发现，真正留在心里的连接，很少建立在轰轰烈烈上，而更多来自一种"被理解"的安静感觉。留意你最自在的时刻——它们往往指向你真正在乎的东西。',
  qualities: '你会反复被那些温和、稳重、在细节处流露善意的人吸引。这些特质或许并不耀眼，却常常是你很久之后仍会记得的。',
  patterns: '你也许会注意到一个温柔的规律：你乐于付出，之后又需要时间恢复。认识到这一点不是缺点，只是你能量运作的方式。',
  nurture: '长久的亲密往往来自小而重复的举动。一句问候、一句诚实而温和的话，或只是抽出时间，都比宏大的表白更重要。',
  closing: '把这份报告当作一面镜子，而不是地图。有共鸣的留下，没有的放下。你的故事，由你自己书写。',
  overview: '把两种能量放在一起看，它们往往在一个有趣的中间地带相遇——既不相同，也不对立，而是彼此好奇。',
  strengths: '当你们都选择诚实与幽默时，一种轻松感就会出现。在关怀与成长上的共同价值观，让这段关系有了稳固的基础。',
  growth: '差异本身并不是障碍。有耐心的话，你们分歧的地方，反而可能成为彼此学习最多的地方。',
  communication: '试着用好奇代替结论。一句简单的"帮我理解一下"，就能让困难的对话柔和下来。',
  'growing-together': '成长很少是一条直线。重要的是双方都愿意回头、修复、继续出现。',
  spread: '这里的牌邀请你反思，而不是下判断。每一张都为情况的一个侧面举起一面镜子。',
  lesson: '可能会浮现的一个启示是：在决定下一步之前，先知道自己需要什么。',
  release: '你可以放下不再服务你的东西。放下，并不等于忘记。',
  carry: '留下的是你发现的那些力量——清明、韧性，以及对自己想要什么更深的认识。',
  acknowledge: '心碎需要耐心。你的任何感受都是合理的，走出来的过程没有标准时间表。',
  cards: '牌面提供了一个更温和的视角：疗愈常常从对自己的一个个小善意开始。',
  restore: '休息、规律，以及和让你安心的人待在一起，能帮你重新站稳。从小处开始就好。',
  forward: '随着时间，尖锐的边缘会慢慢变柔。你不必急着赶路，也算是在前进。',
  sun: '你的太阳星座指向你表达自我的核心——你的活力、意志，以及让你最有生命力的部分。',
  moon: '你的月亮星座诉说的是你的内在世界：什么让你安心，你需要怎样的安全感，如何消化情绪。',
  rising: '你的上升星座影响你初次面对世界的方式，也影响别人最初如何看待你。',
  together: '把三者放在一起，描述的是一个既一致又复杂的人——一个整体，而不是单一标签。',
  grow: '成长也许来自给每一层应有的位置：照顾你的需要、表达你的天赋、保持对变化的开放。',
  intro: '地方与能量之间有微妙的联系。与其当成规则，不如把它当作反思的一个视角。',
  regions: '有些地方可能自然地为你注入能量，唤起你的好奇与社交欲望。留意什么能引起你的共鸣。',
  quiet: '另一些环境则可能带来安静与内省，适合休息、反思和听见自己的想法。',
  reflection: '把它当作众多参考中的一个。适合你的地方，归根结底是那个你能自在做自己的地方。',
  path: '你的生命灵数由出生日期推得，可看作你反复回到的一个生命主题。',
  themes: '反复出现的主题可能包括：在变化中成长、学会相信自己的声音、建立稳固的东西。',
  gifts: '与这个数字相关的天赋包括共情、决心，以及把事情坚持到底的能力。',
  practice: '试试一个简短的晚间反思：记下一件今天让你觉得真实的事，和一件你想继续探索的事。',
  overview2: '接下来的一年，主题可能是渐进的调整，而不是突然的变化。',
  major: '一两颗重要的行星运动，会鼓励你重新审视什么重要，并调整自己的节奏。',
  areas: '关系、工作与身心健康等领域，可能轮流需要你多一点关注。',
  timing: '把这一年想象成四季：有些月份适合行动，有些适合休息与整合。',
  walking: '你不必把所有事都想明白。小而诚实的脚步，就已经足够。',
  question: '你一直把一个问题放在心上。请牌来，是为了从新的角度看它。',
  cards2: '牌面显示，情况仍在发展之中，耐心与清晰都有它们的位置。',
  answer: '与其简单的是或否，这组牌更指向：要让结果向好，需要哪些条件成立。',
  next: '一个温和的下一步：先给自己一点空间，再选择那个让你平静而非急迫的行动。',
  past: '过去的牌反映了塑造你的东西——那些至今仍在影响你处事方式的经历。',
  present: '现在的牌诉说着你所处的位置：一个转变的时刻，选择比你以为的更多。',
  future: '未来的牌展示的是一种可能，而不是承诺。它会随着你的选择而改变。',
  thread: '三张牌之间有一条线：一个逐渐走向清明与自我信任的过程。',
}

function fallbackBody(key: string, zh: boolean): string {
  if (zh) return '这一部分会围绕你的情况展开温和、具体的解读。示例内容在此占位，接入大模型后将呈现为你专属的文字。你可以把它当作一次自我反思的起点。'
  return 'This section would offer a gentle, specific reading shaped around your situation. Sample text appears here as a placeholder; once a model is connected, it becomes writing unique to you. Consider it a starting point for reflection.'
}

export function reportMock(
  slug: string,
  locale: string,
  profile: ReportGenerationInput['profile'],
  extra?: Record<string, string>
): GeneratedReport {
  const zh = locale === 'zh'
  const def = getReport(slug)
  const spec = getReportPromptSpec(slug)
  const dict = zh ? BODY_ZH : BODY_EN

  const sections = spec.sections.map((s: SectionSpec, i: number) => {
    // 部分 key 需要区分同名不同报告（如 overview/cards 出现两次），用 slug+index 选择
    let key = s.key
    let body = dict[key]
    if ((key === 'overview' && slug === 'annual-forecast') || (key === 'cards' && slug === 'yes-no-tarot')) {
      body = dict[`${key}2`]
    }
    if (!body) body = fallbackBody(key, zh)

    let heading = s.en
    if (i === 0) {
      heading = def ? ((zh ? def.title.zh : def.title.en) || def.title.en || s.en) : s.en
    } else if (zh) {
      heading = ZH_HEADINGS[key] || s.en
    }

    return { key, heading, body }
  })

  return {
    sections,
    disclaimer: DISCLAIMERS[locale] || DISCLAIMERS.en,
  }
}

const ZH_HEADINGS: Record<string, string> = {
  core: '内心深处的渴望', qualities: '被吸引的特质', patterns: '值得留意的模式', nurture: '经营亲密关系', closing: '写给自己的话',
  overview: '整体图景', strengths: '天然契合之处', growth: '需要耐心的地方', communication: '沟通建议', 'growing-together': '一起成长',
  spread: '牌阵', lesson: '它教会你的', release: '可以放下的', carry: '可以带走的',
  acknowledge: '承认这份痛', cards: '牌面的启示', restore: '重新站稳', forward: '向前看',
  sun: '你的太阳', moon: '你的月亮', rising: '你的上升', together: '三者合一', grow: '成长的方向',
  intro: '关于地方与能量', regions: '为你注入能量的地方', quiet: '适合安静的地方', reflection: '如何使用',
  path: '生命灵数', themes: '反复出现的主题', gifts: '天赋', practice: '可以试试的练习',
  question: '你的问题', answer: '牌的解读', next: '温和的下一步',
  past: '过去', present: '现在', future: '可能的未来', thread: '贯穿其中的线',
}
