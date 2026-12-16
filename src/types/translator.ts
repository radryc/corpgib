export type TranslationMode =
  | 'gibberish_to_blunt'
  | 'blunt_to_gibberish'
  | 'passive_aggressive';

export type ToneLevel = 1 | 2 | 3 | 4 | 5;

export interface Preset {
  id: string;
  label: string;
  emoji: string;
  mode: TranslationMode;
  input: string;
  output: string;
  score: number;
  verdict: string;
  triggers: string[];
}

export interface TranslationResult {
  translation: string;
  score: number;
  verdict: string;
  triggers: string[];
}

export type ProviderId =
  | 'gemini'
  | 'openai'
  | 'anthropic'
  | 'deepseek'
  | 'openrouter'
  | 'mistral'
  | 'custom';

export interface ProviderModelOption {
  id: string;
  label: string;
}

export interface ProviderDefinition {
  id: ProviderId;
  name: string;
  shortName: string;
  description: string;
  defaultModel: string;
  models: ProviderModelOption[];
  requiresApiKey: boolean;
  recommended?: boolean;
  supportsCustomBaseUrl?: boolean;
  defaultBaseUrl?: string;
  keyPlaceholder: string;
  docsUrl: string;
  envKeyName: string;
}

export interface AISettings {
  provider: ProviderId;
  models: Record<ProviderId, string>;
  apiKeys: Record<ProviderId, string>;
  customBaseUrl: string;
  rememberKeys: boolean;
}

export type ToastState = {
  message: string;
  variant: 'success' | 'error' | 'info';
} | null;

export type Theme = 'light' | 'dark';
