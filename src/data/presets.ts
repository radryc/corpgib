import type { Preset, ToneLevel, TranslationMode } from '../types/translator';

export const PRESETS: Preset[] = [
  {
    id: 'boring_meeting',
    emoji: '📝',
    label: 'Boring Meeting Summary',
    mode: 'blunt_to_gibberish',
    input:
      "We spent an hour talking in circles about the same project from last month. Nobody agreed on the budget, Bob forgot to finish his slides, and Sarah didn't show up. We decided nothing and scheduled another meeting next Tuesday to talk about it again.",
    output:
      "Executive Sync Recap: We conducted an energizing, high-level alignment session to revisit key strategic pillars from last month's roadmap. While cross-functional stakeholders surfaced rich perspectives around budget optimization, we identified an opportunity to further refine deck readiness and ensure full leadership representation at our next touchpoint. Next Steps: We are proactively scheduling a focused Tuesday deep-dive to crystallize ownership and unlock decisive momentum.",
    score: 93,
    verdict: '93% — Calendar-Inviting Fluff',
    triggers: [
      'high-level alignment',
      'strategic pillars',
      'budget optimization',
      'deck readiness',
      'focused deep-dive',
      'unlock decisive momentum',
    ],
  },
  {
    id: 'q4_delivery',
    emoji: '🚀',
    label: 'Q4 Product Delivery',
    mode: 'gibberish_to_blunt',
    input:
      'To ensure we are moving the needle on our North Star metrics, our Q4 roadmap prioritizes frictionless, end-to-end value delivery. Rather than operating in legacy silos, our cross-functional tiger teams are double-clicking on agile sprint velocity to synergize customer-centric ideation with scalable execution. Let’s circle back offline to unpack the bandwidth required to action these learnings.',
    output:
      'We need to release our product before the end of the year without breaking anything, and we want people to actually buy it. Instead of teams ignoring each other like usual, we are putting a few people together to work faster and build things customers actually want. Let’s talk later to figure out who actually has time to do all this work.',
    score: 94,
    verdict: '94% — Hazard Level',
    triggers: [
      'moving the needle',
      'North Star metrics',
      'tiger teams',
      'double-clicking',
      'synergize',
      'circle back offline',
      'unpack the bandwidth',
    ],
  },
  {
    id: 'friday_ping',
    emoji: '💬',
    label: 'Friday 4:55 PM Slack Ping',
    mode: 'gibberish_to_blunt',
    input:
      'Hey! Quick touchpoint before we wrap for the weekend—wanted to socialize a high-priority pivot from leadership. Do you have bandwidth to take a quick pass at re-architecting the deck so we can hit the ground running Monday at 8 AM? No rush, just whenever you have a breather!',
    output:
      'I’m ruining your Friday evening because upper management changed their minds at the last minute. You have to work all weekend to redo this presentation so I look good in my 8 AM meeting on Monday.',
    score: 88,
    verdict: '88% — Weekend Ruiner',
    triggers: [
      'Quick touchpoint',
      'socialize a pivot',
      'have bandwidth',
      'hit the ground running',
      'No rush',
    ],
  },
  {
    id: 'no_budget',
    emoji: '💸',
    label: 'Do More With Less',
    mode: 'blunt_to_gibberish',
    input:
      "We have zero budget and we aren't hiring anyone else. You have to do the work of three people, figure out the missing requirements yourself, and still finish by Friday.",
    output:
      "We are empowering the team to lean into an entrepreneurial ownership mindset and maximize operational efficiency within our current resource envelope. By thriving in ambiguity and driving scrappy, high-velocity execution, we have an exciting opportunity to unlock 3x value delivery ahead of Friday's milestone.",
    score: 91,
    verdict: '91% — Executive Spin',
    triggers: [
      'ownership mindset',
      'resource envelope',
      'thriving in ambiguity',
      'scrappy execution',
      'unlock 3x value',
    ],
  },
  {
    id: 'per_my_email',
    emoji: '📧',
    label: '"Per My Last Email"',
    mode: 'passive_aggressive',
    input:
      'I already answered this question three days ago. Please actually read the document I attached instead of wasting my time.',
    output:
      "Hi there! Thanks so much for reaching out and keeping this top of mind. Per my last email (re-attached here for your convenience!), I actually outlined those exact details on Tuesday—specifically in section two. Let me know if anything remains unclear once you've had a chance to digest it! Warmly,",
    score: 96,
    verdict: '96% — Weaponized Politeness',
    triggers: [
      'Thanks so much',
      'top of mind',
      'Per my last email',
      'for your convenience!',
      'chance to digest',
      'Warmly,',
    ],
  },
  {
    id: 'layoff_spin',
    emoji: '📉',
    label: '"Right-Sizing" Memo',
    mode: 'gibberish_to_blunt',
    input:
      'After careful strategic evaluation, we are executing a targeted organizational right-sizing to flatten our operational hierarchy, eliminate redundancies, and sharpen our core focus for sustainable long-term profitability.',
    output:
      'Executives miscalculated growth, so we are firing a bunch of people today to cut costs and keep our stock price from dropping.',
    score: 98,
    verdict: '98% — Maximum Corporate Shield',
    triggers: [
      'strategic evaluation',
      'organizational right-sizing',
      'flatten hierarchy',
      'eliminate redundancies',
      'sustainable profitability',
    ],
  },
];

export const TONE_CONFIGS: Record<TranslationMode, Record<ToneLevel, string>> = {
  gibberish_to_blunt: {
    1: 'Diplomatic Nudge',
    2: 'Politely Direct',
    3: 'Brutally Honest',
    4: 'Zero-Filter Savage',
    5: 'Scorched-Earth HR Risk',
  },
  blunt_to_gibberish: {
    1: 'Polite Slack Update',
    2: 'Middle-Manager Polite',
    3: 'VP Buzzword Salad',
    4: 'C-Suite Keynote Delusion',
    5: 'McKinsey Boardroom Fever Dream',
  },
  passive_aggressive: {
    1: 'Gentle Reminder',
    2: 'Subtle Side-Eye',
    3: 'Per My Last Email',
    4: 'Weaponized HR Smile',
    5: 'Nuclear "Hope This Helps!"',
  },
};

export const LOADING_MESSAGES: string[] = [
  'Decompressing corporate buzzwords...',
  'Stripping away middle-management fluff...',
  'Calculating synergy-to-reality ratio...',
  "Translating 'circle back' into actual human speech...",
];
