import { useCallback, useEffect, useRef, useState } from 'react';
import { Header } from './components/Header';
import { ShieldCheckIcon } from './components/Icons';
import { ModeControls } from './components/ModeControls';
import { PresetBar } from './components/PresetBar';
import { SecurityModal } from './components/SecurityModal';
import { SettingsModal } from './components/SettingsModal';
import { Toast } from './components/Toast';
import { TranslatorWorkspace } from './components/TranslatorWorkspace';
import { LOADING_MESSAGES, PRESETS } from './data/presets';
import { AIProviderError, translateText } from './services/aiClient';
import {
  isProviderConfigured,
  loadSettings,
  loadTheme,
  saveSettings,
  saveTheme,
} from './services/storage';
import type {
  AISettings,
  Preset,
  Theme,
  ToastState,
  ToneLevel,
  TranslationMode,
} from './types/translator';

const INITIAL_PRESET = PRESETS[0];

export function App() {
  const [mode, setMode] = useState<TranslationMode>(INITIAL_PRESET.mode);
  const [toneLevel, setToneLevel] = useState<ToneLevel>(2);
  const [activePresetId, setActivePresetId] = useState<string | null>(
    INITIAL_PRESET.id
  );
  const [inputText, setInputText] = useState<string>(INITIAL_PRESET.input);
  const [outputText, setOutputText] = useState<string>(INITIAL_PRESET.output);
  const [meter, setMeter] = useState({
    score: INITIAL_PRESET.score,
    verdict: INITIAL_PRESET.verdict,
    triggers: INITIAL_PRESET.triggers,
    mode: INITIAL_PRESET.mode,
  });

  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState(LOADING_MESSAGES[0]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isAuthOrKeyError, setIsAuthOrKeyError] = useState(false);

  const [settings, setSettings] = useState<AISettings>(() => loadSettings());
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isSecurityOpen, setIsSecurityOpen] = useState(false);
  const [theme, setTheme] = useState<Theme>(() => loadTheme());
  const [toast, setToast] = useState<ToastState>(null);

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.remove('dark');
      root.classList.add('light');
    }
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      abortControllerRef.current?.abort();
    };
  }, []);

  const showToast = useCallback(
    (message: string, variant: 'success' | 'error' | 'info' = 'success') => {
      setToast({ message, variant });
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
      toastTimerRef.current = setTimeout(() => {
        setToast(null);
      }, 2600);
    },
    []
  );

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleSelectPreset = (preset: Preset) => {
    setMode(preset.mode);
    setActivePresetId(preset.id);
    setInputText(preset.input);
    setOutputText(preset.output);
    setErrorMessage(null);
    setIsAuthOrKeyError(false);
    setMeter({
      score: preset.score,
      verdict: preset.verdict,
      triggers: preset.triggers,
      mode: preset.mode,
    });
  };

  const runTranslation = useCallback(
    async (textToTranslate: string, targetMode: TranslationMode) => {
      const trimmed = textToTranslate.trim();
      if (!trimmed) {
        showToast('Please enter or select some text first!', 'info');
        return;
      }

      if (!isProviderConfigured(settings)) {
        showToast('Please configure an AI provider & API key first.', 'info');
        setIsSettingsOpen(true);
        return;
      }

      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      setLoadingMessage(
        LOADING_MESSAGES[Math.floor(Math.random() * LOADING_MESSAGES.length)]
      );
      setIsLoading(true);
      setErrorMessage(null);
      setIsAuthOrKeyError(false);

      try {
        const result = await translateText(
          trimmed,
          targetMode,
          toneLevel,
          settings,
          controller.signal
        );
        setOutputText(result.translation);
        setMeter({
          score: result.score,
          verdict: result.verdict,
          triggers: result.triggers,
          mode: targetMode,
        });
      } catch (err) {
        if (err instanceof AIProviderError && err.code === 'ABORTED') {
          showToast('Translation cancelled.', 'info');
          return;
        }

        const msg =
          err instanceof Error
            ? err.message
            : 'Oops—looks like our servers hit a bandwidth bottleneck. Please try again!';
        const needsSettings =
          err instanceof AIProviderError &&
          (err.code === 'AUTH_ERROR' || err.code === 'MISSING_KEY');

        setErrorMessage(msg);
        setIsAuthOrKeyError(needsSettings);
        showToast('Translation failed. Check details in output pane.', 'error');
      } finally {
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null;
        }
        setIsLoading(false);
      }
    },
    [settings, toneLevel, showToast]
  );

  const handleTranslate = () => {
    void runTranslation(inputText, mode);
  };

  const handleCancelTranslate = () => {
    abortControllerRef.current?.abort();
  };

  const handleSwap = () => {
    const nextMode: TranslationMode =
      mode === 'gibberish_to_blunt'
        ? 'blunt_to_gibberish'
        : 'gibberish_to_blunt';
    setMode(nextMode);
    setActivePresetId(null);

    const currentOut = outputText.trim();
    if (currentOut) {
      setInputText(currentOut);
      void runTranslation(currentOut, nextMode);
    }
  };

  const handleBounceBack = () => {
    const currentOut = outputText.trim();
    if (!currentOut) {
      showToast('Nothing to bounce back yet!', 'info');
      return;
    }
    setInputText(currentOut);
    setActivePresetId(null);
    showToast('Output moved to input box!');
  };

  const handleCopyOutput = async () => {
    const text = outputText.trim();
    if (!text) {
      showToast('Nothing to copy yet!', 'info');
      return;
    }
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        showToast('Copied translation to clipboard!');
        return;
      }
    } catch {
      // Fallback below
    }

    const tempTextArea = document.createElement('textarea');
    tempTextArea.value = text;
    document.body.appendChild(tempTextArea);
    tempTextArea.select();
    try {
      document.execCommand('copy');
      showToast('Copied translation to clipboard!');
    } catch {
      showToast('Failed to copy text.', 'error');
    }
    document.body.removeChild(tempTextArea);
  };

  const handleSaveSettings = (nextSettings: AISettings) => {
    setSettings(nextSettings);
    saveSettings(nextSettings);
    setErrorMessage(null);
    setIsAuthOrKeyError(false);
    showToast('AI provider settings saved!');
  };

  return (
    <>
      <Header
        settings={settings}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex flex-col gap-6">
        <ModeControls
          mode={mode}
          toneLevel={toneLevel}
          onModeChange={(next) => {
            setMode(next);
            setActivePresetId(null);
          }}
          onToneChange={setToneLevel}
        />

        <PresetBar
          activePresetId={activePresetId}
          onSelectPreset={handleSelectPreset}
        />

        <TranslatorWorkspace
          mode={mode}
          inputText={inputText}
          outputText={outputText}
          meter={meter}
          isLoading={isLoading}
          loadingMessage={loadingMessage}
          errorMessage={errorMessage}
          isAuthOrKeyError={isAuthOrKeyError}
          onInputChange={(val) => {
            setInputText(val);
            setActivePresetId(null);
          }}
          onClearInput={() => {
            setInputText('');
            setActivePresetId(null);
          }}
          onTranslate={handleTranslate}
          onCancelTranslate={handleCancelTranslate}
          onSwap={handleSwap}
          onBounceBack={handleBounceBack}
          onCopyOutput={() => {
            void handleCopyOutput();
          }}
          onOpenSettings={() => setIsSettingsOpen(true)}
        />
      </main>

      <SettingsModal
        isOpen={isSettingsOpen}
        settings={settings}
        onClose={() => setIsSettingsOpen(false)}
        onSave={handleSaveSettings}
      />

      <SecurityModal
        isOpen={isSecurityOpen}
        onClose={() => setIsSecurityOpen(false)}
      />

      <footer className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pb-6 pt-2 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-2">
          <ShieldCheckIcon className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>
            Zero-backend BYOK • Keys stay in your browser and go directly to
            your AI provider
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsSecurityOpen(true)}
            className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
          >
            Verify Security
          </button>
          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
            •
          </span>
          <a
            href={
              typeof __APP_REPO_URL__ !== 'undefined'
                ? __APP_REPO_URL__
                : 'https://github.com/radryc/corpgib'
            }
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-slate-800 dark:hover:text-slate-200 hover:underline"
          >
            GitHub
          </a>
          <a
            href={`${
              typeof __APP_REPO_URL__ !== 'undefined'
                ? __APP_REPO_URL__
                : 'https://github.com/radryc/corpgib'
            }${
              typeof __APP_COMMIT_SHA__ !== 'undefined' &&
              __APP_COMMIT_SHA__ !== 'local'
                ? `/commit/${__APP_COMMIT_SHA__}`
                : ''
            }`}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200"
          >
            {typeof __APP_COMMIT_SHA__ !== 'undefined'
              ? __APP_COMMIT_SHA__
              : 'local'}
          </a>
        </div>
      </footer>

      <Toast toast={toast} />
    </>
  );
}

export default App;
