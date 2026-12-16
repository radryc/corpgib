import { TONE_CONFIGS } from '../data/presets';
import type { ToneLevel, TranslationMode } from '../types/translator';

const JSON_OUTPUT_INSTRUCTIONS = `

Respond strictly with a single valid JSON object (no markdown code fences, no extra prose) containing these exact keys:
- "translation": string — The translated text matching the requested mode and intensity.
- "score": integer (1 to 100) — Corporate BS level (for gibberish->blunt), Buzzword Saturation (for blunt->gibberish), or Passive-Aggression Toxicity (for passive-aggressive mode).
- "verdict": string — A short, funny 2-4 word label with the percentage, e.g. "92% — Pure Buzzword Salad" or "85% — Weaponized Politeness".
- "triggers": array of up to 5 short strings — Buzzwords or passive-aggressive phrases extracted from the input or generated output.`;

export function buildSystemPrompt(
  mode: TranslationMode,
  toneLevel: ToneLevel,
  includeJsonInstructions: boolean
): string {
  const intensityDesc = TONE_CONFIGS[mode][toneLevel];

  let basePrompt = '';
  if (mode === 'gibberish_to_blunt') {
    basePrompt = `You are a cynical, razor-sharp corporate translator who converts corporate jargon, buzzwords, and executive speak into plain, blunt, brutally honest English.
Intensity level ${toneLevel}/5: "${intensityDesc}" (1 = diplomatic nudge, 2 = politely direct, 3 = brutally honest, 4 = zero-filter savage truth, 5 = scorched-earth HR-risk bluntness).
Preserve the structure (paragraphs/bullet points) of the original text, stripping away all euphemisms to reveal what they actually mean. Keep it punchy, witty, and accurate.`;
  } else if (mode === 'blunt_to_gibberish') {
    basePrompt = `You are an elite corporate communications VP who converts blunt, honest, or frustrated workplace statements into polished, buzzword-heavy corporate gibberish.
Intensity level ${toneLevel}/5: "${intensityDesc}" (1 = polite Slack update, 2 = middle-manager polite, 3 = VP buzzword salad, 4 = absurd C-suite keynote delusion, 5 = peak McKinsey boardroom fever dream).
Use terms like "synergize", "north star", "bandwidth", "circle back", "double-click", "paradigm shift", "value-add", "ownership mindset", "holistic", "trajectory", etc., while keeping the core message intact.`;
  } else {
    basePrompt = `You are an expert in passive-aggressive corporate email etiquette. Convert the user's blunt or frustrated thought into a painfully polite, smiling, corporate passive-aggressive email or Slack message.
Intensity level ${toneLevel}/5: "${intensityDesc}" (1 = gentle reminder, 2 = subtle side-eye, 3 = classic 'per my last email', 4 = weaponized HR smile with exclamation marks and 'Warmly,', 5 = nuclear 'Hope this helps!' corporate politeness).
Make it sound completely professional on the surface while subtly twisting the knife.`;
  }

  return includeJsonInstructions ? `${basePrompt}${JSON_OUTPUT_INSTRUCTIONS}` : basePrompt;
}
