import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'dist');
const indexPath = path.join(distDir, 'index.html');

function fail(message) {
  console.error(`❌ Security verification failed: ${message}`);
  process.exit(1);
}

if (!fs.existsSync(indexPath)) {
  fail('dist/index.html does not exist. Run "npm run build" first.');
}

const indexHtml = fs.readFileSync(indexPath, 'utf8');
const decodedHtml = indexHtml
  .replace(/&#39;/g, "'")
  .replace(/&apos;/g, "'")
  .replace(/&quot;/g, '"');

// 1. Verify strict CSP meta tag and expected directives
const requiredCspSnippets = [
  'http-equiv="Content-Security-Policy"',
  "script-src 'self'",
  "font-src 'self'",
  'https://generativelanguage.googleapis.com',
  'https://api.openai.com',
  'https://api.anthropic.com',
  'https://api.deepseek.com',
  'https://openrouter.ai',
  'https://api.mistral.ai',
];

for (const snippet of requiredCspSnippets) {
  if (!decodedHtml.includes(snippet)) {
    fail(`dist/index.html is missing required CSP directive: ${snippet}`);
  }
}

if (!fs.existsSync(path.join(distDir, 'theme-init.js'))) {
  fail('dist/theme-init.js is missing from build output.');
}

// 2. Verify zero inline <script> tags
const scriptTags = indexHtml.match(/<script\b[^>]*>[\s\S]*?<\/script>/gi) ?? [];
for (const tag of scriptTags) {
  const openTag = tag.match(/<script\b([^>]*)>/i)?.[1] ?? '';
  if (!/\bsrc\s*=/i.test(openTag)) {
    fail(`Inline <script> detected in dist/index.html: ${tag.slice(0, 120)}`);
  }
  const innerContent = tag
    .replace(/^<script\b[^>]*>/i, '')
    .replace(/<\/script>$/i, '')
    .trim();
  if (innerContent.length > 0) {
    fail('External <script> tag in dist/index.html unexpectedly contains inline body.');
  }
}

// 3. Verify zero third-party CDNs
const forbiddenHosts = [
  'fonts.googleapis.com',
  'fonts.gstatic.com',
  'cdn.tailwindcss.com',
];
for (const host of forbiddenHosts) {
  if (indexHtml.includes(host)) {
    fail(`Third-party CDN reference "${host}" found in dist/index.html`);
  }
}

// 4. Scan all built assets in dist/ for accidentally bundled API keys
const keyPatterns = [
  { name: 'OpenAI key', regex: /\bsk-proj-[A-Za-z0-9_-]{20,}/g },
  { name: 'Anthropic key', regex: /\bsk-ant-[A-Za-z0-9_-]{20,}/g },
  { name: 'Google Gemini key', regex: /\bAIza[0-9A-Za-z_-]{35}\b/g },
  { name: 'Groq key', regex: /\bgsk_[0-9A-Za-z]{20,}\b/g },
  { name: 'OpenRouter key', regex: /\bsk-or-v1-[0-9A-Za-z]{20,}\b/g },
];

function walkFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else if (/\.(html|js|css)$/i.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

const files = walkFiles(distDir);
for (const file of files) {
  const content = fs.readFileSync(file, 'utf8');
  for (const { name, regex } of keyPatterns) {
    regex.lastIndex = 0;
    if (regex.test(content)) {
      fail(`Potential ${name} leaked into built asset: ${path.relative(distDir, file)}`);
    }
  }
}

console.log(
  `✅ Security verification passed (${files.length} built files scanned, strict CSP enforced, 0 inline scripts, 0 leaked keys).`
);
