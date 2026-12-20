/* 演示站内置数据。全部为示例内容，仅供演示，不代表线上 AI 生成内容。 */
window.DEMO = {};

DEMO.signs = [
  { key: 'aries',       symbol: '♈', name: 'Aries',       dates: 'Mar 21 – Apr 19', element: 'Fire' },
  { key: 'taurus',      symbol: '♉', name: 'Taurus',      dates: 'Apr 20 – May 20', element: 'Earth' },
  { key: 'gemini',      symbol: '♊', name: 'Gemini',      dates: 'May 21 – Jun 21', element: 'Air' },
  { key: 'cancer',      symbol: '♋', name: 'Cancer',      dates: 'Jun 22 – Jul 22', element: 'Water' },
  { key: 'leo',         symbol: '♌', name: 'Leo',         dates: 'Jul 23 – Aug 22', element: 'Fire' },
  { key: 'virgo',       symbol: '♍', name: 'Virgo',       dates: 'Aug 23 – Sep 22', element: 'Earth' },
  { key: 'libra',       symbol: '♎', name: 'Libra',       dates: 'Sep 23 – Oct 23', element: 'Air' },
  { key: 'scorpio',     symbol: '♏', name: 'Scorpio',     dates: 'Oct 24 – Nov 22', element: 'Water' },
  { key: 'sagittarius', symbol: '♐', name: 'Sagittarius', dates: 'Nov 23 – Dec 21', element: 'Fire' },
  { key: 'capricorn',   symbol: '♑', name: 'Capricorn',   dates: 'Dec 22 – Jan 19', element: 'Earth' },
  { key: 'aquarius',    symbol: '♒', name: 'Aquarius',    dates: 'Jan 20 – Feb 18', element: 'Air' },
  { key: 'pisces',      symbol: '♓', name: 'Pisces',      dates: 'Feb 19 – Mar 20', element: 'Water' },
];

DEMO.dimensions = [
  { key: 'personal_life', label: 'Personal Life', icon: 'heart',
    body: 'Today your attention turns toward initiative, courage and a fresh start. A conversation with someone close may feel slower and warmer than you expected. You don’t need to solve everything at once — a small gesture of care, a message you’ve been meaning to send, or simply showing up can matter more than a grand plan.' },
  { key: 'career', label: 'Career', icon: 'briefcase',
    body: 'Work today rewards patience over speed. Your natural initiative helps you notice a detail others overlook. If a decision feels heavy, break it into a smaller first step. A brief note of appreciation to a colleague could open a useful conversation — steady progress counts more than a single big move.' },
  { key: 'health', label: 'Health', icon: 'activity',
    body: 'Your energy today is linked to initiative. Nothing dramatic is required — regular meals, a little fresh air and an early night do more than you might expect. If your mind feels busy, a slow walk can help you settle. Listen to what your body asks for, gently and without judgement.' },
  { key: 'mood', label: 'Mood', icon: 'smile',
    body: 'Your mood today may be coloured by initiative. Feelings can arrive in waves rather than in a straight line, and that is okay. Naming what you feel — even privately — can take away some of its weight. A short journal note may help you understand yourself.' },
  { key: 'travel', label: 'Travel', icon: 'plane',
    body: 'If you are going somewhere today, initiative may shape how you experience the journey. Leave a little extra time so you can move without rushing. A change of scenery — even a short one — can refresh your perspective. Pay attention to small details along the way.' },
  { key: 'luck', label: 'Luck', icon: 'sparkles',
    body: 'Your luck today is the quiet kind, tied to initiative. It shows up in small conveniences — a helpful reply, an open door, a moment that works out better than planned. Stay attentive and say yes to the modest opportunities that come your way.' },
];

DEMO.tarot = { name: 'The Star', meaning: 'Hope returns quietly. Keep faith in the slow, steady path — you are more supported than you feel.' };
DEMO.luckySign = 'Say yes to the small invitation — it leads somewhere gentle.';

DEMO.reports = [
  { slug: 'soulmate-portrait', cat: 'love', icon: '♡', title: 'Soulmate Portrait', price: 9.99, needsBirth: true, summary: 'A gentle portrait of the qualities you tend to seek in a partner, and how to nurture lasting closeness.' },
  { slug: 'compatibility-reading', cat: 'love', icon: '♡', title: 'Compatibility Reading', price: 8.99, needsBirth: true, summary: 'How two charts weave together — where you naturally align and where patience helps.' },
  { slug: 'ex-insight-tarot', cat: 'love', icon: '✦', title: 'Ex Insight Tarot', price: 6.99, needsBirth: false, summary: 'Reflect on a past connection with the cards — what it taught you and what you can carry forward.' },
  { slug: 'love-triangle-tarot', cat: 'love', icon: '✦', title: 'Love Triangle Tarot', price: 7.99, needsBirth: false, summary: 'A card spread for untangling complicated feelings and seeing each side with more clarity.' },
  { slug: 'true-compatibility-tarot', cat: 'love', icon: '✦', title: 'True Compatibility Tarot', price: 7.99, needsBirth: false, summary: 'Look beneath the surface of a connection and ask what would make it genuinely work.' },
  { slug: 'heartbreak-healing-tarot', cat: 'love', icon: '✦', title: 'Heartbreak Healing Tarot', price: 6.99, needsBirth: false, summary: 'A compassionate spread for processing heartbreak and finding your footing again.' },
  { slug: 'natal-chart', cat: 'personal', icon: '☼', title: 'Natal Chart Report', price: 9.99, needsBirth: true, summary: 'Your sun, moon and rising read together — a grounded introduction to your chart.' },
  { slug: 'chart-map', cat: 'personal', icon: '◈', title: 'Astrocartography Map', price: 8.99, needsBirth: true, summary: 'How different places may colour your energy, and where you might feel most at ease.' },
  { slug: 'numerology', cat: 'personal', icon: '#', title: 'Life Path Numerology', price: 5.99, needsBirth: true, summary: 'What your birth date says about the themes you keep returning to.' },
  { slug: 'annual-forecast', cat: 'personal', icon: '▦', title: 'Annual Astrology Forecast', price: 9.99, needsBirth: true, summary: 'A year ahead, explored through the major transits touching your chart.' },
  { slug: 'yes-no-tarot', cat: 'tarot', icon: '○', title: 'Yes / No Tarot', price: 4.99, needsBirth: false, summary: 'A focused card draw for a question you have been holding onto.' },
  { slug: 'past-present-future', cat: 'tarot', icon: '⌛', title: 'Past · Present · Future Tarot', price: 5.99, needsBirth: false, summary: 'A three-card story: where you came from, where you are, and what you might become.' },
];

DEMO.reportSections = [
  { heading: 'The overall picture', body: 'Taken together, the energies in your chart suggest a person who is both thoughtful and forward-moving. You tend to build understanding through experience, and the people who know you best often describe a quiet steadiness beneath the surface.' },
  { heading: 'Where you naturally shine', body: 'There is a natural gift for noticing what others miss — the small shifts in mood, the unspoken needs. This sensitivity, paired with a willingness to act, tends to draw people toward you and gives your relationships a dependable quality.' },
  { heading: 'Patterns worth noticing', body: 'You may find that you give generously, then need time to replenish. Recognizing this rhythm is not a flaw — it is simply how your energy works, and it can help you choose where to invest more carefully.' },
  { heading: 'A gentle suggestion', body: 'Consider setting aside regular time for reflection — even ten quiet minutes with a journal. Small, repeated practices tend to shape how we feel more than occasional grand efforts.' },
  { heading: 'A note to yourself', body: 'Consider this a mirror rather than a map. What resonates, keep; what does not, leave aside. You are always free to write your own story.' },
];

// 五维配对分数（占星逻辑演示）
DEMO.elementOf = function (key) {
  const s = DEMO.signs.find((x) => x.key === key);
  return s ? s.element : 'Fire';
};
DEMO.scorePair = function (a, b) {
  const aff = {
    Fire: { Fire: 82, Earth: 58, Air: 88, Water: 55 },
    Earth: { Fire: 58, Earth: 84, Air: 54, Water: 86 },
    Air: { Fire: 88, Earth: 54, Air: 83, Water: 57 },
    Water: { Fire: 55, Earth: 86, Air: 57, Water: 85 },
  };
  const ea = DEMO.elementOf(a), eb = DEMO.elementOf(b);
  const ia = DEMO.signs.findIndex((x) => x.key === a), ib = DEMO.signs.findIndex((x) => x.key === b);
  let d = Math.abs(ia - ib); d = Math.min(d, 12 - d);
  const aspect = [80, 58, 90, 52, 92, 60, 68][d];
  const base = aff[ea][eb] * 0.55 + aspect * 0.45;
  const clamp = (n) => Math.max(35, Math.min(98, Math.round(n)));
  return {
    love: clamp(base + (ea === eb ? 4 : 0)),
    friendship: clamp(base + (ea === 'Air' || eb === 'Air' ? 6 : 0)),
    trust: clamp(base + (ea === 'Earth' || eb === 'Earth' ? 5 : 0)),
    communication: clamp(base + ((ea === 'Air' && eb === 'Air') ? 8 : 0)),
    values: clamp(base + (ea === eb ? 5 : 0)),
  };
};
