// 12 种报告的生成 prompt 集中管理。每种报告定义：
// - 段落结构（sections）：小标题 + 该段要写什么，保证"分段卡片式"呈现
// - focus：这篇报告的核心目标，写进 system 引导模型
// 想调整某类报告的措辞或结构，只改这里。
import { CONTENT_GUARDRAILS } from './types'

export interface SectionSpec {
  key: string
  en: string   // 英文小标题（前端按 locale  PR 本地化时可用，这里先给英文）
  hint: string // 告诉模型这一段写什么
}

export interface ReportPromptSpec {
  focus: string
  sections: SectionSpec[]
}

const SPECS: Record<string, ReportPromptSpec> = {
  'soulmate-portrait': {
    focus: 'Describe the qualities the person tends to seek in a partner and how to nurture lasting closeness. Warm, non-deterministic.',
    sections: [
      { key: 'core', en: 'Core longings', hint: 'What kind of connection tends to matter most to this person.' },
      { key: 'qualities', en: 'Qualities you are drawn to', hint: 'Recurring traits in people they feel close to.' },
      { key: 'patterns', en: 'Patterns worth noticing', hint: 'Gentle observation of recurring dynamics, never blame.' },
      { key: 'nurture', en: 'Nurturing closeness', hint: 'Practical, actionable ways to build lasting intimacy.' },
      { key: 'closing', en: 'A note to yourself', hint: 'A warm closing reflection.' },
    ],
  },
  'compatibility-reading': {
    focus: 'Explore how two people complement each other and where patience helps. Never declare a match "good" or "bad".',
    sections: [
      { key: 'overview', en: 'The overall picture', hint: 'How these two energies tend to interact.' },
      { key: 'strengths', en: 'Where you naturally align', hint: 'Shared strengths and easy flow.' },
      { key: 'growth', en: 'Where patience helps', hint: 'Differences that can become strengths with care.' },
      { key: 'communication', en: 'Communication tips', hint: 'One or two concrete, kind communication suggestions.' },
      { key: 'closing', en: 'Growing together', hint: 'An encouraging, non-deterministic close.' },
    ],
  },
  'ex-insight-tarot': {
    focus: 'Use a tarot spread to reflect on a past relationship: lessons and what to carry forward. No predictions about reconciliation.',
    sections: [
      { key: 'spread', en: 'The cards drawn', hint: 'Name 3 cards and what each illuminates.' },
      { key: 'lesson', en: 'What it taught you', hint: 'A gentle insight gained from the connection.' },
      { key: 'release', en: 'What to release', hint: 'What can be set down with kindness.' },
      { key: 'carry', en: 'What to carry forward', hint: 'Strengths or learnings that remain useful.' },
    ],
  },
  'love-triangle-tarot': {
    focus: 'Use a tarot spread to bring clarity to complicated feelings involving three people. Non-judgmental, no telling them what to do.',
    sections: [
      { key: 'spread', en: 'The spread', hint: 'Name cards for each position and their meaning.' },
      { key: 'self', en: 'Your own heart', hint: 'Reflect on the persons own needs and feelings.' },
      { key: 'dynamics', en: 'The dynamics at play', hint: 'Observe without blame or taking sides.' },
      { key: 'clarity', en: 'Finding clarity', hint: 'A gentle question to sit with, not an instruction.' },
    ],
  },
  'true-compatibility-tarot': {
    focus: 'Use tarot to look beneath the surface of a connection and explore what would make it genuinely work. No verdicts.',
    sections: [
      { key: 'surface', en: 'The surface story', hint: 'How the connection appears on the outside.' },
      { key: 'depths', en: 'Beneath the surface', hint: 'Deeper needs and unspoken dynamics.' },
      { key: 'potential', en: 'What could work', hint: 'Conditions that support genuine closeness.' },
      { key: 'invitation', en: 'An invitation', hint: 'A reflective question or gentle next step.' },
    ],
  },
  'heartbreak-healing-tarot': {
    focus: 'A compassionate tarot reading for processing heartbreak. Focus on healing and restore. Never medical or clinical language.',
    sections: [
      { key: 'acknowledge', en: 'Acknowledging the pain', hint: 'Validate feelings with warmth.' },
      { key: 'cards', en: 'What the cards offer', hint: 'Name 3 cards and their gentle message.' },
      { key: 'restore', en: 'Restoring your footing', hint: 'Small, gentle self-care steps.' },
      { key: 'forward', en: 'Looking forward', hint: 'A soft, hopeful close.' },
    ],
  },
  'natal-chart': {
    focus: 'Introduce sun, moon and rising signs together in an accessible way. Educational and warm, grounded, not fatalistic.',
    sections: [
      { key: 'sun', en: 'Your Sun', hint: 'Core identity and vitality, described gently.' },
      { key: 'moon', en: 'Your Moon', hint: 'Inner emotional world and needs.' },
      { key: 'rising', en: 'Your Rising', hint: 'How others may first perceive you.' },
      { key: 'together', en: 'The three together', hint: 'How these layers combine in one person.' },
      { key: 'grow', en: 'Ways to grow', hint: 'Practical, actionable reflections.' },
    ],
  },
  'chart-map': {
    focus: 'Explore how different places might colour a persons energy. Speculative and gentle, never claiming a place will change ones life.',
    sections: [
      { key: 'intro', en: 'About place and energy', hint: 'Introduce the idea lightly as reflection.' },
      { key: 'regions', en: 'Places that may energize', hint: 'Describe tendencies, not certainties.' },
      { key: 'quiet', en: 'Places for quiet', hint: 'Where one might feel more inward.' },
      { key: 'reflection', en: 'How to use this', hint: 'Ground it as a lens for reflection, not a decision rule.' },
    ],
  },
  numerology: {
    focus: 'Explore themes from a birth date through numerology. Treat as a reflective framework, not a fixed destiny.',
    sections: [
      { key: 'path', en: 'Your life path number', hint: 'Explain the number and how it is derived.' },
      { key: 'themes', en: 'Recurring themes', hint: 'Themes this number tends to highlight.' },
      { key: 'gifts', en: 'Natural gifts', hint: 'Strengths associated with the number.' },
      { key: 'practice', en: 'A practice to try', hint: 'A small, concrete reflection exercise.' },
    ],
  },
  'annual-forecast': {
    focus: 'Explore the year ahead through major astrological transits. Frame as themes and possibilities, never specific predictions.',
    sections: [
      { key: 'overview', en: 'The year at a glance', hint: 'Overall theme for the year.' },
      { key: 'major', en: 'Major transits', hint: 'One or two significant planetary themes.' },
      { key: 'areas', en: 'Areas of focus', hint: 'Life areas likely to be highlighted.' },
      { key: 'timing', en: 'Rhythms of the year', hint: 'A sense of pacing, not exact dates.' },
      { key: 'closing', en: 'Walking into the year', hint: 'A grounded, encouraging close.' },
    ],
  },
  'yes-no-tarot': {
    focus: 'A focused tarot draw for a specific question. Offer perspective rather than a blunt yes/no verdict.',
    sections: [
      { key: 'question', en: 'Your question', hint: 'Restate theusers question with care.' },
      { key: 'cards', en: 'The cards', hint: 'Name 3 cards and meanings.' },
      { key: 'answer', en: 'The reading', hint: 'Offer a nuanced perspective rather than a absolute ruling.' },
      { key: 'next', en: 'A gentle next step', hint: 'One reflective action.' },
    ],
  },
  'past-present-future': {
    focus: 'A three-card tarot story: past, present and possible future. Emphasize that the future is fluid.',
    sections: [
      { key: 'past', en: 'The past', hint: 'A card and what it says about what shaped them.' },
      { key: 'present', en: 'The present', hint: 'A card and the current moment.' },
      { key: 'future', en: 'The possible future', hint: 'A card framed as a possibility, not a fixed outcome.' },
      { key: 'thread', en: 'The thread between them', hint: 'A warm, connecting reflection.' },
    ],
  },
}

const FALLBACK: ReportPromptSpec = {
  focus: 'A gentle, structured written report.',
  sections: [
    { key: 'intro', en: 'Introduction', hint: 'Warm opening.' },
    { key: 'body', en: 'The reading', hint: 'Main reflective content.' },
    { key: 'closing', en: 'Closing', hint: 'Encouraging close.' },
  ],
}

export function getReportPromptSpec(slug: string): ReportPromptSpec {
  return SPECS[slug] || FALLBACK
}

export function reportSystemPrompt(focus: string): string {
  return `You are a gentle, thoughtful writer for a global astrology and tarot audience.
This report focuses on: ${focus}
${CONTENT_GUARDRAILS}
Write each section 150-300 words. Make sections distinct and specific.
Return ONLY valid JSON matching the requested schema. No markdown, no code fences.`
}

export function reportUserPrompt(opts: {
  localeName: string
  sunSign: string
  birthInfo: string
  question: string
  sections: SectionSpec[]
}): string {
  const structure = opts.sections
    .map((s) => `- key "${s.key}": about "${s.en}". ${s.hint}`)
    .join('\n')
  return `Write this report in ${opts.localeName}.
Subject: ${opts.sunSign}. ${opts.birthInfo}
${opts.question ? `The person asks: "${opts.question}"` : ''}

Produce a JSON object with a "sections" array of exactly ${opts.sections.length} objects, one per key below, in this order:
${structure}

Each object has "key" (exact key above), "heading" (a short title in ${opts.localeName}) and "body" (the paragraph in ${opts.localeName}).
Also include "disclaimer" (one short line in ${opts.localeName}, the entertainment-only note).`
}
