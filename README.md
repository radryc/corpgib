# SynergyTranslate™ — Corporate Gibberish ↔ Blunt English AI

A modern React + TypeScript + Vite + Tailwind CSS application refactored from `corporate_gibberish_translator.html`, preserving its clean UI while adding full **Bring-Your-Own-Key (BYOK)** support for multiple AI providers and models.

**Live GitHub Pages App:** <https://radryc.github.io/corpgib/>

## Features

- **Three Translation Modes**:
  - `👔 Gibberish → 🪓 Blunt`: Decompresses corporate buzzwords into plain, brutally honest English.
  - `🪓 Blunt → 👔 Gibberish`: Transforms direct thoughts into polished executive buzzword salad.
  - `🙂 Passive-Aggressive Exec`: Converts raw frustration into smiling, "per my last email" corporate etiquette.
- **Tone Intensity Slider (1–5)**: Adjusts output across 5 levels from *Diplomatic Nudge* to *Scorched-Earth HR Risk* (defaulting to level 3: *Brutally Honest*, with mode-specific labels for all modes).
- **Quick Scenarios**: 6 built-in corporate presets (defaulting to *Boring Meeting Summary* in `🪓 Blunt → 👔 Gibberish` mode, plus Q4 Product Delivery, Friday Slack Ping, Do More With Less, "Per My Last Email", and "Right-Sizing" Memo).
- **BS / Bluntness Meter**: Displays a percentage score, humorous verdict, and flagged buzzword/phrase chips.
- **Multi-Provider AI Settings Modal**:
  - Switch providers, pick from recommended models or enter a custom model ID, set API keys (with show/hide & clear), and test the connection directly from the browser.
  - Choose whether keys persist across browser restarts (`localStorage`) or stay only for the current session (`sessionStorage`).
- **Dark Mode**: Automatic system preference detection + manual toggle persisted in `localStorage`.

## Supported AI Providers

| Provider | Default Model | Endpoint / Notes |
| --- | --- | --- |
| **Google Gemini** | `gemini-3.5-flash-lite` | Native `responseSchema` structured JSON |
| **OpenAI** | `gpt-6-luna` | GPT-6 Luna / Terra / Sol / Astra (`json_object` mode) |
| **Anthropic Claude** | `claude-sonnet-5-5` | Claude 5.5 Sonnet / Haiku / Opus (`anthropic-dangerous-direct-browser-access`) |
| **DeepSeek** | `deepseek-flash` | DeepSeek V4 Flash & V4 Pro via `api.deepseek.com` |
| **OpenRouter** | `openrouter/auto` | OpenAI-compatible gateway |
| **Mistral AI** | `mistral-small-latest` | Mistral Small 4 / Large 4 / Ministral via `api.mistral.ai` |
| **Custom / Local** | `qwen3:8b` | Any OpenAI-compatible URL (e.g., Ollama `http://localhost:11434/v1`) |

## Quickstart

```bash
npm install
npm run dev
```

Run checks, security verification, and production build:

```bash
npm run typecheck
npm test
npm run build
npm run verify:security
```

## Security & Verifiable BYOK Guarantees

- **Zero-Backend Static Hosting**: Hosted purely as static files on GitHub Pages. Neither the host nor the repository owner proxies prompts or pays for user tokens.
- **Zero Production Env-Key Leakage**: `VITE_*_API_KEY` env variables are only read in `import.meta.env.DEV` and never bundled into `dist/`.
- **Strict Build-Time CSP**: `dist/index.html` enforces a Content Security Policy (`script-src 'self'`, `font-src 'self'`, `object-src 'none'`) that blocks outbound requests to any domain except the official AI provider APIs (`generativelanguage.googleapis.com`, `api.openai.com`, `api.anthropic.com`, `api.deepseek.com`, `openrouter.ai`, `api.mistral.ai`) and `localhost` / `127.0.0.1`.
- **Self-Hosted Fonts & Zero Trackers**: Uses `@fontsource/inter` and `@fontsource/jetbrains-mono` with no external CDNs, analytics, or inline `<script>` tags.
- **Ephemeral Keys by Default**: API keys default to `sessionStorage` (cleared when closing the tab) unless the user explicitly opts into `localStorage`.
- **Automated Verification & Provenance**: Every CI build runs `npm run verify:security` ([scripts/verify-build.mjs](scripts/verify-build.mjs)) and generates signed GitHub Artifact Attestations (`actions/attest-build-provenance`).

## Optional Environment Defaults

Copy `.env.example` to `.env.local` if you want default provider/key values preloaded in development:

```bash
cp .env.example .env.local
```

> **Security & Privacy Note (BYOK)**: This is a client-side application. Any API keys configured in `.env.local` (prefixed with `VITE_`) or entered in the AI Settings modal are sent directly from your browser to the chosen AI provider. Do not commit `.env.local` or deploy a static build containing private API keys.
