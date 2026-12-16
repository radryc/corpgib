import { beforeEach, describe, expect, it } from 'vitest';
import {
  clearStoredKeys,
  getDefaultSettings,
  isProviderConfigured,
  KEYS_STORAGE_KEY,
  loadSettings,
  saveSettings,
  SETTINGS_STORAGE_KEY,
} from '../services/storage';

describe('storage service', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('defaults rememberKeys to false and stores keys in sessionStorage by default', () => {
    const defaults = getDefaultSettings();
    expect(defaults.rememberKeys).toBe(false);

    defaults.provider = 'openai';
    defaults.apiKeys.openai = 'sk-default-session';
    saveSettings(defaults);

    expect(localStorage.getItem(KEYS_STORAGE_KEY)).toBeNull();
    expect(sessionStorage.getItem(KEYS_STORAGE_KEY)).toContain(
      'sk-default-session'
    );

    const loaded = loadSettings();
    expect(loaded.rememberKeys).toBe(false);
    expect(loaded.apiKeys.openai).toBe('sk-default-session');
  });

  it('persists provider, models, and per-provider API keys in localStorage when rememberKeys is true', () => {
    const settings = getDefaultSettings();
    settings.provider = 'anthropic';
    settings.models.anthropic = 'claude-opus-5-5';
    settings.apiKeys.gemini = 'gem-123';
    settings.apiKeys.anthropic = 'ant-456';
    settings.rememberKeys = true;

    saveSettings(settings);

    expect(localStorage.getItem(KEYS_STORAGE_KEY)).toContain('ant-456');
    expect(sessionStorage.getItem(KEYS_STORAGE_KEY)).toBeNull();

    const loaded = loadSettings();
    expect(loaded.provider).toBe('anthropic');
    expect(loaded.models.anthropic).toBe('claude-opus-5-5');
    expect(loaded.apiKeys.gemini).toBe('gem-123');
    expect(loaded.apiKeys.anthropic).toBe('ant-456');
  });

  it('moves keys to sessionStorage and removes them from localStorage when rememberKeys is false', () => {
    const settings = getDefaultSettings();
    settings.provider = 'openai';
    settings.apiKeys.openai = 'sk-persisted';
    settings.rememberKeys = true;
    saveSettings(settings);

    expect(localStorage.getItem(KEYS_STORAGE_KEY)).not.toBeNull();

    settings.rememberKeys = false;
    settings.apiKeys.openai = 'sk-session-only';
    saveSettings(settings);

    expect(localStorage.getItem(KEYS_STORAGE_KEY)).toBeNull();
    expect(sessionStorage.getItem(KEYS_STORAGE_KEY)).toContain('sk-session-only');

    const loaded = loadSettings();
    expect(loaded.rememberKeys).toBe(false);
    expect(loaded.apiKeys.openai).toBe('sk-session-only');
  });

  it('clearStoredKeys removes keys from both localStorage and sessionStorage', () => {
    localStorage.setItem(KEYS_STORAGE_KEY, '{"openai":"a"}');
    sessionStorage.setItem(KEYS_STORAGE_KEY, '{"gemini":"b"}');
    clearStoredKeys();

    expect(localStorage.getItem(KEYS_STORAGE_KEY)).toBeNull();
    expect(sessionStorage.getItem(KEYS_STORAGE_KEY)).toBeNull();
  });

  it('isProviderConfigured checks key presence for hosted providers and baseUrl for custom', () => {
    const settings = getDefaultSettings();
    settings.provider = 'openai';
    settings.apiKeys.openai = '';
    expect(isProviderConfigured(settings)).toBe(false);

    settings.apiKeys.openai = 'sk-123';
    expect(isProviderConfigured(settings)).toBe(true);

    settings.provider = 'custom';
    settings.apiKeys.custom = '';
    settings.customBaseUrl = 'http://localhost:11434/v1';
    expect(isProviderConfigured(settings)).toBe(true);
  });

  it('auto-migrates deprecated legacy models in saved settings to current defaults', () => {
    localStorage.setItem(
      SETTINGS_STORAGE_KEY,
      JSON.stringify({
        provider: 'gemini',
        models: {
          gemini: 'gemini-2.5-flash',
          openai: 'gpt-4o-mini',
          anthropic: 'claude-sonnet-4-20250514',
          deepseek: 'deepseek-chat',
          openrouter: 'google/gemini-2.5-flash',
        },
      })
    );

    const loaded = loadSettings();
    expect(loaded.models.gemini).toBe('gemini-3.5-flash-lite');
    expect(loaded.models.openai).toBe('gpt-6-luna');
    expect(loaded.models.anthropic).toBe('claude-sonnet-5-5');
    expect(loaded.models.deepseek).toBe('deepseek-flash');
    expect(loaded.models.openrouter).toBe('openrouter/auto');
  });
});
