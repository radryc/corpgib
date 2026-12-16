import React, { useEffect } from 'react';
import { CloseIcon, ExternalLinkIcon, ShieldCheckIcon } from './Icons';

interface SecurityModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ALLOWED_CONNECT_DOMAINS = [
  'generativelanguage.googleapis.com (Google Gemini)',
  'api.openai.com (OpenAI)',
  'api.anthropic.com (Anthropic Claude)',
  'api.deepseek.com (DeepSeek)',
  'openrouter.ai (OpenRouter)',
  'api.mistral.ai (Mistral AI)',
  'localhost / 127.0.0.1 (Local Ollama / LM Studio)',
];

export const SecurityModal: React.FC<SecurityModalProps> = ({
  isOpen,
  onClose,
}) => {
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

  const repoUrl =
    typeof __APP_REPO_URL__ !== 'undefined'
      ? __APP_REPO_URL__
      : 'https://github.com/radryc/corpgib';
  const commitSha =
    typeof __APP_COMMIT_SHA__ !== 'undefined' ? __APP_COMMIT_SHA__ : 'local';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="security-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90vh] flex flex-col bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/70 dark:bg-slate-900">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <ShieldCheckIcon className="w-4 h-4" />
            </div>
            <div>
              <h2
                id="security-modal-title"
                className="text-base font-bold text-slate-900 dark:text-slate-100"
              >
                Security &amp; Privacy Verification
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Verifiable zero-backend Bring-Your-Own-Key (BYOK) architecture
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close security modal"
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
          {/* Four Concrete Guarantees */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800">
              <h3 className="font-bold text-slate-900 dark:text-slate-100">
                1. 100% Static Build
              </h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Hosted as static assets on GitHub Pages. There is no proxy server
                or backend database—neither the host nor the author can see your
                keys or prompts.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800">
              <h3 className="font-bold text-slate-900 dark:text-slate-100">
                2. Strict Browser CSP
              </h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                A build-injected Content Security Policy locks{' '}
                <code className="font-mono">script-src &apos;self&apos;</code>{' '}
                and blocks any outbound network call except to the whitelisted AI
                provider APIs below.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800">
              <h3 className="font-bold text-slate-900 dark:text-slate-100">
                3. Zero Third-Party Scripts
              </h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Fonts are self-hosted and zero analytics, trackers, or external
                CDNs are loaded—preventing third-party scripts from accessing
                browser storage.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800">
              <h3 className="font-bold text-slate-900 dark:text-slate-100">
                4. Ephemeral Keys by Default
              </h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                API keys default to <code className="font-mono">sessionStorage</code>{' '}
                and are wiped when you close this tab unless you explicitly opt
                into remembering them.
              </p>
            </div>
          </div>

          {/* Whitelisted Domains */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              CSP-Allowed Outbound Domains (connect-src)
            </h3>
            <ul className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 space-y-1.5 font-mono text-xs">
              {ALLOWED_CONNECT_DOMAINS.map((domain) => (
                <li key={domain} className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                  <span>{domain}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* How to Verify */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              How to Verify in 30 Seconds
            </h3>
            <ol className="list-decimal list-inside space-y-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              <li>
                Open <strong>DevTools → Network</strong> and click{' '}
                <em>Translate Now</em>: you will see only one direct request to
                your chosen AI provider.
              </li>
              <li>
                Inspect the page <code className="font-mono">&lt;head&gt;</code>{' '}
                for the <code className="font-mono">Content-Security-Policy</code>{' '}
                meta tag enforcing <code className="font-mono">connect-src</code>.
              </li>
              <li>
                Inspect the public GitHub source, GitHub Actions deploy workflow,
                and signed build provenance attestation for commit{' '}
                <code className="font-mono">{commitSha}</code>.
              </li>
            </ol>
          </div>

          {/* Best Practice Tip */}
          <div className="p-3.5 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200/70 dark:border-indigo-800/60 text-xs text-indigo-900 dark:text-indigo-200 leading-relaxed">
            <strong>Best Practice:</strong> Create a dedicated, spending-capped
            API key for browser apps in your AI provider&apos;s dashboard (e.g.,
            a $2–$5 monthly cap on OpenAI or OpenRouter).
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3 text-xs">
            <a
              href={repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              <span>Source Code</span>
              <ExternalLinkIcon className="w-3 h-3" />
            </a>
            <a
              href={`${repoUrl}/actions`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              <span>Actions Build Logs</span>
              <ExternalLinkIcon className="w-3 h-3" />
            </a>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors cursor-pointer"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};
