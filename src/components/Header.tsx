import React from 'react';
import { PROVIDERS } from '../data/providers';
import { isProviderConfigured } from '../services/storage';
import type { AISettings, Theme } from '../types/translator';
import { KeyIcon, MoonIcon, SunIcon, SwapArrowsIcon } from './Icons';

interface HeaderProps {
  settings: AISettings;
  theme: Theme;
  onToggleTheme: () => void;
  onOpenSettings: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  settings,
  theme,
  onToggleTheme,
  onOpenSettings,
}) => {
  const providerDef = PROVIDERS[settings.provider];
  const activeModel =
    settings.models[settings.provider] || providerDef.defaultModel;
  const configured = isProviderConfigured(settings);

  return (
    <header className="sticky top-0 z-30 backdrop-blur-md bg-white/80 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        {/* Brand Logo */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 shrink-0 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
            <SwapArrowsIcon className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-lg tracking-tight truncate">
                SynergyTranslate
                <sup className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  TM
                </sup>
              </span>
              <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-mono font-medium bg-indigo-50 text-indigo-700 dark:bg-indigo-950/80 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-800/60">
                NoBS.ai v2.4
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:block">
              Enterprise-grade jargon decompression &amp; passive-aggression engine
            </p>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenSettings}
            data-testid="provider-status-pill"
            title={
              configured
                ? `Active AI: ${providerDef.name} (${activeModel}) — Click to configure`
                : 'No API key configured — Click to configure AI provider & key'
            }
            className={
              configured
                ? 'hidden md:inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:hover:bg-emerald-950/80 px-2.5 py-1 rounded-full border border-emerald-200/70 dark:border-emerald-800/50 transition-colors cursor-pointer max-w-[260px]'
                : 'hidden md:inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-300 bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/50 dark:hover:bg-amber-950/80 px-2.5 py-1 rounded-full border border-amber-200/80 dark:border-amber-800/60 transition-colors cursor-pointer'
            }
          >
            <span
              className={
                configured
                  ? 'w-1.5 h-1.5 shrink-0 rounded-full bg-emerald-500 animate-pulse'
                  : 'w-1.5 h-1.5 shrink-0 rounded-full bg-amber-500'
              }
            />
            <span className="truncate">
              {configured
                ? `${providerDef.shortName} • ${activeModel}`
                : 'Configure AI Key'}
            </span>
          </button>

          {/* AI Settings Button */}
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="AI Provider Settings"
            title="AI Provider & API Key Settings"
            className="relative p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
          >
            <KeyIcon className="w-5 h-5" />
            {!configured && (
              <span
                aria-hidden="true"
                className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-500 ring-2 ring-white dark:ring-slate-900"
              />
            )}
          </button>

          {/* Dark Mode Toggle */}
          <button
            type="button"
            id="themeToggle"
            onClick={onToggleTheme}
            aria-label={
              theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'
            }
            className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
          >
            <SunIcon className="w-5 h-5 hidden dark:block" />
            <MoonIcon className="w-5 h-5 block dark:hidden" />
          </button>
        </div>
      </div>
    </header>
  );
};
