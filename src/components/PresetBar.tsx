import React from 'react';
import { PRESETS } from '../data/presets';
import type { Preset } from '../types/translator';
import { BoltSolidIcon } from './Icons';

interface PresetBarProps {
  activePresetId: string | null;
  onSelectPreset: (preset: Preset) => void;
}

export const PresetBar: React.FC<PresetBarProps> = ({
  activePresetId,
  onSelectPreset,
}) => {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1 flex items-center gap-1">
        <BoltSolidIcon className="w-3.5 h-3.5 text-amber-500" />
        Quick Scenarios:
      </span>
      {PRESETS.map((preset) => {
        const isActive = activePresetId === preset.id;
        return (
          <button
            key={preset.id}
            type="button"
            onClick={() => onSelectPreset(preset)}
            className={`text-xs font-medium px-3 py-1.5 rounded-full border transition-all shadow-2xs cursor-pointer ${
              isActive
                ? 'bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border-indigo-300 dark:border-indigo-700'
                : 'bg-white dark:bg-slate-900 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 border-slate-200 dark:border-slate-800'
            }`}
          >
            {preset.emoji} {preset.label}
          </button>
        );
      })}
    </div>
  );
};
