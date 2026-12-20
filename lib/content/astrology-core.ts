// 占星源头内核百科内容：严格按西方占星体系（元素/行星/宫位/相位/本命盘）编写。
// 东方力量只作「视角点缀」，放在 easternNote 字段，不改变占星本身的含义——这是产品底线。
// 中英双语，其余语言回退英文。供 /astrology/[topic] 与结构化数据共用。

export type CoreItem = {
  name: string
  nameEn: string
  symbol: string
  body: string
  bodyEn: string
}

export type CoreTopic = {
  slug: string
  eyebrow: string
  eyebrowEn: string
  title: string
  titleEn: string
  intro: string
  introEn: string
  items: CoreItem[]
  easternNote: string
  easternNoteEn: string
}

export const CORE_TOPICS: CoreTopic[] = [
  {
    slug: 'elements',
    eyebrow: '占星基础 · 四元素',
    eyebrowEn: 'Astrology basics · The four elements',
    title: '火、土、风、水：十二星座的四元素',
    titleEn: 'Fire, earth, air, water: the four elements',
    intro:
      '西方占星把十二星座分成四组元素，每组三个星座。元素描述一种基本的能量气质——你如何表达、如何感受、如何行动——是理解星盘的第一种语言。',
    introEn:
      'Western astrology groups the twelve signs into four elements, three signs each. An element describes a basic quality of energy—how you express, feel and act—and is the first language of any birth chart.',
    items: [
      { name: '火象', nameEn: 'Fire', symbol: '♈♌♐', body: '白羊、狮子、射手。火象星座常与行动、热情和自发的表达相连，能量向外、向上，喜欢开始和创造。', bodyEn: 'Aries, Leo, Sagittarius. Fire signs are linked with action, warmth and spontaneous expression—energy that moves outward and upward, eager to begin and create.' },
      { name: '土象', nameEn: 'Earth', symbol: '♉♍♑', body: '金牛、处女、摩羯。土象星座常与实际、稳定和感官体验相连，重视可触摸的成果、秩序与长期的积累。', bodyEn: 'Taurus, Virgo, Capricorn. Earth signs are linked with practicality, stability and the senses—valuing tangible results, order and steady, long-term building.' },
      { name: '风象', nameEn: 'Air', symbol: '♊♎♒', body: '双子、天秤、水瓶。风象星座常与思维、沟通和社交相连，擅长交换想法、建立联系和看见多种可能。', bodyEn: 'Gemini, Libra, Aquarius. Air signs are linked with thought, communication and social connection—skilled at exchanging ideas, building bridges and seeing possibilities.' },
      { name: '水象', nameEn: 'Water', symbol: '♋♏♓', body: '巨蟹、天蝎、双鱼。水象星座常与情感、直觉和深层感受相连，善解人意，重视关系里的温度与安全。', bodyEn: 'Cancer, Scorpio, Pisces. Water signs are linked with emotion, intuition and deep feeling—empathetic, valuing warmth and safety in relationships.' },
    ],
    easternNote: '东方思想里也有「五行」的分类，但那是另一套体系。这里的四元素严格遵循西方占星传统，只借东方视角提醒：元素不是标签，而是理解自己的一种温柔方式。',
    easternNoteEn: 'Eastern thought has its own five-element system, but that is a separate tradition. The four elements here follow Western astrology strictly; an Eastern lens only adds a gentle reminder: elements are not labels, but one kind way to understand yourself.',
  },
  {
    slug: 'planets',
    eyebrow: '占星基础 · 行星',
    eyebrowEn: 'Astrology basics · The planets',
    title: '行星在星盘里代表什么',
    titleEn: 'What the planets mean in a birth chart',
    intro:
      '在西方占星里，每颗行星代表人格的一种功能或动力。行星落在哪个星座、哪个宫位，与其他行星形成什么角度，共同构成一张本命盘。',
    introEn:
      'In Western astrology, each planet represents a function or drive of the personality. The sign it sits in, the house it occupies and the angles it forms together make up a natal chart.',
    items: [
      { name: '太阳', nameEn: 'Sun', symbol: '☉', body: '核心自我与生命力——你最想成为的样子，以及你如何发光。', bodyEn: 'The core self and vitality—who you are becoming, and how you shine.' },
      { name: '月亮', nameEn: 'Moon', symbol: '☽', body: '情绪、本能与内在安全感——你在私下如何感受与回应。', bodyEn: 'Emotion, instinct and inner security—how you feel and respond in private.' },
      { name: '水星', nameEn: 'Mercury', symbol: '☿', body: '思维、语言与沟通——你如何处理信息、表达和连结想法。', bodyEn: 'Thinking, language and communication—how you process information and express ideas.' },
      { name: '金星', nameEn: 'Venus', symbol: '♀', body: '爱、美与价值观——你如何被吸引，如何欣赏与付出。', bodyEn: 'Love, beauty and values—what attracts you, and how you appreciate and give.' },
      { name: '火星', nameEn: 'Mars', symbol: '♂', body: '行动、意志与欲望——你如何争取、推进和保护自己。', bodyEn: 'Action, will and desire—how you pursue, initiate and defend yourself.' },
      { name: '木星', nameEn: 'Jupiter', symbol: '♃', body: '扩张、信念与成长——你在哪里寻找意义和更大的可能。', bodyEn: 'Expansion, belief and growth—where you seek meaning and wider possibility.' },
      { name: '土星', nameEn: 'Saturn', symbol: '♄', body: '结构、责任与成熟——你在哪里学习纪律、边界与担当。', bodyEn: 'Structure, responsibility and maturity—where you learn discipline, boundaries and commitment.' },
      { name: '天王星', nameEn: 'Uranus', symbol: '♅', body: '独特、变革与自由——你如何打破常规、寻找自己的节奏。', bodyEn: 'Individuality, change and freedom—how you break patterns and find your own rhythm.' },
      { name: '海王星', nameEn: 'Neptune', symbol: '♆', body: '想象、直觉与融合——你如何感受那些难以言说的东西。', bodyEn: 'Imagination, intuition and oneness—how you sense what is hard to put into words.' },
      { name: '冥王星', nameEn: 'Pluto', symbol: '♇', body: '转化、深度与力量——你如何面对改变与内在的深层动力。', bodyEn: 'Transformation, depth and power—how you meet change and deep inner drives.' },
    ],
    easternNote: '有些东方传统会把天体与「星宿」或「七政」对应，但含义并不相同。这里的行星严格按西方占星的定义讲述，东方视角只作为文化上的趣味参照。',
    easternNoteEn: 'Some Eastern traditions map celestial bodies to lunar mansions or the "seven luminaries", with different meanings. The planets here follow Western astrology strictly; the Eastern lens is only a cultural point of interest.',
  },
  {
    slug: 'houses',
    eyebrow: '占星基础 · 十二宫',
    eyebrowEn: 'Astrology basics · The twelve houses',
    title: '十二宫位：生活的十二个领域',
    titleEn: 'The twelve houses: twelve areas of life',
    intro:
      '如果说星座是「你怎么表达」，行星是「什么在表达」，那么宫位就是「在哪里发生」。十二宫对应生活的不同领域，是星盘里最贴近日常的一层。',
    introEn:
      'If signs are how you express and planets are what is expressing, houses are where it happens. The twelve houses map areas of life and are the most everyday layer of a chart.',
    items: [
      { name: '第一宫', nameEn: '1st house', symbol: '自我', body: '自我形象、外在呈现与「我是谁」的第一印象。', bodyEn: 'Self-image, presentation and the first impression of "who I am".' },
      { name: '第二宫', nameEn: '2nd house', symbol: '价值', body: '价值感、金钱与资源，以及你如何建立安全感。', bodyEn: 'Self-worth, money and resources, and how you build security.' },
      { name: '第三宫', nameEn: '3rd house', symbol: '沟通', body: '日常沟通、学习与身边的关系，如兄弟姐妹、邻里。', bodyEn: 'Everyday communication, learning and close surroundings such as siblings and neighbours.' },
      { name: '第四宫', nameEn: '4th house', symbol: '家庭', body: '家庭、根基与内心归属感，与早期环境有关。', bodyEn: 'Home, roots and inner belonging, connected to early environment.' },
      { name: '第五宫', nameEn: '5th house', symbol: '创造', body: '创造、玩乐、恋爱与自我表达的乐趣。', bodyEn: 'Creativity, play, romance and the joy of self-expression.' },
      { name: '第六宫', nameEn: '6th house', symbol: '日常', body: '工作日常、健康习惯与服务他人的方式。', bodyEn: 'Daily work, health habits and ways of serving others.' },
      { name: '第七宫', nameEn: '7th house', symbol: '关系', body: '一对一的亲密关系、伴侣与合作的模式。', bodyEn: 'One-to-one relationships, partners and patterns of cooperation.' },
      { name: '第八宫', nameEn: '8th house', symbol: '深层', body: '深层联结、共同资源，以及面对转化与未知。', bodyEn: 'Deep bonds, shared resources, and meeting transformation and the unknown.' },
      { name: '第九宫', nameEn: '9th house', symbol: '远方', body: '信念、高等教育、远行与对意义的追寻。', bodyEn: 'Beliefs, higher learning, travel and the search for meaning.' },
      { name: '第十宫', nameEn: '10th house', symbol: '事业', body: '事业、社会角色与你在公众面前的样子。', bodyEn: 'Career, social role and how you appear in the public eye.' },
      { name: '第十一宫', nameEn: '11th house', symbol: '社群', body: '朋友、社群、理想与你对未来的盼望。', bodyEn: 'Friends, communities, ideals and hopes for the future.' },
      { name: '第十二宫', nameEn: '12th house', symbol: '潜意识', body: '潜意识、独处、退隐与那些尚未说出口的感受。', bodyEn: 'The subconscious, solitude, retreat and feelings not yet spoken.' },
    ],
    easternNote: '宫位是完全西方占星的概念，东方体系中没有直接对应。这里保留它的原始含义，只用东方视角提醒：宫位描述的是生活场景，不是命运的分区。',
    easternNoteEn: 'Houses are a wholly Western astrological concept with no direct Eastern counterpart. Their original meaning is kept here; an Eastern lens only reminds us that houses describe life scenes, not compartments of fate.',
  },
  {
    slug: 'aspects',
    eyebrow: '占星基础 · 相位',
    eyebrowEn: 'Astrology basics · Aspects',
    title: '相位：行星之间的对话',
    titleEn: 'Aspects: the conversation between planets',
    intro:
      '相位是行星之间形成的角度，描述它们的能量如何互动。有些角度和谐、有些带张力——张力不等于坏，它常常是成长的动力。',
    introEn:
      'Aspects are the angles between planets, describing how their energies interact. Some are harmonious, some carry tension—and tension is not bad; it is often the engine of growth.',
    items: [
      { name: '合相', nameEn: 'Conjunction', symbol: '0°', body: '两颗行星能量融合，彼此加强，议题集中在一起。', bodyEn: 'Two energies merge and amplify each other, their themes drawn together.' },
      { name: '六分相', nameEn: 'Sextile', symbol: '60°', body: '温和的机会之门，需要主动把握，合作顺畅。', bodyEn: 'A gentle opening that rewards initiative; cooperation flows.' },
      { name: '四分相', nameEn: 'Square', symbol: '90°', body: '带张力的角度，常表现为挑战与推动，促使人成长。', bodyEn: 'A tense angle that shows up as challenge and push, urging growth.' },
      { name: '三分相', nameEn: 'Trine', symbol: '120°', body: '和谐流畅的角度，天赋自然流露，事情较易顺遂。', bodyEn: 'A harmonious angle where talent flows naturally and things come easily.' },
      { name: '对冲相', nameEn: 'Opposition', symbol: '180°', body: '两端拉扯的角度，关乎关系与平衡，常带来觉察。', bodyEn: 'A polarity between two ends, about relationship and balance, often bringing awareness.' },
    ],
    easternNote: '东方智慧讲「和而不同」，恰可作为一个温和的提醒：相位里的张力与和谐并非好坏之分，而是不同能量如何相处——这与占星对相位的本意一致。',
    easternNoteEn: 'The Eastern idea of "harmony without uniformity" offers a gentle reminder: tension and harmony in aspects are not good or bad, but how different energies relate—in line with astrology’s own meaning.',
  },
  {
    slug: 'birth-chart',
    eyebrow: '占星基础 · 本命盘',
    eyebrowEn: 'Astrology basics · The natal chart',
    title: '本命盘：一张属于你的星空地图',
    titleEn: 'The natal chart: a map of your sky',
    intro:
      '本命盘是西方占星的核心工具：把你出生那一刻、出生地点的天空定格下来，用行星、星座、宫位和相位来解读。它不预测未来，而是提供一面理解自己的镜子。',
    introEn:
      'The natal chart is the core tool of Western astrology: a snapshot of the sky at the moment and place of your birth, read through planets, signs, houses and aspects. It does not predict the future—it offers a mirror for understanding yourself.',
    items: [
      { name: '三要素', nameEn: 'The big three', symbol: '☉☽↑', body: '太阳、月亮与上升星座，常被看作认识自己的三个起点：核心自我、内在情绪与外在呈现。', bodyEn: 'Sun, Moon and rising sign are often seen as three starting points: core self, inner emotion and outward presentation.' },
      { name: '上升星座', nameEn: 'Rising sign', symbol: '↑', body: '出生时东方地平线升起的星座，与外在印象、应对世界的方式有关，需要准确的出生时间。', bodyEn: 'The sign rising on the eastern horizon at birth, linked to outward impression and how you meet the world; it needs an accurate birth time.' },
      { name: '如何解读', nameEn: 'How to read it', symbol: '✦', body: '先看元素与三要素，再看行星落在哪些宫位，最后看行星之间的相位——由整体到细节。', bodyEn: 'Start with elements and the big three, then the planets in houses, then the aspects between planets—from the whole to the detail.' },
      { name: '用途', nameEn: 'What it is for', symbol: '◯', body: '作为自我反思与语言，帮助我们描述倾向、关系与成长的方向，而不是写死的命运。', bodyEn: 'As a language for reflection—helping describe tendencies, relationships and directions for growth, not a fixed fate.' },
    ],
    easternNote: '东方有「命盘」的说法，容易让人以为写着既定的人生。这里想温柔地澄清：本命盘是一张地图，不是判决书——它描述倾向，而路始终由你走。',
    easternNoteEn: 'The Eastern phrase "fate chart" can suggest a life already written. We gently clarify here: a natal chart is a map, not a verdict—it describes tendencies, and the path is still yours to walk.',
  },
]

export function getCoreTopic(slug: string): CoreTopic | undefined {
  return CORE_TOPICS.find((t) => t.slug === slug)
}
