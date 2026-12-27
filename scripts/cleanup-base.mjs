const TOKEN = process.env.GITHUB_TOKEN;
const REPO = 'Haile-Zelalem/block-push-3d';
const API = 'https://api.github.com';

async function api(path, options = {}) {
  const res = await fetch(API + path, {
    ...options,
    headers: {
      Authorization: `token ${TOKEN}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
  return res.json();
}

const tree = await api(`/repos/${REPO}/git/trees/main?recursive=1`);
const baseFiles = tree.tree.filter((t) => t.path.startsWith('.base/') && t.type === 'blob');
console.log('Deleting', baseFiles.length, 'files under .base/');
for (const f of baseFiles) {
  try {
    await api(`/repos/${REPO}/contents/${encodeURIComponent(f.path)}`, {
      method: 'DELETE',
      body: JSON.stringify({ message: `Remove ${f.path}`, sha: f.sha }),
    });
    console.log('  deleted', f.path);
  } catch (e) {
    console.log('  FAILED', f.path, e.message);
  }
}
