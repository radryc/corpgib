import { describe, expect, it } from 'vitest';
import { parseTranslationResponse } from '../services/parser';

describe('parseTranslationResponse', () => {
  it('parses valid raw JSON', () => {
    const result = parseTranslationResponse(
      JSON.stringify({
        translation: 'Just build the feature.',
        score: 88,
        verdict: '88% — Synergy Overload',
        triggers: ['synergize', 'north star'],
      })
    );

    expect(result).toEqual({
      translation: 'Just build the feature.',
      score: 88,
      verdict: '88% — Synergy Overload',
      triggers: ['synergize', 'north star'],
    });
  });

  it('strips markdown code fences before parsing', () => {
    const result = parseTranslationResponse(`\`\`\`json
{
  "translation": "We are cutting costs.",
  "score": 92,
  "verdict": "92% — Spin Doctor",
  "triggers": ["right-sizing"]
}
\`\`\``);

    expect(result.translation).toBe('We are cutting costs.');
    expect(result.score).toBe(92);
    expect(result.triggers).toEqual(['right-sizing']);
  });

  it('extracts JSON wrapped in surrounding prose', () => {
    const result = parseTranslationResponse(
      'Here is your JSON output:\n{"translation":"Do it today.","score":70,"verdict":"70% — Mild Fluff","triggers":["touchpoint"]}\nHope that helps!'
    );

    expect(result.translation).toBe('Do it today.');
    expect(result.score).toBe(70);
  });

  it('clamps out-of-range scores and caps triggers at 6', () => {
    const result = parseTranslationResponse(
      JSON.stringify({
        translation: 'Work harder.',
        score: 250,
        triggers: ['a', 'b', 'c', 'd', 'e', 'f', 'g', ''],
      })
    );

    expect(result.score).toBe(100);
    expect(result.verdict).toBe('100%');
    expect(result.triggers).toEqual(['a', 'b', 'c', 'd', 'e', 'f']);

    const low = parseTranslationResponse(
      JSON.stringify({ translation: 'Hello', score: 1 })
    );
    expect(low.score).toBe(5);
  });

  it('throws when translation is missing or empty', () => {
    expect(() =>
      parseTranslationResponse(JSON.stringify({ score: 50, verdict: '50%' }))
    ).toThrow(/missing a valid "translation"/i);

    expect(() =>
      parseTranslationResponse(JSON.stringify({ translation: '   ' }))
    ).toThrow(/missing a valid "translation"/i);
  });
});
