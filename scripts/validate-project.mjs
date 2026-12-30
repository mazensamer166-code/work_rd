import { access, readFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const required = ['index.html','server.js','src/js/app.js','src/js/config.js','src/js/data/seed-data.js','src/js/utils.js','src/css/style.css','firestore.rules'];
const failures = [];
for (const file of required) {
  try { await access(path.join(root, file)); }
  catch { failures.push('Missing required file: ' + file); }
}
const jsFiles = ['server.js','src/js/app.js','src/js/config.js','src/js/data/seed-data.js','src/js/utils.js'];
for (const file of jsFiles) {
  const result = spawnSync(process.execPath, ['--check', path.join(root, file)], { cwd: root, encoding: 'utf8' });
  if (result.status !== 0) failures.push('Syntax check failed: ' + file + '\n' + (result.stderr || result.stdout));
}
const html = await readFile(path.join(root, 'index.html'), 'utf8');
const ids = new Set();
for (const match of html.matchAll(/\bid=["']([^"']+)["']/g)) {
  if (ids.has(match[1])) failures.push('Duplicate HTML id: ' + match[1]);
  ids.add(match[1]);
}
for (const match of html.matchAll(/(?:src|href)=["']([^"']+)["']/g)) {
  const raw = match[1];
  if (/^(?:https?:|data:|#|mailto:|tel:)/i.test(raw)) continue;
  const local = raw.split('?')[0].split('#')[0].replace(/^\.\//, '');
  if (!local) continue;
  try { await access(path.join(root, local)); }
  catch { failures.push('Missing local asset: ' + raw); }
}
const rulesText = await readFile(path.join(root, 'firestore.rules'), 'utf8');
if (!rulesText.includes('match /schedules/{docId}') || !rulesText.includes('allow read, write: if false;')) failures.push('Firestore default-deny rules missing.');
if (failures.length) {
  console.error(failures.map((f,i) => (i+1) + '. ' + f).join('\n'));
  process.exitCode = 1;
} else console.log('Validation passed: ' + jsFiles.length + ' JavaScript files, ' + ids.size + ' unique HTML IDs and local assets.');
