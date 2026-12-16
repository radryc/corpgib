import { PROVIDER_LIST, PROVIDERS } from '../data/providers';
import type { AISettings, ProviderId, Theme } from '../types/translator';

export const SETTINGS_STORAGE_KEY = 'synergy_ai_settings_v1';
export const KEYS_STORAGE_KEY = 'synergy_ai_keys_v1';
export const THEME_STORAGE_KEY = 'synergy_theme';

function isValidProviderId(value: unknown): value is ProviderId {
  return typeof value === 'string' && value in PROVIDERS;
}

function buildDefaultModels(): Record<ProviderId, string> {
  const models = {} as Record<ProviderId, string>;
  for (const def of PROVIDER_LIST) {
    models[def.id] = def.defaultModel;
  }
  return models;
}

function buildEnvKeys(): Record<ProviderId, string> {
  // Never bundle VITE_*_API_KEY values into production builds so hosted assets stay 100% key-free.
  if (!import.meta.env.DEV) {
    return {
      gemini: '',
      openai: '',
      anthropic: '',
      deepseek: '',
      openrouter: '',
      opencode: '',
      custom: '',
    };
  }
  const env = (import.meta.env ?? {}) as Record<string, string | undefined>;
  return {
    gemini: env.VITE_GEMINI_API_KEY?.trim() || '',
    openai: env.VITE_OPENAI_API_KEY?.trim() || '',
    anthropic: env.VITE_ANTHROPIC_API_KEY?.trim() || '',
    deepseek: env.VITE_DEEPSEEK_API_KEY?.trim() || '',
    openrouter: env.VITE_OPENROUTER_API_KEY?.trim() || '',
    opencode: env.VITE_OPENCODE_API_KEY?.trim() || '',
    custom: env.VITE_CUSTOM_API_KEY?.trim() || '',
  };
}

export function getDefaultSettings(): AISettings {
  const env = (import.meta.env ?? {}) as Record<string, string | undefined>;
  const envProvider = isValidProviderId(env.VITE_AI_PROVIDER)
    ? env.VITE_AI_PROVIDER
    : 'gemini';

  const models = buildDefaultModels();
  if (env.VITE_AI_MODEL?.trim()) {
    models[envProvider] = env.VITE_AI_MODEL.trim();
  }

  return {
    provider: envProvider,
    models,
    apiKeys: buildEnvKeys(),
    customBaseUrl:
      env.VITE_CUSTOM_BASE_URL?.trim() ||
      PROVIDERS.custom.defaultBaseUrl ||
      'http://localhost:11434/v1',
    rememberKeys: false,
  };
}

function safeParseJson<T>(raw: string | null): Partial<T> | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Partial<T>;
    }
  } catch {
    // Ignore malformed storage values
  }
  return null;
}

function mergeRecord(
  base: Record<ProviderId, string>,
  override?: Partial<Record<ProviderId, unknown>>
): Record<ProviderId, string> {
  const result = { ...base };
  if (!override) return result;
  for (const def of PROVIDER_LIST) {
    const val = override[def.id];
    if (typeof val === 'string' && val.trim()) {
      result[def.id] = val.trim();
    }
  }
  return result;
}

export function loadSettings(): AISettings {
  const defaults = getDefaultSettings();

  if (typeof window === 'undefined') {
    return defaults;
  }

  const storedConfig = safeParseJson<{
    provider?: unknown;
    models?: Partial<Record<ProviderId, unknown>>;
    customBaseUrl?: unknown;
    rememberKeys?: unknown;
  }>(window.localStorage.getItem(SETTINGS_STORAGE_KEY));

  const provider = isValidProviderId(storedConfig?.provider)
    ? storedConfig.provider
    : defaults.provider;

  const rememberKeys =
    typeof storedConfig?.rememberKeys === 'boolean'
      ? storedConfig.rememberKeys
      : defaults.rememberKeys;

  const models = mergeRecord(defaults.models, storedConfig?.models);
  const DEPRECATED_MODELS: Partial<Record<ProviderId, Set<string>>> = {
    gemini: new Set(['gemini-2.5-flash', 'gemini-2.5-pro', 'gemini-2.0-flash']),
    openai: new Set([
      'gpt-4o-mini',
      'gpt-4o',
      'gpt-4.1-mini',
      'gpt-4.1',
      'o4-mini',
      'gpt-5',
      'gpt-5-mini',
    ]),
    anthropic: new Set([
      'claude-sonnet-4-20250514',
      'claude-3-7-sonnet-latest',
      'claude-3-5-haiku-latest',
    ]),
    deepseek: new Set(['deepseek-chat', 'deepseek-reasoner']),
    openrouter: new Set([
      'google/gemini-2.5-flash',
      'openai/gpt-4o-mini',
      'anthropic/claude-sonnet-4',
      'meta-llama/llama-3.3-70b-instruct',
    ]),
  };
  for (const def of PROVIDER_LIST) {
    if (DEPRECATED_MODELS[def.id]?.has(models[def.id])) {
      models[def.id] = def.defaultModel;
    }
  }

  const customBaseUrl =
    typeof storedConfig?.customBaseUrl === 'string' && storedConfig.customBaseUrl.trim()
      ? storedConfig.customBaseUrl.trim()
      : defaults.customBaseUrl;

  const keySource = rememberKeys
    ? window.localStorage.getItem(KEYS_STORAGE_KEY)
    : window.sessionStorage.getItem(KEYS_STORAGE_KEY);

  const storedKeys = safeParseJson<Partial<Record<ProviderId, unknown>>>(keySource);
  const apiKeys = mergeRecord(defaults.apiKeys, storedKeys ?? undefined);

  return {
    provider,
    models,
    apiKeys,
    customBaseUrl,
    rememberKeys,
  };
}

export function saveSettings(settings: AISettings): void {
  if (typeof window === 'undefined') return;

  const configPayload = {
    provider: settings.provider,
    models: settings.models,
    customBaseUrl: settings.customBaseUrl.trim(),
    rememberKeys: settings.rememberKeys,
  };
  window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(configPayload));

  const sanitizedKeys = {} as Record<ProviderId, string>;
  for (const def of PROVIDER_LIST) {
    sanitizedKeys[def.id] = (settings.apiKeys[def.id] || '').trim();
  }

  if (settings.rememberKeys) {
    window.localStorage.setItem(KEYS_STORAGE_KEY, JSON.stringify(sanitizedKeys));
    window.sessionStorage.removeItem(KEYS_STORAGE_KEY);
  } else {
    window.localStorage.removeItem(KEYS_STORAGE_KEY);
    window.sessionStorage.setItem(KEYS_STORAGE_KEY, JSON.stringify(sanitizedKeys));
  }
}

export function clearStoredKeys(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(KEYS_STORAGE_KEY);
  window.sessionStorage.removeItem(KEYS_STORAGE_KEY);
}

export function isProviderConfigured(settings: AISettings): boolean {
  const def = PROVIDERS[settings.provider];
  const key = (settings.apiKeys[settings.provider] || '').trim();
  if (key.length > 0) return true;
  if (!def.requiresApiKey) {
    return Boolean(settings.customBaseUrl.trim());
  }
  return false;
}

export function loadTheme(): Theme {
  if (typeof window === 'undefined') return 'light';
  const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
  if (saved === 'dark' || saved === 'light') {
    return saved;
  }
  if (
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  ) {
    return 'dark';
  }
  return 'light';
}

export function saveTheme(theme: Theme): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(THEME_STORAGE_KEY, theme);
}
