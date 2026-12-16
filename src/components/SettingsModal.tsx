import React, { useEffect, useState } from 'react';
import { PROVIDER_LIST, PROVIDERS } from '../data/providers';
import { testProviderConnection } from '../services/aiClient';
import type { AISettings, ProviderId } from '../types/translator';
import {
  CheckIcon,
  CloseIcon,
  ExternalLinkIcon,
  EyeIcon,
  EyeOffIcon,
  KeyIcon,
  WarningIcon,
} from './Icons';

interface SettingsModalProps {
  isOpen: boolean;
  settings: AISettings;
  onClose: () => void;
  onSave: (nextSettings: AISettings) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  settings,
  onClose,
  onSave,
}) => {
  const [draft, setDraft] = useState<AISettings>(settings);
  const [showKey, setShowKey] = useState(false);
  const [useCustomModel, setUseCustomModel] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setDraft(settings);
    setShowKey(false);
    setTestResult(null);

    const def = PROVIDERS[settings.provider];
    const currentModel = settings.models[settings.provider] || def.defaultModel;
    const isPresetModel = def.models.some((m) => m.id === currentModel);
    setUseCustomModel(!isPresetModel);
  }, [isOpen, settings]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const activeProvider = PROVIDERS[draft.provider];
  const currentModel =
    draft.models[draft.provider] ?? activeProvider.defaultModel;
  const currentKey = draft.apiKeys[draft.provider] ?? '';

  const handleSelectProvider = (providerId: ProviderId) => {
    const def = PROVIDERS[providerId];
    const modelForProvider = draft.models[providerId] || def.defaultModel;
    const isPresetModel = def.models.some((m) => m.id === modelForProvider);

    setDraft((prev) => ({ ...prev, provider: providerId }));
    setUseCustomModel(!isPresetModel);
    setShowKey(false);
    setTestResult(null);
  };

  const handleModelChange = (value: string) => {
    setDraft((prev) => ({
      ...prev,
      models: {
        ...prev.models,
        [prev.provider]: value,
      },
    }));
    setTestResult(null);
  };

  const handleKeyChange = (value: string) => {
    setDraft((prev) => ({
      ...prev,
      apiKeys: {
        ...prev.apiKeys,
        [prev.provider]: value,
      },
    }));
    setTestResult(null);
  };

  const handleTestConnection = async () => {
    setIsTesting(true);
    setTestResult(null);
    const result = await testProviderConnection(draft);
    setIsTesting(false);
    setTestResult({ ok: result.ok, message: result.message });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(draft);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="ai-settings-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90vh] flex flex-col bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
      >
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/70 dark:bg-slate-900">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <KeyIcon className="w-4 h-4" />
            </div>
            <div>
              <h2
                id="ai-settings-title"
                className="text-base font-bold text-slate-900 dark:text-slate-100"
              >
                AI Provider &amp; API Key Settings
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Choose your AI backend, model, and bring your own API key
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto p-5 space-y-5"
        >
          {/* Provider Grid */}
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              AI Provider
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {PROVIDER_LIST.map((provider) => {
                const isSelected = draft.provider === provider.id;
                const hasKey = Boolean((draft.apiKeys[provider.id] || '').trim());
                return (
                  <button
                    key={provider.id}
                    type="button"
                    onClick={() => handleSelectProvider(provider.id)}
                    className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-50/80 dark:bg-indigo-950/60 border-indigo-500 ring-2 ring-indigo-500/20'
                        : 'bg-white dark:bg-slate-950/50 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span
                        className={`text-sm font-bold ${
                          isSelected
                            ? 'text-indigo-700 dark:text-indigo-300'
                            : 'text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {provider.name}
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        {provider.recommended && (
                          <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-indigo-100 text-indigo-700 dark:bg-indigo-900/70 dark:text-indigo-300">
                            Recommended
                          </span>
                        )}
                        {hasKey && (
                          <span
                            title="API key saved for this provider"
                            className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                          >
                            Key set
                          </span>
                        )}
                      </div>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                      {provider.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Model Selection */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="ai-model-input"
                className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                Model
              </label>
              <button
                type="button"
                onClick={() => setUseCustomModel((prev) => !prev)}
                className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                {useCustomModel ? 'Choose from presets' : 'Enter custom model ID'}
              </button>
            </div>

            {useCustomModel ? (
              <input
                id="ai-model-input"
                type="text"
                value={currentModel}
                onChange={(e) => handleModelChange(e.target.value)}
                placeholder={activeProvider.defaultModel}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500"
              />
            ) : (
              <select
                id="ai-model-input"
                value={currentModel}
                onChange={(e) => handleModelChange(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500"
              >
                {activeProvider.models.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Custom Base URL (only for Custom/Local provider) */}
          {activeProvider.supportsCustomBaseUrl && (
            <div className="space-y-2">
              <label
                htmlFor="custom-base-url"
                className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                OpenAI-Compatible Base URL
              </label>
              <input
                id="custom-base-url"
                type="url"
                value={draft.customBaseUrl}
                onChange={(e) => {
                  setDraft((prev) => ({ ...prev, customBaseUrl: e.target.value }));
                  setTestResult(null);
                }}
                placeholder={activeProvider.defaultBaseUrl}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500"
              />
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Appends <code className="font-mono">/chat/completions</code>{' '}
                automatically (e.g., <code className="font-mono">http://localhost:11434/v1</code> for Ollama). The hosted CSP allows local endpoints (<code className="font-mono">http://localhost:*</code> / <code className="font-mono">http://127.0.0.1:*</code>) while locking remote requests to the 6 official AI providers.
              </p>
            </div>
          )}

          {/* API Key Input */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="ai-api-key"
                className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                {activeProvider.name} API Key{' '}
                {!activeProvider.requiresApiKey && (
                  <span className="normal-case font-normal text-slate-400">
                    (optional)
                  </span>
                )}
              </label>
              <a
                href={activeProvider.docsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                <span>Get API key</span>
                <ExternalLinkIcon className="w-3 h-3" />
              </a>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <input
                  id="ai-api-key"
                  type={showKey ? 'text' : 'password'}
                  value={currentKey}
                  onChange={(e) => handleKeyChange(e.target.value)}
                  placeholder={activeProvider.keyPlaceholder}
                  autoComplete="off"
                  spellCheck={false}
                  className="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => setShowKey((prev) => !prev)}
                  aria-label={showKey ? 'Hide API key' : 'Show API key'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                >
                  {showKey ? (
                    <EyeOffIcon className="w-4 h-4" />
                  ) : (
                    <EyeIcon className="w-4 h-4" />
                  )}
                </button>
              </div>
              {currentKey && (
                <button
                  type="button"
                  onClick={() => handleKeyChange('')}
                  className="px-3 py-2.5 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-950 border border-rose-200/70 dark:border-rose-800/60 transition-colors cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Persistence & Privacy */}
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 space-y-2">
            <label className="flex items-center gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={draft.rememberKeys}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    rememberKeys: e.target.checked,
                  }))
                }
                className="w-4 h-4 rounded accent-indigo-600 cursor-pointer"
              />
              <span className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300">
                Remember API keys in this browser (localStorage)
              </span>
            </label>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed pl-6.5">
              By default, keys are session-only (<code className="font-mono">sessionStorage</code>) and wiped when you close the browser tab. Requests go directly from your browser to {activeProvider.name}.
            </p>
          </div>

          {/* Connection Test Output */}
          {testResult && (
            <div
              role="status"
              className={`p-3 rounded-xl border text-xs sm:text-sm flex items-start gap-2 ${
                testResult.ok
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-200'
                  : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800/60 text-rose-800 dark:text-rose-200'
              }`}
            >
              {testResult.ok ? (
                <CheckIcon className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <WarningIcon className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
              )}
              <span className="leading-snug">{testResult.message}</span>
            </div>
          )}

          {/* Footer Buttons */}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2.5">
            <button
              type="button"
              onClick={handleTestConnection}
              disabled={isTesting}
              className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:hover:bg-indigo-950 border border-indigo-200/70 dark:border-indigo-800/60 disabled:opacity-50 transition-colors flex items-center gap-2 cursor-pointer"
            >
              {isTesting && (
                <span className="w-3.5 h-3.5 border-2 border-indigo-300 border-t-indigo-600 rounded-full animate-spin" />
              )}
              <span>{isTesting ? 'Testing...' : 'Test Connection'}</span>
            </button>

            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-600/20 transition-all cursor-pointer"
              >
                Save Settings
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
