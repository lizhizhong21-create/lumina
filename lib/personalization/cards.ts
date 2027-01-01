// 22 张大阿卡纳按「月亮相位 + 本命月亮元素」确定性映射，零 token、客户端与服务端共用。
// 同一类星盘不会每次换牌，且首页即时预览与登录后运势页看到的牌名保持一致。
import type { PersonalChart } from '@/lib/astrology/personal'

export const CARDS_BY_TONE: Record<string, { en: { name: string; meaning: string }; zh: { name: string; meaning: string } }> = {
  'conjunction-fire': { en: { name: 'The Sun', meaning: 'Let warmth lead, but leave space for others to shine too.' }, zh: { name: '太阳', meaning: '让热情带路，也为别人的光留出空间。' } },
  'conjunction-earth': { en: { name: 'The Empress', meaning: 'Nourish something steady today — a habit, a meal, or a quiet plan.' }, zh: { name: '女皇', meaning: '今天滋养一件踏实的事：一个习惯、一顿饭，或一份安静的计划。' } },
  'conjunction-air': { en: { name: 'The Magician', meaning: 'Your words and tools are aligned; start with one clear intention.' }, zh: { name: '魔术师', meaning: '语言与工具正合拍，从一个清晰的意图开始。' } },
  'conjunction-water': { en: { name: 'The High Priestess', meaning: 'Trust the quiet knowing underneath the noise.' }, zh: { name: '女祭司', meaning: '相信喧嚣之下那份安静的知道。' } },
  'trine-fire': { en: { name: 'The Chariot', meaning: 'Momentum is on your side — choose a direction and move gently forward.' }, zh: { name: '战车', meaning: '势能在你这边，选定方向，温和向前。' } },
  'trine-earth': { en: { name: 'The World', meaning: 'A small sense of completion is available; acknowledge how far you have come.' }, zh: { name: '世界', meaning: '今天容易感到阶段性的圆满，认一认自己已走过的路。' } },
  'trine-air': { en: { name: 'The Star', meaning: 'Hope feels practical today; share an idea with someone you trust.' }, zh: { name: '星星', meaning: '希望今天很具体，把想法说给信任的人听。' } },
  'trine-water': { en: { name: 'The Lovers', meaning: 'Connection deepens when you speak honestly about what matters.' }, zh: { name: '恋人', meaning: '坦诚说出在意的事，关系便更近一步。' } },
  'square-fire': { en: { name: 'Temperance', meaning: 'Mix patience with energy; the middle path holds more than you expect.' }, zh: { name: '节制', meaning: '把耐心与热情调和，中间路线比想象中更有力。' } },
  'square-earth': { en: { name: 'The Hermit', meaning: 'Step back for a moment and let your own lantern set the pace.' }, zh: { name: '隐者', meaning: '退后半步，让自己的灯来定节奏。' } },
  'square-air': { en: { name: 'Justice', meaning: 'Sort facts from assumptions before answering.' }, zh: { name: '正义', meaning: '回应之前，先把事实与猜测分开。' } },
  'square-water': { en: { name: 'The Moon', meaning: 'Not everything needs solving tonight; some feelings simply need naming.' }, zh: { name: '月亮', meaning: '今晚不必解决所有事，有些情绪只需要被说出口。' } },
  'opposition-fire': { en: { name: 'Strength', meaning: 'Gentleness is a form of courage when wills meet.' }, zh: { name: '力量', meaning: '意志相遇时，温柔本身也是一种勇气。' } },
  'opposition-earth': { en: { name: 'The Hanged Man', meaning: 'A pause is not a setback; look at the situation from the other side.' }, zh: { name: '倒吊人', meaning: '暂停不是退步，换个角度看一看。' } },
  'opposition-air': { en: { name: 'Judgement', meaning: 'Listen to the other view before deciding what is fair.' }, zh: { name: '审判', meaning: '在判断公平之前，先听听另一边的声音。' } },
  'opposition-water': { en: { name: 'The Tower', meaning: 'A sudden shift can clear space for something more honest.' }, zh: { name: '高塔', meaning: '突如其来的变化，也许正为更真实的东西腾出位置。' } },
  'sextile-fire': { en: { name: 'The Emperor', meaning: 'A little structure turns enthusiasm into something lasting.' }, zh: { name: '皇帝', meaning: '一点结构感，让热情变成能留存的东西。' } },
  'sextile-earth': { en: { name: 'The Hierophant', meaning: 'A trusted routine or mentor offers a useful anchor.' }, zh: { name: '教皇', meaning: '熟悉的节奏或值得信赖的人，今天是不错的锚点。' } },
  'sextile-air': { en: { name: 'Wheel of Fortune', meaning: 'Stay curious — a small opening may arrive from an unexpected place.' }, zh: { name: '命运之轮', meaning: '保持好奇，一个小机会可能从意料之外的地方来。' } },
  'sextile-water': { en: { name: 'The Star', meaning: 'A kind word lands further than you know.' }, zh: { name: '星星', meaning: '一句善意的话，会比你知道的传得更远。' } },
  'other-fire': { en: { name: 'The Fool', meaning: 'Begin lightly; curiosity is enough of a plan.' }, zh: { name: '愚者', meaning: '轻轻开始，好奇心本身就够了。' } },
  'other-earth': { en: { name: 'The Emperor', meaning: 'Small, steady habits are quietly doing the heavy lifting.' }, zh: { name: '皇帝', meaning: '细小而稳定的习惯，正在默默托住你。' } },
  'other-air': { en: { name: 'The Magician', meaning: 'You already have what you need for the next small step.' }, zh: { name: '魔术师', meaning: '迈出下一步需要的东西，你其实已经有了。' } },
  'other-water': { en: { name: 'The High Priestess', meaning: 'Let the quiet hours tell you what they have been holding.' }, zh: { name: '女祭司', meaning: '让安静的片刻告诉你，它一直替你装着什么。' } },
}

export function cardFor(chart: Pick<PersonalChart, 'tone'>, zh: boolean) {
  return (CARDS_BY_TONE[chart.tone] || CARDS_BY_TONE['other-water'])[zh ? 'zh' : 'en']
}
