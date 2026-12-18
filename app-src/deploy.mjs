// Builds the app and copies it to the repo root, where GitHub Pages serves it.
// Usage (inside app-src): npm run deploy
import { execSync } from 'node:child_process';
import { copyFileSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const out = join(import.meta.dirname, 'dist', 'my-mind-and-me-ng', 'browser');

console.log(execSync('npx ng build --base-href ./', { cwd: import.meta.dirname, encoding: 'utf8' }).split('\n').filter(l => /complete|warn|error/i.test(l)).join('\n'));

// Remove the previous build from the repo root (hashed file names change every build).
for (const f of readdirSync(root)) {
  if (/^(index\.html|(main|chunk|polyfills|styles)-[\w-]+\.(js|css))$/.test(f)) rmSync(join(root, f));
}
for (const f of readdirSync(out)) copyFileSync(join(out, f), join(root, f)); // build output has no sub-folders
console.log('Copied the build to', root);
