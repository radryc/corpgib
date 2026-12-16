import { afterEach, describe, expect, it, vi } from 'vitest';
import { getDefaultSettings } from '../services/storage';
import { AIProviderError, translateText } from '../services/aiClient';

describe('aiClient', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('sends Gemini requests with x-goog-api-key header and responseSchema', async () => {
    const mockFetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          candidates: [
            {
              content: {
                parts: [
                  {
                    text: JSON.stringify({
                      translation: 'We need to talk later.',
                      score: 80,
                      verdict: '80% — Mild Jargon',
                      triggers: ['circle back'],
                    }),
                  },
                ],
              },
            },
          ],
        }),
        { status: 200 }
      )
    );
    vi.stubGlobal('fetch', mockFetch);

    const settings = getDefaultSettings();
    settings.provider = 'gemini';
    settings.models.gemini = 'gemini-3.5-flash-lite';
    settings.apiKeys.gemini = 'test-gemini-key';

    const res = await translateText(
      "Let's circle back.",
      'gibberish_to_blunt',
      2,
      settings
    );

    expect(res.translation).toBe('We need to talk later.');
    expect(mockFetch).toHaveBeenCalledTimes(1);

    const [url, init] = mockFetch.mock.calls[0];
    expect(url).toBe(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent'
    );
    expect((init.headers as Record<string, string>)['x-goog-api-key']).toBe(
      'test-gemini-key'
    );

    const body = JSON.parse(init.body as string);
    expect(body.generationConfig.responseMimeType).toBe('application/json');
    expect(body.generationConfig.responseSchema.required).toEqual([
      'translation',
      'score',
      'verdict',
      'triggers',
    ]);
  });

  it('sends OpenAI requests with Bearer token and json_object response_format', async () => {
    const mockFetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  translation: 'Stop emailing me.',
                  score: 90,
                  verdict: '90% — Brutal',
                  triggers: ['ping'],
                }),
              },
            },
          ],
        }),
        { status: 200 }
      )
    );
    vi.stubGlobal('fetch', mockFetch);

    const settings = getDefaultSettings();
    settings.provider = 'openai';
    settings.models.openai = 'gpt-6-luna';
    settings.apiKeys.openai = 'sk-test-openai';

    const res = await translateText(
      'Quick ping',
      'gibberish_to_blunt',
      3,
      settings
    );

    expect(res.translation).toBe('Stop emailing me.');
    const [url, init] = mockFetch.mock.calls[0];
    expect(url).toBe('https://api.openai.com/v1/chat/completions');
    expect((init.headers as Record<string, string>).Authorization).toBe(
      'Bearer sk-test-openai'
    );
    const body = JSON.parse(init.body as string);
    expect(body.response_format).toEqual({ type: 'json_object' });
  });

  it('sends Anthropic requests with required browser-access headers', async () => {
    const mockFetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                translation: 'Warmly, read the doc.',
                score: 95,
                verdict: '95% — Toxic Smile',
                triggers: ['Warmly,'],
              }),
            },
          ],
        }),
        { status: 200 }
      )
    );
    vi.stubGlobal('fetch', mockFetch);

    const settings = getDefaultSettings();
    settings.provider = 'anthropic';
    settings.apiKeys.anthropic = 'sk-ant-test';

    const res = await translateText(
      'Read the doc',
      'passive_aggressive',
      2,
      settings
    );

    expect(res.translation).toBe('Warmly, read the doc.');
    const [url, init] = mockFetch.mock.calls[0];
    expect(url).toBe('https://api.anthropic.com/v1/messages');
    const headers = init.headers as Record<string, string>;
    expect(headers['x-api-key']).toBe('sk-ant-test');
    expect(headers['anthropic-dangerous-direct-browser-access']).toBe('true');
    expect(headers['anthropic-version']).toBe('2023-06-01');
  });

  it('supports Custom/Local OpenAI-compatible endpoints without an API key', async () => {
    const mockFetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  translation: 'No budget left.',
                  score: 85,
                  verdict: '85% — Honest',
                  triggers: ['bandwidth'],
                }),
              },
            },
          ],
        }),
        { status: 200 }
      )
    );
    vi.stubGlobal('fetch', mockFetch);

    const settings = getDefaultSettings();
    settings.provider = 'custom';
    settings.customBaseUrl = 'http://localhost:11434/v1/';
    settings.apiKeys.custom = '';

    const res = await translateText(
      'Bandwidth check',
      'gibberish_to_blunt',
      1,
      settings
    );

    expect(res.translation).toBe('No budget left.');
    const [url, init] = mockFetch.mock.calls[0];
    expect(url).toBe('http://localhost:11434/v1/chat/completions');
    expect((init.headers as Record<string, string>).Authorization).toBeUndefined();
  });

  it('sends Mistral AI requests to https://api.mistral.ai/v1/chat/completions with json_object response_format', async () => {
    const mockFetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  translation: 'We need more money.',
                  score: 84,
                  verdict: '84% — Corporate Spin',
                  triggers: ['bandwidth'],
                }),
              },
            },
          ],
        }),
        { status: 200 }
      )
    );
    vi.stubGlobal('fetch', mockFetch);

    const settings = getDefaultSettings();
    settings.provider = 'mistral';
    settings.models.mistral = 'mistral-small-latest';
    settings.apiKeys.mistral = 'mistral-secret-key';

    const res = await translateText(
      'Bandwidth check',
      'gibberish_to_blunt',
      3,
      settings
    );

    expect(res.translation).toBe('We need more money.');
    const [url, init] = mockFetch.mock.calls[0];
    expect(url).toBe('https://api.mistral.ai/v1/chat/completions');
    expect((init.headers as Record<string, string>).Authorization).toBe(
      'Bearer mistral-secret-key'
    );
    const body = JSON.parse(init.body as string);
    expect(body.model).toBe('mistral-small-latest');
    expect(body.response_format).toEqual({ type: 'json_object' });
  });

  it('sends DeepSeek requests to https://api.deepseek.com/chat/completions with json_object for deepseek-flash and without for deepseek-v4-pro', async () => {
    const mockFetch = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    translation: 'Skip the meeting.',
                    score: 82,
                    verdict: '82% — Meeting Bloat',
                    triggers: ['touch base'],
                  }),
                },
              },
            ],
          }),
          { status: 200 }
        )
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    translation: 'No more meetings.',
                    score: 90,
                    verdict: '90% — Pure Fluff',
                    triggers: ['sync'],
                  }),
                },
              },
            ],
          }),
          { status: 200 }
        )
      );
    vi.stubGlobal('fetch', mockFetch);

    const settings = getDefaultSettings();
    settings.provider = 'deepseek';
    settings.models.deepseek = 'deepseek-flash';
    settings.apiKeys.deepseek = 'sk-deepseek-test';

    const chatRes = await translateText(
      'Let us touch base.',
      'gibberish_to_blunt',
      3,
      settings
    );
    expect(chatRes.translation).toBe('Skip the meeting.');

    const [chatUrl, chatInit] = mockFetch.mock.calls[0];
    expect(chatUrl).toBe('https://api.deepseek.com/chat/completions');
    expect((chatInit.headers as Record<string, string>).Authorization).toBe(
      'Bearer sk-deepseek-test'
    );
    expect(JSON.parse(chatInit.body as string).response_format).toEqual({
      type: 'json_object',
    });

    settings.models.deepseek = 'deepseek-v4-pro';
    const reasonerRes = await translateText(
      'Sync later.',
      'gibberish_to_blunt',
      3,
      settings
    );
    expect(reasonerRes.translation).toBe('No more meetings.');

    const [reasonerUrl, reasonerInit] = mockFetch.mock.calls[1];
    expect(reasonerUrl).toBe('https://api.deepseek.com/chat/completions');
    expect(
      JSON.parse(reasonerInit.body as string).response_format
    ).toBeUndefined();
  });

  it('fails immediately without retrying on 401 authentication errors', async () => {
    const mockFetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({ error: { message: 'Incorrect API key provided' } }),
        { status: 401 }
      )
    );
    vi.stubGlobal('fetch', mockFetch);

    const settings = getDefaultSettings();
    settings.provider = 'openai';
    settings.apiKeys.openai = 'bad-key';

    await expect(
      translateText('Hello', 'gibberish_to_blunt', 2, settings)
    ).rejects.toThrow(AIProviderError);

    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it('retries 429 rate-limit responses and succeeds when subsequent attempt succeeds', async () => {
    vi.useFakeTimers();
    const mockFetch = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ error: { message: 'Rate limited' } }), {
          status: 429,
        })
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    translation: 'Recovered translation.',
                    score: 72,
                    verdict: '72% — Moderate Spin',
                    triggers: ['pivot'],
                  }),
                },
              },
            ],
          }),
          { status: 200 }
        )
      );
    vi.stubGlobal('fetch', mockFetch);

    const settings = getDefaultSettings();
    settings.provider = 'openai';
    settings.apiKeys.openai = 'sk-valid';

    const promise = translateText(
      'Strategic pivot',
      'gibberish_to_blunt',
      2,
      settings
    );
    await vi.runAllTimersAsync();
    const result = await promise;

    expect(result.translation).toBe('Recovered translation.');
    expect(mockFetch).toHaveBeenCalledTimes(2);
    vi.useRealTimers();
  });
});
