import React from 'react';
import type { ToastState } from '../types/translator';
import { CheckIcon, WarningIcon } from './Icons';

interface ToastProps {
  toast: ToastState;
}

export const Toast: React.FC<ToastProps> = ({ toast }) => {
  const isVisible = Boolean(toast);
  const variant = toast?.variant ?? 'success';

  return (
    <div
      id="toast"
      role="status"
      aria-live="polite"
      className={`fixed bottom-5 right-5 z-50 transform transition-all duration-300 pointer-events-none ${
        isVisible ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'
      }`}
    >
      <div className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-4 py-3 rounded-xl shadow-xl flex items-center gap-2.5 text-sm font-semibold border border-slate-700 dark:border-slate-200">
        {variant === 'error' ? (
          <WarningIcon className="w-5 h-5 text-rose-400 dark:text-rose-600 shrink-0" />
        ) : (
          <CheckIcon
            className={`w-5 h-5 shrink-0 ${
              variant === 'info'
                ? 'text-indigo-400 dark:text-indigo-600'
                : 'text-emerald-400 dark:text-emerald-600'
            }`}
          />
        )}
        <span id="toastMessage">{toast?.message ?? ''}</span>
      </div>
    </div>
  );
};
