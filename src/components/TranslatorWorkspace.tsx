import React, { useRef, useState } from 'react';
import type { TranslationMode } from '../types/translator';
import {
  BounceBackIcon,
  CopyIcon,
  LightningIcon,
  SwapArrowsIcon,
  TrashIcon,
  WarningIcon,
} from './Icons';

interface MeterState {
  score: number;
  verdict: string;
  triggers: string[];
  mode: TranslationMode;
}

interface TranslatorWorkspaceProps {
  mode: TranslationMode;
  inputText: string;
  outputText: string;
  meter: MeterState;
  isLoading: boolean;
  loadingMessage: string;
  errorMessage: string | null;
  isAuthOrKeyError: boolean;
  onInputChange: (value: string) => void;
  onClearInput: () => void;
  onTranslate: () => void;
  onCancelTranslate: () => void;
  onSwap: () => void;
  onBounceBack: () => void;
  onCopyOutput: () => void;
  onOpenSettings: () => void;
}

const MODE_UI: Record<
  TranslationMode,
  {
    inputBadge: string;
    inputBadgeClass: string;
    outputBadge: string;
    outputBadgeClass: string;
    placeholder: string;
  }
> = {
  gibberish_to_blunt: {
    inputBadge: 'CORPORATE GIBBERISH',
    inputBadgeClass:
      'px-2.5 py-0.5 rounded-md text-xs font-bold bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300',
    outputBadge: 'BLUNT ENGLISH',
    outputBadgeClass:
      'px-2.5 py-0.5 rounded-md text-xs font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
    placeholder:
      'Paste buzzword-heavy corporate emails, memos, or Slack pings here...',
  },
  blunt_to_gibberish: {
    inputBadge: 'BLUNT ENGLISH',
    inputBadgeClass:
      'px-2.5 py-0.5 rounded-md text-xs font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
    outputBadge: 'CORPORATE GIBBERISH',
    outputBadgeClass:
      'px-2.5 py-0.5 rounded-md text-xs font-bold bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300',
    placeholder:
      'Type what you actually want to say (e.g., "This deadline is impossible and nobody knows what they are doing")...',
  },
  passive_aggressive: {
    inputBadge: 'RAW THOUGHT / MESSAGE',
    inputBadgeClass:
      'px-2.5 py-0.5 rounded-md text-xs font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
    outputBadge: 'PASSIVE-AGGRESSIVE EXEC',
    outputBadgeClass:
      'px-2.5 py-0.5 rounded-md text-xs font-bold bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300',
    placeholder:
      'Type your honest frustration to convert it into a smiling, passive-aggressive corporate email...',
  },
};

export const TranslatorWorkspace: React.FC<TranslatorWorkspaceProps> = ({
  mode,
  inputText,
  outputText,
  meter,
  isLoading,
  loadingMessage,
  errorMessage,
  isAuthOrKeyError,
  onInputChange,
  onClearInput,
  onTranslate,
  onCancelTranslate,
  onSwap,
  onBounceBack,
  onCopyOutput,
  onOpenSettings,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [isSpinning, setIsSpinning] = useState(false);

  const ui = MODE_UI[mode];
  const clampedScore = Math.max(5, Math.min(100, meter.score || 75));

  let meterTitle = '📊 Corporate BS Density Detected';
  let meterBarClass =
    'h-full bg-gradient-to-r from-amber-500 via-orange-500 to-rose-600 rounded-full transition-all duration-700 ease-out';

  if (meter.mode === 'blunt_to_gibberish') {
    meterTitle = '👔 Generated Buzzword Saturation';
    meterBarClass =
      'h-full bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-600 rounded-full transition-all duration-700 ease-out';
  } else if (meter.mode === 'passive_aggressive') {
    meterTitle = '🙂 Passive-Aggression Toxicity Level';
    meterBarClass =
      'h-full bg-gradient-to-r from-amber-400 via-rose-500 to-red-600 rounded-full transition-all duration-700 ease-out';
  }

  const handleSwapClick = () => {
    setIsSpinning(true);
    setTimeout(() => setIsSpinning(false), 400);
    onSwap();
  };

  const handleClearClick = () => {
    onClearInput();
    textareaRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      if (!isLoading) {
        onTranslate();
      }
    }
  };

  return (
    <div className="relative grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6 items-stretch flex-1">
      {/* LEFT PANE: INPUT */}
      <div className="flex flex-col bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden transition-all focus-within:ring-2 focus-within:ring-indigo-500/40 focus-within:border-indigo-500">
        {/* Pane Header */}
        <div className="px-4 py-3 bg-slate-50/70 dark:bg-slate-800/40 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span id="inputBadge" className={ui.inputBadgeClass}>
              {ui.inputBadge}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span id="charCount" className="text-xs font-mono text-slate-400">
              {inputText.length} chars
            </span>
            <button
              type="button"
              onClick={handleClearClick}
              title="Clear text"
              aria-label="Clear input text"
              className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-slate-200/50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <TrashIcon className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Textarea */}
        <textarea
          ref={textareaRef}
          id="inputText"
          rows={9}
          value={inputText}
          onChange={(e) => onInputChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={ui.placeholder}
          className="w-full flex-1 p-4 sm:p-5 bg-transparent resize-none focus:outline-none text-sm sm:text-base leading-relaxed placeholder:text-slate-400 dark:placeholder:text-slate-600"
        />

        {/* Pane Footer / Action Bar */}
        <div className="px-4 py-3 bg-slate-50/50 dark:bg-slate-900/80 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-3">
          <span className="text-[11px] text-slate-400 hidden sm:inline">
            Tip: Press{' '}
            <kbd className="px-1.5 py-0.5 text-[10px] font-mono bg-slate-200 dark:bg-slate-800 rounded">
              Ctrl + Enter
            </kbd>{' '}
            to translate
          </span>
          <button
            type="button"
            id="translateBtn"
            onClick={onTranslate}
            disabled={isLoading}
            className="w-full sm:w-auto ml-auto px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed active:scale-[0.98] text-white font-semibold text-sm shadow-md shadow-indigo-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <LightningIcon className="w-4 h-4" />
            <span>{isLoading ? 'Translating...' : 'Translate Now'}</span>
          </button>
        </div>
      </div>

      {/* CENTER SWAP BUTTON (Desktop Floating / Mobile Centered) */}
      <div className="flex justify-center lg:block lg:absolute lg:left-1/2 lg:top-1/2 lg:-translate-x-1/2 lg:-translate-y-1/2 z-20 -my-2 lg:my-0">
        <button
          type="button"
          id="swapBtn"
          onClick={handleSwapClick}
          title="Swap Translation Direction"
          aria-label="Swap Translation Direction"
          className={`group p-3 rounded-full bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 hover:border-indigo-500 dark:hover:border-indigo-400 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 shadow-lg hover:shadow-indigo-500/20 transition-all active:scale-90 cursor-pointer ${
            isSpinning ? 'animate-spin-once' : ''
          }`}
        >
          <SwapArrowsIcon className="w-5 h-5 transition-transform duration-300 group-hover:rotate-180" />
        </button>
      </div>

      {/* RIGHT PANE: OUTPUT */}
      <div className="flex flex-col bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        {/* Pane Header */}
        <div className="px-4 py-3 bg-slate-50/70 dark:bg-slate-800/40 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span id="outputBadge" className={ui.outputBadgeClass}>
              {ui.outputBadge}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onBounceBack}
              title="Send output back to input to re-translate"
              className="px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 bg-slate-200/60 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
            >
              <BounceBackIcon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Bounce Back</span>
            </button>
            <button
              type="button"
              onClick={onCopyOutput}
              className="px-2.5 py-1 text-xs font-semibold text-white bg-slate-800 hover:bg-slate-700 dark:bg-indigo-600 dark:hover:bg-indigo-500 rounded-lg transition-colors flex items-center gap-1.5 shadow-2xs cursor-pointer"
            >
              <CopyIcon className="w-3.5 h-3.5" />
              <span>Copy</span>
            </button>
          </div>
        </div>

        {/* Output Display Area */}
        <div className="relative flex-1 p-4 sm:p-5 flex flex-col min-h-[220px]">
          {/* Loading Overlay */}
          {isLoading && (
            <div
              id="loadingOverlay"
              className="absolute inset-0 bg-white/85 dark:bg-slate-900/85 backdrop-blur-xs z-10 flex flex-col items-center justify-center gap-3 p-6 text-center"
            >
              <div className="w-10 h-10 border-4 border-indigo-200 dark:border-indigo-900 border-t-indigo-600 dark:border-t-indigo-400 rounded-full animate-spin" />
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 animate-pulse">
                {loadingMessage}
              </p>
              <button
                type="button"
                onClick={onCancelTranslate}
                className="text-xs font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 underline underline-offset-2 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}

          {/* Error Banner */}
          {errorMessage && (
            <div
              role="alert"
              className="mb-3 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 text-rose-800 dark:text-rose-200 text-xs sm:text-sm flex items-start gap-2.5"
            >
              <WarningIcon className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
              <div className="flex-1 space-y-2">
                <p className="font-medium leading-snug">{errorMessage}</p>
                {isAuthOrKeyError && (
                  <button
                    type="button"
                    onClick={onOpenSettings}
                    className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white transition-colors cursor-pointer"
                  >
                    Open AI Settings
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Translated Text */}
          <div
            id="outputText"
            className="flex-1 text-sm sm:text-base leading-relaxed whitespace-pre-wrap text-slate-800 dark:text-slate-100"
          >
            {outputText}
          </div>
        </div>

        {/* BS / Bluntness Meter Footer */}
        <div className="px-4 py-3.5 bg-slate-50/80 dark:bg-slate-950/60 border-t border-slate-200/80 dark:border-slate-800 flex flex-col gap-2.5">
          <div className="flex items-center justify-between text-xs">
            <span
              id="meterTitle"
              className="font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5"
            >
              {meterTitle}
            </span>
            <span
              id="meterScoreLabel"
              className="font-mono font-bold text-rose-600 dark:text-rose-400"
            >
              {meter.verdict || `${clampedScore}%`}
            </span>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-2.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              id="meterBar"
              className={meterBarClass}
              style={{ width: `${clampedScore}%` }}
            />
          </div>

          {/* Detected Buzzwords / Triggers Chips */}
          <div
            id="detectedTriggers"
            className="flex flex-wrap items-center gap-1.5 pt-0.5"
          >
            {meter.triggers.length > 0 && (
              <>
                <span className="text-[11px] font-medium text-slate-400 mr-1">
                  {meter.mode === 'gibberish_to_blunt'
                    ? 'Jargon flagged:'
                    : 'Key phrases:'}
                </span>
                {meter.triggers.slice(0, 6).map((phrase, index) => (
                  <span
                    key={`${phrase}-${index}`}
                    className="px-2 py-0.5 text-[11px] font-mono rounded-md bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300/50 dark:border-slate-700"
                  >
                    &quot;{phrase}&quot;
                  </span>
                ))}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
