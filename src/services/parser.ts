import type { TranslationResult } from '../types/translator';

function stripMarkdownFences(input: string): string {
  const trimmed = input.trim();
  const fenceMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  if (fenceMatch && fenceMatch[1]) {
    return fenceMatch[1].trim();
  }
  return trimmed;
}

function tryParseJson(raw: string): unknown {
  const cleaned = stripMarkdownFences(raw);
  try {
    return JSON.parse(cleaned);
  } catch {
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      const slice = cleaned.slice(firstBrace, lastBrace + 1);
      return JSON.parse(slice);
    }
    throw new Error('The AI response did not contain valid JSON.');
  }
}

export function parseTranslationResponse(rawText: string): TranslationResult {
  if (!rawText || !rawText.trim()) {
    throw new Error('The AI returned an empty response.');
  }

  const parsed = tryParseJson(rawText);
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('The AI response JSON was not an object.');
  }

  const record = parsed as Record<string, unknown>;
  const translation =
    typeof record.translation === 'string' ? record.translation.trim() : '';

  if (!translation) {
    throw new Error('The AI response JSON is missing a valid "translation" field.');
  }

  const rawScore = Number(record.score);
  const clampedScore = Number.isFinite(rawScore)
    ? Math.max(5, Math.min(100, Math.round(rawScore)))
    : 75;

  const verdict =
    typeof record.verdict === 'string' && record.verdict.trim()
      ? record.verdict.trim()
      : `${clampedScore}%`;

  const triggers = Array.isArray(record.triggers)
    ? record.triggers
        .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
        .map((item) => item.trim())
        .slice(0, 6)
    : [];

  return {
    translation,
    score: clampedScore,
    verdict,
    triggers,
  };
}
