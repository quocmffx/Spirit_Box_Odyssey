#!/usr/bin/env node
// Kiểm bản Việt: node i18n/test.mjs (sau node i18n/build.mjs)
// Chạy parity-check và test-local của bản gốc trên dist/vi-server; các câu so chữ Trung trong test được đổi theo từ điển.
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), SRV = path.join(ROOT, 'dist/vi-server');
const EXPECT = JSON.parse(readFileSync(path.join(ROOT, 'i18n/test-chu.json'), 'utf8'));
let t = readFileSync(path.join(ROOT, 'scripts/test-local.mjs'), 'utf8').replace(/\r\n/g, '\n');
for (const [a, b] of EXPECT) { if (!t.includes(a)) throw new Error('test-local.mjs không còn đoạn: ' + a); t = t.replaceAll(a, () => b); }
// Windows không import được đường dẫn tuyệt đối dạng D:\...
t = t.replace(/await import\((join\([^)]*\))\)/, "await import((await import('node:url')).pathToFileURL($1).href)");
writeFileSync(path.join(SRV, 'scripts/test-vi.mjs'), t);
await import('./test-luu.mjs');
let bad = 0;
for (const f of ['parity-check.mjs', 'test-vi.mjs']) {
  const r = spawnSync(process.execPath, ['scripts/' + f], { cwd: SRV, encoding: 'utf8' });
  const lines = (r.stdout + r.stderr).split('\n');
  console.log(`${r.status ? 'HỎNG' : 'ĐẠT'} ${f}: ${lines.filter((l) => l.includes('✓')).length} mục qua`);
  if (r.status) { bad = 1; console.log(lines.filter((l) => /✗|Error/.test(l)).join('\n')); }
}
process.exit(bad);
