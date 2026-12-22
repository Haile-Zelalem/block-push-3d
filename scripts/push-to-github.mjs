// Creates a GitHub repo under the authenticated account and uploads the
// whole project (minus generated/ignored dirs) via the Contents API.
// This avoids needing a local git CLI.
//
// Usage:
//   GITHUB_TOKEN=ghp_... REPO_NAME=block-push-3d node scripts/push-to-github.mjs

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const TOKEN = process.env.GITHUB_TOKEN;
const REPO = process.env.REPO_NAME;

if (!TOKEN || !REPO) {
  console.error('Missing GITHUB_TOKEN or REPO_NAME env vars.');
  process.exit(1);
}

// This script lives at <project-root>/scripts/, so the root is two levels up.
const ROOT = join(fileURLToPath(new URL('.', import.meta.url)), '..');
const API = 'https://api.github.com';

// Directories/files never uploaded (mirrors .gitignore + android/.gitignore).
const IGNORED_DIRS = new Set([
  'node_modules', 'dist', '.git', '.polydev', '.gradle', 'build', 'out',
  'gen', 'captures', '.externalNativeBuild', '.cxx', 'libs',
  'capacitor-cordova-android-plugins', 'public', '.base',
]);
const IGNORED_FILES = new Set([
  'local.properties', '*.log', '*.apk', '*.aab',
  '*.jks', '*.keystore', '*.iml',
]);

function shouldSkip(absPath, relPath) {
  const name = relPath.split('/').pop();
  if (IGNORED_FILES.has(name)) return true;
  if (name.endsWith('.log') || name.endsWith('.apk') || name.endsWith('.aab')) return true;
  if (relPath.includes('/app/src/main/assets/public')) return true;
  return false;
}

function collectFiles(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const abs = join(dir, entry);
    const rel = relative(ROOT, abs).replaceAll('\\', '/');
    if (shouldSkip(abs, rel)) continue;
    const st = statSync(abs);
    if (st.isDirectory()) {
      if (IGNORED_DIRS.has(entry)) continue;
      out.push(...collectFiles(abs));
    } else {
      out.push({ abs, rel });
    }
  }
  return out;
}

async function api(path, options = {}) {
  const res = await fetch(API + path, {
    method: options.method || 'GET',
    headers: {
      Authorization: `token ${TOKEN}`,
      Accept: 'application/vnd.github+json',
      'User-Agent': 'block-push-publisher',
      ...(options.headers || {}),
    },
    body: options.body,
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* ignore */ }
  if (!res.ok) {
    throw new Error(`GitHub API ${res.status} on ${path}: ${text}`);
  }
  return json;
}

async function main() {
  // 1. Repo creation is skipped when pushing to an existing repo
  //    (e.g. REPO_NAME=owner/name). The repo must already exist.
  console.log(`Pushing to repo "${REPO}"...`);

  // 2. Upload every file.
  const files = collectFiles(ROOT);
  console.log(`Uploading ${files.length} files...`);
  let n = 0;
  for (const f of files) {
    const content = readFileSync(f.abs).toString('base64');
    const path = `/repos/${REPO}/contents/${f.rel}`;
    // If the file already exists, the Contents API requires its sha to update.
    let sha = null;
    try {
      const existing = await api(path);
      sha = existing.sha;
    } catch {
      /* file does not exist yet -> create new */
    }
    const body = JSON.stringify({
      message: sha ? `Update ${f.rel}` : `Add ${f.rel}`,
      content,
      ...(sha ? { sha } : {}),
    });
    try {
      await api(path, { method: 'PUT', body });
    } catch (e) {
      console.error(`  failed: ${f.rel} -> ${e.message}`);
      process.exit(1);
    }
    n++;
    if (n % 20 === 0) console.log(`  ${n}/${files.length}`);
  }
  console.log(`Done. Pushed ${n} files to ${REPO}.`);
  console.log('Now enable GitHub Actions (it runs automatically on push).');
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
