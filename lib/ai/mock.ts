// 无 API key / 未生成时的确定性占位内容。
// 用途：本地验收界面、Cron 首次尚未生成时的兜底。同一 sign+date 永远得到同一结果。
// 注意：这不是线上正式内容，正式内容由 generate.ts 调用大模型生成。
import type { HoroscopeObject, HoroscopeDimensionKey } from './schema'
import { SIGN_TRAITS, type SignKey } from '../astrology/signs'

function hash(input: string): number {
  let h = 2166136261
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

type Copy = { en: string[]; zh: string[] }

const DIMENSION_COPY: Record<HoroscopeDimensionKey, Copy> = {
  personal_life: {
    en: [
      'Today your attention turns toward {trait}. A conversation with someone close may feel slower and warmer than you expected. You don’t need to solve everything at once — a small gesture of care, a message you’ve been meaning to send, or simply showing up can matter more than a grand plan. Leave room for people to surprise you.',
      'There is a quiet pull toward connection today, and themes of {trait} thread through ordinary moments. You may notice what you usually rush past. It’s a good time to listen without preparing your reply. If something feels unfinished with a friend or family member, one gentle question can open the door.',
      'You may feel more at home in familiar places today. {trait} shapes how you meet the people around you, and an unhurried pace suits you well. Rather than pushing for answers, let conversations breathe. Something small — a shared meal or a short walk — could restore a sense of belonging.',
    ],
    zh: [
      '今天你的注意力会转向{trait}。和亲近的人交谈，节奏或许比预想中更慢、也更温暖。你不必一次解决所有问题——一个小小的善意、一条一直想发没发的消息，或只是陪在身边，往往比宏大的计划更重要。留点空间，让别人也给你惊喜。',
      '今天有一种安静的、想与人靠近的心情，{trait}的主题会穿过日常的各个瞬间。你可能会注意到平时匆匆略过的东西。适合多听少答。如果和某位朋友或家人之间还有没说开的事，一句温和的问候就可能打开话题。',
      '今天你或许更愿意待在熟悉的地方。{trait}会影响你和周围人相处的方式，慢一点的节奏更适合你。与其急着要答案，不如让对话自然流动。一件小事——一顿共享的饭、一段短短的散步——就可能找回归属感。',
    ],
  },
  career: {
    en: [
      'Work today rewards patience over speed. Your natural {trait} helps you notice a detail others overlook. If a decision feels heavy, break it into a smaller first step. A brief note of appreciation to a colleague could open a useful conversation — steady progress counts more than a single big move.',
      'Themes of {trait} may show up in how you plan today. You could find yourself rethinking priorities, and that is time well spent. Before saying yes to a new request, check whether it fits the direction you actually want. A short summary of what you’ve done can help others see your value.',
      'You might prefer clear structure at work today. {trait} can be an advantage when you turn a vague task into a concrete list. If feedback arrives, try reading it as information rather than judgement. One focused hour may be more useful than a full day of scattered effort.',
    ],
    zh: [
      '今天工作里，耐心比速度更值得。你天生的{trait}会帮你注意到别人忽略的细节。如果一个决定让你觉得沉重，就把它拆成更小的一步。给同事一句简短的感谢，可能开启一段有用的对话——稳步推进比一次大动作更算数。',
      '今天{trait}的主题可能体现在你的计划方式上。你也许会重新排列优先级，这段时间花得不冤。在答应新请求之前，先看看它是否真符合你想走的方向。把已完成的事简短整理一下，别人也更容易看到你的价值。',
      '今天工作中你或许更喜欢清晰的结构。把模糊的任务变成具体清单时，{trait}会是优势。如果收到反馈，试着把它当作信息而不是评判。专注的一小时，可能比一整天零散的努力更有用。',
    ],
  },
  health: {
    en: [
      'Your energy today is linked to {trait}. Nothing dramatic is required — regular meals, a little fresh air and an early night do more than you might expect. If your mind feels busy, a slow walk can help you settle. Listen to what your body asks for, gently and without judgement.',
      'Today may ask you to slow down. With {trait} in the mix, rest is not a reward but part of the rhythm. Stretch, drink water, and give your eyes a break from screens. If you only keep one habit today, let it be a moment of quiet breathing.',
      'A sense of balance is available today through {trait}. You might notice that small, repeated choices shape how you feel more than occasional big efforts. Keep it simple: move a little, eat something nourishing, and allow yourself a genuine pause.',
    ],
    zh: [
      '今天的精力状态和{trait}有关。不需要做什么大事——按时吃饭、出门透透气、早点休息，效果可能比你想象的更好。如果脑子转个不停，慢慢走一走能帮你安定下来。温柔地、不带评判地听听身体想说什么。',
      '今天也许在提醒你慢一点。在{trait}的影响下，休息不是奖励，而是节奏的一部分。伸个懒腰、喝点水、让眼睛离开屏幕一会儿。如果今天只保留一个习惯，就留一段安静的深呼吸吧。',
      '今天可以通过{trait}找到一点平衡感。你可能会发现，真正影响状态的是那些重复的小选择，而不是偶尔的大努力。保持简单：动一动、吃点有营养的东西，允许自己真正停一会儿。',
    ],
  },
  mood: {
    en: [
      'Your mood today may be coloured by {trait}. Feelings can arrive in waves rather than in a straight line, and that is okay. Naming what you feel — even privately — can take away some of its weight. A short journal note or a quiet moment may help you understand yourself.',
      'There is room for mixed feelings today. {trait} can make both excitement and sensitivity feel close to the surface. Instead of choosing one, let them coexist for a while. Music, a warm drink, or a familiar routine can be a gentle anchor.',
      'Today asks for a softer inner voice. With {trait} present, you might be hard on yourself over small things. Try speaking to yourself as you would to a friend. A little self-kindness changes the tone of the whole day.',
    ],
    zh: [
      '今天的心情可能受{trait}影响。情绪也许是一阵一阵来的，而不是一条直线，这没关系。把感受说出来——哪怕只是在心里——就能减轻一些分量。写几句日记，或安静待一会儿，都能帮你更懂自己。',
      '今天允许矛盾的情绪同时存在。{trait}会让兴奋和敏感都更容易浮上来。不必急着选一个，让它们共处一会儿也好。一段音乐、一杯热饮、一个熟悉的日常动作，都可以是温和的锚点。',
      '今天需要对自己的声音更柔和一点。在{trait}的影响下，可能会因为小事苛责自己。试着像对朋友那样对自己说话。一点点善意，会改变一整天的基调。',
    ],
  },
  travel: {
    en: [
      'If you are going somewhere today, {trait} may shape how you experience the journey. Leave a little extra time so you can move without rushing. A change of scenery — even a short one — can refresh your perspective. Pay attention to small details along the way; they often become the part you remember.',
      'Travel or simple movement is softly highlighted today. With {trait} in play, you may enjoy a route you haven’t taken before. Keep plans loose enough that a detour feels like a possibility rather than a problem. Bring something that helps you feel settled.',
      'Today favours short, intentional trips. {trait} makes even an ordinary errand an opportunity to notice your surroundings. If you can, step outside at a different hour than usual. The world looks a little different, and so might your mood.',
    ],
    zh: [
      '如果今天要出门，{trait}会影响你体验旅程的方式。多留一点时间，这样你就不必匆忙。换个环境——哪怕很短暂——也能更新你的视角。留意路上的小细节，它们常常成为你后来记得的部分。',
      '今天出行或简单的移动被温柔地强调了。在{trait}的影响下，你可能会喜欢上一条没走过的路。把计划留得宽松一点，绕点路也像是可能性而不是麻烦。带上一件让你安心的小东西。',
      '今天适合短而有意的出门。有了{trait}，就算普通的办事路上也能留意周围。如果可以，换一个平常不用的时间段出去走走。世界看起来会有点不同，你的心情也许也是。',
    ],
  },
  luck: {
    en: [
      'Your luck today is the quiet kind, tied to {trait}. It shows up in small conveniences — a helpful reply, an open door, a moment that works out better than planned. Stay attentive and say yes to the modest opportunities. What arrives gently is still worth noticing.',
      'Fortune today favours preparation meeting chance. With {trait} around, something you practised or noticed earlier may become useful now. Keep your eyes open for a small opening rather than a big sign. A grateful note to someone could circle back in an unexpected way.',
      'There is gentle good fortune in {trait} today. You might find that being clear about what you want helps the right thing find you. Avoid chasing every option; choose one that feels calm rather than urgent. Luck often follows a steady hand.',
    ],
    zh: [
      '今天的运气是安静的那种，和{trait}相连。它藏在细小的顺利里——一句有帮助的回复、一扇正好开着的门、一件比计划更顺的事。保持留意，对不大的机会也说“好”。温柔到来的，同样值得珍惜。',
      '今天的幸运偏爱“准备遇上了机会”。有{trait}在身边，你之前练习过或留意过的东西，现在可能派上用场。留意一个小小的缺口，而不是等待巨大的信号。给某人的一句感谢，也许会以意想不到的方式回到你身上。',
      '今天{trait}里藏着温和的好运。你可能会发现，把想要的东西说清楚，反而更容易遇到对的事。不必追逐每个选项，选一个让你平静而不是焦虑的。运气常常跟着一双稳稳的手。',
    ],
  },
}

const TAROT: Array<{ en: string; zh: string; meaning: { en: string; zh: string } }> = [
  { en: 'The Fool', zh: '愚者', meaning: { en: 'A light beginning. You don’t need the whole map to take the first step.', zh: '一个轻盈的开始。不必看清整张地图，也可以迈出第一步。' } },
  { en: 'The Magician', zh: '魔术师', meaning: { en: 'The tools you need are closer than you think. Begin with what is already in your hands.', zh: '你需要的工具比想象中更近。从已经拥有的东西开始吧。' } },
  { en: 'The High Priestess', zh: '女祭司', meaning: { en: 'Quiet knowing. Trust the hunch you can’t yet explain.', zh: '安静的直觉。相信那个你还说不清的预感。' } },
  { en: 'The Empress', zh: '皇后', meaning: { en: 'Nurture something — including yourself. Growth follows care.', zh: '去滋养某样东西，也包括你自己。成长跟着关怀而来。' } },
  { en: 'The Emperor', zh: '皇帝', meaning: { en: 'A little structure gives freedom. Set one clear boundary today.', zh: '一点结构会带来自由。今天立一个清晰的边界吧。' } },
  { en: 'The Hierophant', zh: '教皇', meaning: { en: 'Wisdom may come through someone older or a familiar tradition.', zh: '智慧也许来自一位长者，或一个熟悉的传统。' } },
  { en: 'The Lovers', zh: '恋人', meaning: { en: 'A choice about alignment. What feels true matters more than what looks impressive.', zh: '一个关于内心的选择。真实的感受，比看起来体面更重要。' } },
  { en: 'The Chariot', zh: '战车', meaning: { en: 'Direction returns when you stop pulling in two ways. Choose one aim.', zh: '当不再两头拉扯，方向就回来了。选定一个目标。' } },
  { en: 'Strength', zh: '力量', meaning: { en: 'Gentleness is strength today. You can be firm without being hard.', zh: '今天的温柔就是力量。你可以坚定，而不必强硬。' } },
  { en: 'The Hermit', zh: '隐者', meaning: { en: 'A little solitude will clarify what the noise has hidden.', zh: '一点独处，会让被喧闹遮住的东西清晰起来。' } },
  { en: 'Wheel of Fortune', zh: '命运之轮', meaning: { en: 'Something shifts on its own. Stay flexible and meet it calmly.', zh: '有些变化会自己发生。保持灵活，平静地迎接它。' } },
  { en: 'Justice', zh: '正义', meaning: { en: 'Fairness is highlighted. Be clear about facts, kind about people.', zh: '公平被点亮了。对事清楚，对人温和。' } },
  { en: 'The Hanged Man', zh: '倒吊人', meaning: { en: 'A pause is not a standstill. A new angle is forming.', zh: '暂停不等于停滞。一个新的视角正在形成。' } },
  { en: 'Death', zh: '死神', meaning: { en: 'An ending makes room for a beginning. Let go of what has finished.', zh: '一个结束为开始腾出空间。放下已经完成的吧。' } },
  { en: 'Temperance', zh: '节制', meaning: { en: 'Mix patience with action. Moderate steps hold together better.', zh: '把耐心和行动调和。温和的步伐更走得稳。' } },
  { en: 'The Devil', zh: '恶魔', meaning: { en: 'Notice what holds you — habit, fear or comfort. You can step back.', zh: '留意是什么在牵着你——习惯、害怕或安逸。你可以退一步。' } },
  { en: 'The Tower', zh: '高塔', meaning: { en: 'A sudden change clears what was unstable. Rebuild simply.', zh: '突如其来的变化，清走了不稳的东西。简单地重建就好。' } },
  { en: 'The Star', zh: '星星', meaning: { en: 'Hope returns quietly. Keep faith in the slow, steady path.', zh: '希望安静地回来了。对缓慢而稳定的路保持信心。' } },
  { en: 'The Moon', zh: '月亮', meaning: { en: 'Not everything is clear yet. Let intuition guide the uncertain parts.', zh: '有些事还不清楚。让直觉带路，走过不确定的部分。' } },
  { en: 'The Sun', zh: '太阳', meaning: { en: 'Warmth and clarity. Let yourself enjoy something simply.', zh: '温暖与清晰。允许自己单纯地享受一件事。' } },
  { en: 'Judgement', zh: '审判', meaning: { en: 'A gentle call to reconsider. You are allowed to begin again.', zh: '一次温和的重新审视。你当然可以重新开始。' } },
  { en: 'The World', zh: '世界', meaning: { en: 'A chapter completes. Take a moment to acknowledge how far you’ve come.', zh: '一个阶段完成了。花点时间，看看自己已经走了多远。' } },
]

const LUCKY: { en: string[]; zh: string[] } = {
  en: [
    'Say yes to the small invitation — it leads somewhere gentle.',
    'A patient answer lands better than a quick one today.',
    'Keep one hour unplanned; that is where the good thing hides.',
    'What you write down today becomes clearer tomorrow.',
    'A kind word returns to you in an unexpected way.',
    'Choose the quieter option — it is not the smaller one.',
    'Your timing is better than you think. Trust the pause.',
  ],
  zh: [
    '答应那个小小的邀约吧，它会通向温柔的地方。',
    '今天，耐心的回答比快速回答更到位。',
    '留一小时不安排——好事就藏在那里。',
    '今天写下的东西，明天会更清楚。',
    '一句善意的话，会以意想不到的方式回到你身上。',
    '选那个更安静的选项，它并不更小。',
    '你的时机比想象中好。相信那段停顿。',
  ],
}

/** 生成确定性 mock 运势。locale 仅 en/zh 有专属文案，其余回退 en。 */
export function mockHoroscope(sign: SignKey, date: string, locale: string): HoroscopeObject {
  const zh = locale === 'zh'
  const trait = SIGN_TRAITS[sign][zh ? 'zh' : 'en']
  const keys = Object.keys(DIMENSION_COPY) as HoroscopeDimensionKey[]

  const dimensions = keys.map((key) => {
    const pool = DIMENSION_COPY[key][zh ? 'zh' : 'en']
    const idx = hash(`${sign}|${date}|${locale}|${key}`) % pool.length
    return { key, body: pool[idx].replace('{trait}', trait) }
  })

  const card = TAROT[hash(`${sign}|${date}|tarot`) % TAROT.length]
  const luckyPool = LUCKY[zh ? 'zh' : 'en']
  const lucky = luckyPool[hash(`${sign}|${date}|lucky`) % luckyPool.length]

  return {
    dimensions,
    ritualCard: {
      name: zh ? card.zh : card.en,
      meaning: zh ? card.meaning.zh : card.meaning.en,
    },
    luckySign: lucky,
  }
}
