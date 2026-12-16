import React from 'react';
import { TONE_CONFIGS } from '../data/presets';
import type { ToneLevel, TranslationMode } from '../types/translator';
import { ArrowRightIcon } from './Icons';

interface ModeControlsProps {
  mode: TranslationMode;
  toneLevel: ToneLevel;
  onModeChange: (mode: TranslationMode) => void;
  onToneChange: (level: ToneLevel) => void;
}

const ACTIVE_TAB_CLASSES =
  'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm';
const INACTIVE_TAB_CLASSES =
  'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200';

export const ModeControls: React.FC<ModeControlsProps> = ({
  mode,
  toneLevel,
  onModeChange,
  onToneChange,
}) => {
  return (
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
      {/* Translation Mode Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 dark:bg-slate-950 p-1.5 rounded-xl border border-slate-200/50 dark:border-slate-800/80">
        <button
          type="button"
          id="mode-gibberish_to_blunt"
          onClick={() => onModeChange('gibberish_to_blunt')}
          className={`flex-1 sm:flex-initial px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer ${
            mode === 'gibberish_to_blunt'
              ? ACTIVE_TAB_CLASSES
              : INACTIVE_TAB_CLASSES
          }`}
        >
          <span>👔 Gibberish</span>
          <ArrowRightIcon className="w-3.5 h-3.5 opacity-70" />
          <span>🪓 Blunt</span>
        </button>

        <button
          type="button"
          id="mode-blunt_to_gibberish"
          onClick={() => onModeChange('blunt_to_gibberish')}
          className={`flex-1 sm:flex-initial px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer ${
            mode === 'blunt_to_gibberish'
              ? ACTIVE_TAB_CLASSES
              : INACTIVE_TAB_CLASSES
          }`}
        >
          <span>🪓 Blunt</span>
          <ArrowRightIcon className="w-3.5 h-3.5 opacity-70" />
          <span>👔 Gibberish</span>
        </button>

        <button
          type="button"
          id="mode-passive_aggressive"
          onClick={() => onModeChange('passive_aggressive')}
          className={`flex-1 sm:flex-initial px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            mode === 'passive_aggressive'
              ? ACTIVE_TAB_CLASSES
              : INACTIVE_TAB_CLASSES
          }`}
        >
          <span>🙂 Passive-Aggressive Exec</span>
        </button>
      </div>

      {/* Tone Intensity Slider */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 px-2">
        <div className="flex items-center justify-between sm:justify-start gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Intensity:
          </span>
          <span
            id="toneLabel"
            className="text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/70 px-2.5 py-0.5 rounded-md min-w-[180px] whitespace-nowrap text-center"
          >
            {TONE_CONFIGS[mode][toneLevel]}{' '}
            <span className="opacity-65 font-mono">({toneLevel}/5)</span>
          </span>
        </div>
        <input
          type="range"
          id="toneSlider"
          aria-label="Tone Intensity"
          min={1}
          max={5}
          step={1}
          value={toneLevel}
          onChange={(e) =>
            onToneChange(parseInt(e.target.value, 10) as ToneLevel)
          }
          className="w-full sm:w-36 bg-slate-200 dark:bg-slate-700 rounded-lg"
        />
      </div>
    </div>
  );
};
