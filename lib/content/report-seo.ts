// 12 个报告页的公开 SEO / GEO 内容（付费墙外可见，不泄露付费报告正文）。
// 目的：解决报告页仅 ~387 字符的薄内容问题，承接「tarot spread / compatibility reading /
// birth chart report」等长尾词，并为 AI 搜索提供可直接引用的定义与 FAQ。
export type ReportSeo = {
  seoTitle: string
  seoDescription: string
  keywords: string[]
  lead: string
  points: string[]
  faq: { q: string; a: string }[]
  relatedGuide?: { slug: string; label: string }
}

export const REPORT_SEO: Record<string, ReportSeo> = {
  'soulmate-portrait': {
    seoTitle: 'Soulmate Portrait Report — Partner Traits & Closeness | Gelstrix',
    seoDescription: 'A gentle astrology report on the qualities you tend to seek in a partner, your relationship patterns, and practical ways to nurture lasting closeness.',
    keywords: ['soulmate portrait', 'soulmate astrology reading', 'partner traits birth chart', 'love compatibility report'],
    lead: 'A soulmate portrait is a reflective astrology reading that looks at the qualities you are drawn to in a partner and the habits that help closeness last. Rather than naming a specific person or predicting when you will meet them, it reads your birth chart for relationship themes — attachment style, communication needs, and the values that make you feel understood.',
    points: [
      'The partner qualities your chart tends to highlight, from emotional tone to shared values.',
      'Recurring relationship dynamics and what they may be inviting you to notice.',
      'Gentle, practical ideas for nurturing trust and steady closeness over time.',
    ],
    faq: [
      { q: 'Does a soulmate portrait predict who I will marry?', a: 'No. It is a self-reflection tool, not a prediction. It describes patterns and preferences in your own chart so you can recognise what tends to work for you, rather than naming a specific person or timing.' },
      { q: 'What birth details do I need?', a: 'Your date, time and place of birth, plus your timezone. The rising sign and house placements depend on an accurate birth time, so a precise time gives a more detailed reading.' },
      { q: 'Can I use this report without a subscription?', a: 'Yes. Every report can be purchased once, or you can choose a Pro plan for access to the full report library. No long-term commitment is required for a single purchase.' },
    ],
    relatedGuide: { slug: 'zodiac-compatibility', label: 'Read the zodiac compatibility guide' },
  },
  'compatibility-reading': {
    seoTitle: 'Zodiac Compatibility Reading — Two Birth Charts Compared | Gelstrix',
    seoDescription: 'Compare two birth charts to see where your energies naturally align and where patience helps, with a gentle five-dimension compatibility reflection.',
    keywords: ['zodiac compatibility reading', 'birth chart compatibility', 'couple astrology report', 'love match chart'],
    lead: 'A compatibility reading compares two natal charts to explore how two people tend to communicate, handle emotions, and build trust. Instead of assigning a simple score or calling a pairing good or bad, it looks at the interplay of sun, moon, rising and Venus placements to show where alignment comes naturally and where understanding takes a little more care.',
    points: [
      'A side-by-side look at communication, emotional needs, values, trust and shared rhythm.',
      'Where your charts tend to reinforce each other, and where differences need patience.',
      'Concrete, kind suggestions for navigating the patterns together.',
    ],
    faq: [
      { q: 'Are some zodiac signs simply incompatible?', a: 'Astrology does not treat any pairing as doomed. Sun signs are only one piece of a chart; moon, rising and Venus placements often matter more for everyday closeness. Every pairing has both strengths and growth areas.' },
      { q: 'Do both people need to provide birth details?', a: 'Yes, for a two-chart comparison you will need both partners’ birth date, time and place so the houses and lunar placements can be calculated accurately.' },
      { q: 'Is this the same as a free sun-sign compatibility check?', a: 'No. A sun-sign check uses only one placement, while this report reads the full charts of both people across several relationship dimensions.' },
    ],
    relatedGuide: { slug: 'zodiac-compatibility', label: 'Explore the compatibility guide' },
  },
  'ex-insight-tarot': {
    seoTitle: 'Ex Insight Tarot — Reflect on a Past Relationship | Gelstrix',
    seoDescription: 'A focused tarot spread for looking back on a past connection with compassion: what it taught you, what lingered, and what you can carry forward.',
    keywords: ['ex insight tarot', 'tarot spread for ex', 'past relationship tarot reading', 'moving on tarot'],
    lead: 'An ex insight tarot reading uses a focused card spread to reflect on a past relationship without trying to predict whether it will return. The cards are read as mirrors for what the connection taught you, what might still be unresolved, and which lessons are worth carrying into future relationships.',
    points: [
      'A structured spread looking at the dynamic that was, what stayed unsaid, and what you learned.',
      'Gentle framing that avoids blame, fixed verdicts, or promises about reconciliation.',
      'Space for your own question so the reading stays relevant to your situation.',
    ],
    faq: [
      { q: 'Can tarot tell me if my ex will come back?', a: 'Tarot is used here for reflection, not forecasting. This spread focuses on understanding the past and your own needs rather than guaranteeing a specific outcome or timeline.' },
      { q: 'Do I need birth details for a tarot report?', a: 'No. Tarot reports only ask for a question to focus the reading; no birth date, time or place is required.' },
      { q: 'What if I am not sure what to ask?', a: 'You can write a broad intention such as “what can I learn from this connection?” The prompt is optional and the spread is designed to work with general reflection too.' },
    ],
    relatedGuide: { slug: 'tarot-card-meanings', label: 'Learn tarot card meanings' },
  },
  'love-triangle-tarot': {
    seoTitle: 'Love Triangle Tarot — Untangle Complex Feelings | Gelstrix',
    seoDescription: 'A tarot spread for complicated romantic situations, helping you see each perspective and your own needs with more clarity and less judgement.',
    keywords: ['love triangle tarot', 'tarot spread three people', 'complicated love tarot reading', 'relationship clarity tarot'],
    lead: 'A love triangle tarot spread is designed for situations with more than one person involved, or when your own feelings are pulled in different directions. It looks at the emotional currents around each position and at your own needs, offering clarity and language for a complicated situation without assigning blame or predicting an outcome.',
    points: [
      'A multi-position spread that separates your feelings from the dynamics around you.',
      'A non-judgemental reading of what each side may be seeking or protecting.',
      'Reflection prompts to help you decide your next step with a clearer head.',
    ],
    faq: [
      { q: 'Will this spread tell me who to choose?', a: 'No. It is a reflection aid, not a decision engine. The value is in seeing the emotional patterns more clearly so that any choice you make is informed and your own.' },
      { q: 'Do I need to name the people involved?', a: 'No. You can keep the question general or use initials. Birth details are not required for tarot reports.' },
      { q: 'Is this appropriate if I am simply confused, not in a triangle?', a: 'Yes. The spread works just as well for any situation where competing feelings or loyalties make it hard to see your own priorities.' },
    ],
    relatedGuide: { slug: 'tarot-card-meanings', label: 'Learn tarot card meanings' },
  },
  'true-compatibility-tarot': {
    seoTitle: 'True Compatibility Tarot — Look Beneath the Surface | Gelstrix',
    seoDescription: 'A tarot compatibility reading that goes beyond first impressions to explore what would genuinely help a connection work over time.',
    keywords: ['true compatibility tarot', 'tarot love compatibility spread', 'soul connection tarot', 'relationship potential tarot'],
    lead: 'A true compatibility tarot spread looks past initial attraction to ask what a connection actually needs in order to last. Rather than handing out a compatibility percentage, the cards explore communication, expectations, emotional safety and the small habits that quietly shape everyday life together.',
    points: [
      'A spread covering attraction, underlying expectations, and potential friction points.',
      'Attention to practical compatibility: values, pacing, and how conflict is handled.',
      'Gentle suggestions for what both people could nurture, framed as possibility rather than verdict.',
    ],
    faq: [
      { q: 'How is this different from a zodiac compatibility reading?', a: 'Zodiac compatibility compares birth charts and planetary placements; this report uses a tarot spread focused on the dynamics and questions you bring to the reading. They are complementary approaches.' },
      { q: 'Does it give a compatibility score?', a: 'No. Scores tend to flatten a relationship into a number. This reading describes themes and practical needs instead, which are more useful for real conversations.' },
      { q: 'Do I need my partner’s birth details?', a: 'No. Only a focused question is needed; you can do the reading on your own.' },
    ],
    relatedGuide: { slug: 'zodiac-compatibility', label: 'Read the zodiac compatibility guide' },
  },
  'heartbreak-healing-tarot': {
    seoTitle: 'Heartbreak Healing Tarot — A Compassionate Spread | Gelstrix',
    seoDescription: 'A gentle tarot spread for processing heartbreak, naming what hurts, and finding steady footing again — for self-reflection and emotional care.',
    keywords: ['heartbreak healing tarot', 'tarot for breakup', 'healing after heartbreak spread', 'emotional recovery tarot'],
    lead: 'A heartbreak healing tarot spread offers a gentle structure for sitting with loss, naming what still hurts, and noticing where support and strength already exist. It does not rush the healing process or promise a timeline; instead, the cards give language to feelings that can be hard to organise on your own.',
    points: [
      'Positions that acknowledge grief, release, self-compassion and rebuild.',
      'Warm, grounded language designed to be read slowly rather than all at once.',
      'A clear reminder that tarot complements, and never replaces, emotional or professional support.',
    ],
    faq: [
      { q: 'Is tarot helpful right after a breakup?', a: 'Some people find a structured reflection calming, while others prefer to wait. There is no right time — read only when it feels supportive, and skip it if it feels too raw.' },
      { q: 'Does this report replace counselling or mental health care?', a: 'No. Gelstrix content is for entertainment and self-reflection only. If you are struggling, please reach out to a qualified professional or someone you trust.' },
      { q: 'Do I need to provide birth details?', a: 'No birth details are needed for this tarot spread.' },
    ],
    relatedGuide: { slug: 'tarot-card-meanings', label: 'Learn tarot card meanings' },
  },
  'natal-chart': {
    seoTitle: 'Natal Chart Report — Sun, Moon & Rising Explained | Gelstrix',
    seoDescription: 'A grounded introduction to your birth chart: read your sun, moon and rising together, with clear explanations of planets, signs and houses.',
    keywords: ['natal chart report', 'birth chart reading', 'sun moon rising meaning', 'astrology chart interpretation'],
    lead: 'A natal chart report is a written interpretation of the sky at the moment and place you were born. It reads your sun, moon and rising sign together — along with key planets and houses — to offer a grounded picture of your temperament, emotional needs and the way you tend to meet the world. It is a mirror for self-understanding, not a forecast.',
    points: [
      'A clear explanation of your sun, moon and rising and how they work together.',
      'Key planetary placements and houses translated into everyday language.',
      'A glossary-style framing that helps you keep reading your chart on your own.',
    ],
    faq: [
      { q: 'What is the difference between my sun, moon and rising sign?', a: 'The sun sign describes core identity and vitality, the moon sign describes emotional needs and inner habits, and the rising sign shapes first impressions and how you approach new situations. All three matter for a full picture.' },
      { q: 'Why does my birth time matter?', a: 'The rising sign and house cusps change roughly every two hours. Without an accurate birth time, those parts of the chart cannot be calculated reliably.' },
      { q: 'Is a natal chart a prediction of my future?', a: 'No. It is a symbolic snapshot of your birth moment used for reflection, not a fixed script or fortune-telling device.' },
    ],
    relatedGuide: { slug: 'birth-chart-meaning', label: 'Read the birth chart guide' },
  },
  'chart-map': {
    seoTitle: 'Astrocartography Map Report — Where You Feel Most at Ease | Gelstrix',
    seoDescription: 'Explore how different places may colour your energy and daily life, using an astrocartography-style reading of your birth chart.',
    keywords: ['astrocartography report', 'astrology map', 'best place to live astrology', 'relocation astrology reading'],
    lead: 'An astrocartography map report explores the idea that different geographic places may bring out different themes in your birth chart. It is a reflective travel-and-place companion: rather than declaring one city "best", it describes the qualities you might notice in places linked to specific planetary lines, and how that compares with where you already feel at home.',
    points: [
      'A plain-language reading of place themes drawn from your natal chart.',
      'Reflection on how environment, rhythm and distance may shape your energy.',
      'Balanced framing that keeps practical factors — work, family, cost — front and centre.',
    ],
    faq: [
      { q: 'Is astrocartography scientifically proven?', a: 'No. It is a symbolic astrological practice for reflection and entertainment, not a method for making relocation, visa or financial decisions.' },
      { q: 'Do I need a precise birth time?', a: 'Yes. Map lines depend on the exact moment and place of birth, so an accurate birth time is important.' },
      { q: 'Will it tell me which city to move to?', a: 'No. It describes themes you might explore in different places; practical life considerations should always come first.' },
    ],
    relatedGuide: { slug: 'birth-chart-meaning', label: 'Read the birth chart guide' },
  },
  numerology: {
    seoTitle: 'Life Path Numerology Report — Your Core Numbers Explained | Gelstrix',
    seoDescription: 'A clear, grounded numerology report explaining your life path number and the core numbers derived from your birth date and name.',
    keywords: ['life path numerology', 'numerology report', 'core numbers meaning', 'birth date numerology'],
    lead: 'A life path numerology report interprets the numbers derived from your birth date — primarily your life path number — as symbols for recurring themes and personal tendencies. It is a self-reflection framework, not a predictive system: the numbers offer a compact language for thinking about strengths, habits and the direction you want to grow.',
    points: [
      'Your life path number explained in plain language, with its common themes.',
      'Supporting core numbers calculated from your birth date.',
      'Practical reflection prompts rather than fixed predictions or luck claims.',
    ],
    faq: [
      { q: 'How is my life path number calculated?', a: 'It is derived by reducing the digits of your full birth date to a single digit (or a master number 11, 22 or 33 in some traditions). The report does the calculation for you.' },
      { q: 'Is numerology the same as astrology?', a: 'They are separate symbolic traditions. Numerology works with numbers from your birth date and name, while astrology works with planetary positions at birth. Both are used here for reflection only.' },
      { q: 'Can numerology predict future events?', a: 'No. We present numerology as a tool for self-reflection and entertainment, not as a way to forecast specific outcomes.' },
    ],
    relatedGuide: { slug: 'tarot-card-meanings', label: 'Explore our other guides' },
  },
  'annual-forecast': {
    seoTitle: 'Annual Astrology Forecast — A Year of Themes, Not Predictions | Gelstrix',
    seoDescription: 'A year-ahead astrology reflection based on your birth chart, organised around themes for growth, relationships, work and rest.',
    keywords: ['annual astrology forecast', 'yearly horoscope report', 'birth chart year ahead', 'solar return reflection'],
    lead: 'An annual astrology forecast looks at the year ahead through your birth chart, highlighting broad themes rather than specific events. It is written as a reflective guide — where to focus energy, which relationships deserve care, and when to slow down — so you can plan with a clearer sense of your own priorities. It does not claim to predict exact outcomes.',
    points: [
      'A theme-by-theme view of the year ahead grounded in your natal chart.',
      'Sections for personal growth, relationships, work and wellbeing.',
      'Reflective prompts you can revisit throughout the year instead of a one-time verdict.',
    ],
    faq: [
      { q: 'Is this a prediction of what will happen this year?', a: 'No. It is a thematic reflection based on astrological symbolism, designed to help you think about priorities and pacing — never a guarantee of specific events.' },
      { q: 'What details do I need to provide?', a: 'Your date, time and place of birth, so the chart and its year-ahead themes can be calculated accurately.' },
      { q: 'How is this different from a daily horoscope?', a: 'A daily horoscope offers a short snapshot for today; an annual report steps back to look at broader themes across the whole year.' },
    ],
    relatedGuide: { slug: 'birth-chart-meaning', label: 'Read the birth chart guide' },
  },
  'yes-no-tarot': {
    seoTitle: 'Yes / No Tarot Reading — A Focused One-Question Spread | Gelstrix',
    seoDescription: 'A focused tarot spread for a single yes-or-no question, with nuance, context and gentle guidance instead of a blunt answer.',
    keywords: ['yes no tarot', 'yes or no tarot spread', 'one question tarot reading', 'quick tarot reading'],
    lead: 'A yes/no tarot reading is a short, focused spread drawn for one clear question. Rather than returning a bare "yes" or "no", the reading adds context: what the cards suggest about the conditions, what may need to change, and which way of approaching the question is most helpful. It is a tool for reflection, not a decision-maker.',
    points: [
      'A compact spread designed around one specific question you provide.',
      'Nuance and context around the answer, including what is within your influence.',
      'Clear framing that keeps major decisions in your own hands.',
    ],
    faq: [
      { q: 'Can tarot really answer yes or no?', a: 'Tarot is a reflective tool. The cards can frame a tendency or highlight what matters, but they do not determine outcomes — especially for decisions with real-world consequences.' },
      { q: 'What kind of question works best?', a: 'A single, concrete question within your own sphere of action works better than broad questions about other people’s choices or fixed timelines.' },
      { q: 'Do I need birth details?', a: 'No. Just write your question; birth details are not used for this tarot spread.' },
    ],
    relatedGuide: { slug: 'tarot-card-meanings', label: 'Learn tarot card meanings' },
  },
  'past-present-future': {
    seoTitle: 'Past · Present · Future Tarot — Three-Card Spread Meaning | Gelstrix',
    seoDescription: 'The classic three-card tarot spread explained: what the past, present and future positions mean, and how to read them as a single story.',
    keywords: ['past present future tarot', 'three card tarot spread', '3 card tarot meaning', 'tarot spread for beginners'],
    lead: 'The past–present–future tarot spread is the classic three-card reading. The first card reflects influences and patterns that shaped where you are, the second describes the energy of the present moment, and the third points to a likely direction if nothing changes. Read together, the three cards form a short story about momentum rather than a fixed prophecy.',
    points: [
      'A clear explanation of each position: past, present and forward-looking direction.',
      'Guidance on reading the three cards as one connected narrative instead of isolated verdicts.',
      'Room for your own question so the spread stays grounded in your situation.',
    ],
    faq: [
      { q: 'What do the three cards mean in a past-present-future spread?', a: 'Card one looks at roots and recent influences, card two at your current energy and circumstances, and card three at the direction those patterns are tending toward — not an unchangeable fate.' },
      { q: 'Can I pull reversed cards in this spread?', a: 'Yes. Some readers treat reversed cards as blocked or inward energy, while others read every card upright. The report uses a consistent approach and explains the nuance.' },
      { q: 'Is this spread good for beginners?', a: 'Yes. Three positions are easy to follow, and the report explains each card in the context of its position rather than assuming prior tarot knowledge.' },
    ],
    relatedGuide: { slug: 'tarot-spreads', label: 'Explore tarot spreads' },
  },
}
