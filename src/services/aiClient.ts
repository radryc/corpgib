import { PROVIDERS } from '../data/providers';
import type {
  AISettings,
  ToneLevel,
  TranslationMode,
  TranslationResult,
} from '../types/translator';
import { parseTranslationResponse } from './parser';
import { buildSystemPrompt } from './prompts';

export type AIErrorCode =
  | 'MISSING_KEY'
  | 'AUTH_ERROR'
  | 'RATE_LIMIT'
  | 'NETWORK'
  | 'BAD_RESPONSE'
  | 'ABORTED';

export class AIProviderError extends Error {
  status?: number;
  retryable: boolean;
  code: AIErrorCode;

  constructor(
    message: string,
    options: { status?: number; retryable?: boolean; code: AIErrorCode }
  ) {
    super(message);
    this.name = 'AIProviderError';
    this.status = options.status;
    this.retryable = Boolean(options.retryable);
    this.code = options.code;
  }
}

const RETRYABLE_STATUSES = new Set([429, 500, 502, 503, 504]);

async function extractErrorMessage(response: Response): Promise<string> {
  try {
    const text = await response.text();
    if (!text) return `HTTP ${response.status} ${response.statusText}`.trim();
    try {
      const json = JSON.parse(text) as {
        error?: { message?: string } | string;
        message?: string;
      };
      if (typeof json.error === 'string' && json.error) return json.error;
      if (
        json.error &&
        typeof json.error === 'object' &&
        typeof json.error.message === 'string'
      ) {
        return json.error.message;
      }
      if (typeof json.message === 'string' && json.message) return json.message;
    } catch {
      return text.slice(0, 300);
    }
    return text.slice(0, 300);
  } catch {
    return `HTTP ${response.status}`;
  }
}

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Aborted', 'AbortError'));
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

async function fetchWithRetry(
  url: string,
  init: RequestInit,
  maxRetries = 3
): Promise<Response> {
  let delay = 800;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch(url, init);
      if (response.ok) {
        return response;
      }

      const detail = await extractErrorMessage(response);

      if (response.status === 401 || response.status === 403) {
        throw new AIProviderError(
          `Authentication failed (${response.status}): ${detail}. Check your API key in AI Settings.`,
          { status: response.status, retryable: false, code: 'AUTH_ERROR' }
        );
      }

      if (RETRYABLE_STATUSES.has(response.status) && attempt < maxRetries) {
        await sleep(delay, init.signal ?? undefined);
        delay *= 2;
        continue;
      }

      const code: AIErrorCode =
        response.status === 429 ? 'RATE_LIMIT' : 'BAD_RESPONSE';
      throw new AIProviderError(
        `Provider returned ${response.status}: ${detail}`,
        { status: response.status, retryable: false, code }
      );
    } catch (err) {
      if (err instanceof AIProviderError) {
        throw err;
      }
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw new AIProviderError('Translation request was cancelled.', {
          retryable: false,
          code: 'ABORTED',
        });
      }
      if (err instanceof Error && err.name === 'AbortError') {
        throw new AIProviderError('Translation request was cancelled.', {
          retryable: false,
          code: 'ABORTED',
        });
      }

      if (attempt < maxRetries) {
        await sleep(delay, init.signal ?? undefined);
        delay *= 2;
        continue;
      }

      const message =
        err instanceof Error ? err.message : 'Network request failed';
      throw new AIProviderError(
        `Network error reaching AI provider: ${message}`,
        { retryable: true, code: 'NETWORK' }
      );
    }
  }

  throw new AIProviderError('Request failed after retries.', {
    retryable: false,
    code: 'NETWORK',
  });
}

async function callGemini(
  text: string,
  systemPrompt: string,
  model: string,
  apiKey: string,
  signal?: AbortSignal
): Promise<string> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent`;

  const payload = {
    contents: [{ parts: [{ text }] }],
    systemInstruction: {
      parts: [{ text: systemPrompt }],
    },
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          translation: {
            type: 'STRING',
            description:
              'The translated text matching the requested mode and intensity.',
          },
          score: {
            type: 'INTEGER',
            description:
              'A score from 1 to 100 representing the Corporate BS level (for gibberish->blunt), Buzzword Saturation (for blunt->gibberish), or Passive-Aggression Toxicity (for passive-aggressive mode).',
          },
          verdict: {
            type: 'STRING',
            description:
              "A short, funny 2-4 word label with the percentage, e.g., '92% — Pure Buzzword Salad' or '85% — Weaponized Politeness'.",
          },
          triggers: {
            type: 'ARRAY',
            items: { type: 'STRING' },
            description:
              'Up to 5 short buzzwords or passive-aggressive phrases extracted from the input or generated output.',
          },
        },
        required: ['translation', 'score', 'verdict', 'triggers'],
      },
    },
  };

  const response = await fetchWithRetry(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify(payload),
    signal,
  });

  const data = (await response.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
  };
  const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!raw) {
    throw new AIProviderError('Empty response from Google Gemini.', {
      code: 'BAD_RESPONSE',
    });
  }
  return raw;
}

async function callOpenAICompatible(
  text: string,
  systemPrompt: string,
  settings: AISettings,
  model: string,
  apiKey: string,
  signal?: AbortSignal
): Promise<string> {
  let baseUrl = '';
  if (settings.provider === 'openai') {
    baseUrl = 'https://api.openai.com/v1';
  } else if (settings.provider === 'deepseek') {
    baseUrl = 'https://api.deepseek.com';
  } else if (settings.provider === 'openrouter') {
    baseUrl = 'https://openrouter.ai/api/v1';
  } else if (settings.provider === 'mistral') {
    baseUrl = 'https://api.mistral.ai/v1';
  } else {
    baseUrl = settings.customBaseUrl.trim().replace(/\/+$/, '');
    if (!baseUrl) {
      throw new AIProviderError(
        'Custom Base URL is required for the Custom / Local provider.',
        { code: 'MISSING_KEY' }
      );
    }
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (apiKey) {
    headers.Authorization = `Bearer ${apiKey}`;
  }
  if (settings.provider === 'openrouter') {
    if (typeof window !== 'undefined' && window.location?.origin) {
      headers['HTTP-Referer'] = window.location.origin;
    }
    headers['X-Title'] = 'SynergyTranslate';
  }

  const body: Record<string, unknown> = {
    model,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: text },
    ],
  };

  if (
    settings.provider === 'openai' ||
    settings.provider === 'mistral' ||
    (settings.provider === 'deepseek' && model === 'deepseek-flash')
  ) {
    body.response_format = { type: 'json_object' };
  }

  const response = await fetchWithRetry(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
    signal,
  });

  const data = (await response.json()) as {
    choices?: Array<{
      message?: { content?: string };
    }>;
  };
  const raw = data?.choices?.[0]?.message?.content;
  if (!raw) {
    throw new AIProviderError(
      `Empty response from ${PROVIDERS[settings.provider].name}.`,
      { code: 'BAD_RESPONSE' }
    );
  }
  return raw;
}

async function callAnthropic(
  text: string,
  systemPrompt: string,
  model: string,
  apiKey: string,
  signal?: AbortSignal
): Promise<string> {
  const response = await fetchWithRetry(
    'https://api.anthropic.com/v1/messages',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model,
        max_tokens: 1536,
        system: systemPrompt,
        messages: [{ role: 'user', content: text }],
      }),
      signal,
    }
  );

  const data = (await response.json()) as {
    content?: Array<{ type?: string; text?: string }>;
  };

  const raw = (data?.content || [])
    .filter((block) => block.type === 'text' && typeof block.text === 'string')
    .map((block) => block.text)
    .join('\n')
    .trim();

  if (!raw) {
    throw new AIProviderError('Empty response from Anthropic Claude.', {
      code: 'BAD_RESPONSE',
    });
  }
  return raw;
}

export async function translateText(
  text: string,
  mode: TranslationMode,
  toneLevel: ToneLevel,
  settings: AISettings,
  signal?: AbortSignal
): Promise<TranslationResult> {
  const def = PROVIDERS[settings.provider];
  const apiKey = (settings.apiKeys[settings.provider] || '').trim();
  const model = (settings.models[settings.provider] || def.defaultModel).trim();

  if (def.requiresApiKey && !apiKey) {
    throw new AIProviderError(
      `Missing API key for ${def.name}. Open AI Settings to add your key.`,
      { code: 'MISSING_KEY' }
    );
  }

  const includeJsonInstructions = settings.provider !== 'gemini';
  const systemPrompt = buildSystemPrompt(mode, toneLevel, includeJsonInstructions);

  let rawText: string;
  if (settings.provider === 'gemini') {
    rawText = await callGemini(text, systemPrompt, model, apiKey, signal);
  } else if (settings.provider === 'anthropic') {
    rawText = await callAnthropic(text, systemPrompt, model, apiKey, signal);
  } else {
    rawText = await callOpenAICompatible(
      text,
      systemPrompt,
      settings,
      model,
      apiKey,
      signal
    );
  }

  try {
    return parseTranslationResponse(rawText);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Failed to parse AI response JSON.';
    throw new AIProviderError(message, { code: 'BAD_RESPONSE' });
  }
}

export async function testProviderConnection(
  settings: AISettings,
  signal?: AbortSignal
): Promise<{ ok: boolean; latencyMs: number; message: string }> {
  const start = performance.now();
  try {
    await translateText(
      "Let's circle back offline.",
      'gibberish_to_blunt',
      2,
      settings,
      signal
    );
    const latencyMs = Math.round(performance.now() - start);
    const def = PROVIDERS[settings.provider];
    const model = settings.models[settings.provider] || def.defaultModel;
    return {
      ok: true,
      latencyMs,
      message: `Connected to ${def.name} (${model}) in ${latencyMs}ms.`,
    };
  } catch (err) {
    const latencyMs = Math.round(performance.now() - start);
    const message =
      err instanceof Error ? err.message : 'Connection test failed.';
    return {
      ok: false,
      latencyMs,
      message,
    };
  }
}
