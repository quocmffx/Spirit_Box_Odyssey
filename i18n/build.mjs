#!/usr/bin/env node
// Dựng bản tiếng Việt từ mã gốc + i18n/vi.json. Không sửa file nào ngoài dist/.
//   node i18n/build.mjs            dựng; thiếu bản dịch thì vẫn dựng và ghi dist/vi-thieu.json
//   node i18n/build.mjs --strict   thiếu một câu cũng báo lỗi
// Ra: dist/vi/        bản một người, mở index.html là chơi
//     dist/vi-server/ bản nhiều người, node server/index.js
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Dict, translateHtml, translateJs, HAN } from './lib.mjs';
import { applyCode, CODE, CSS, MOT_NGUOI } from './code.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist'), SRV = path.join(DIST, 'vi-server'), OUT = path.join(DIST, 'vi');
const read = (f) => readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
const dict = new Dict(JSON.parse(read(path.join(ROOT, 'i18n/vi.json'))));

rmSync(SRV, { recursive: true, force: true }); rmSync(OUT, { recursive: true, force: true });
const files = execFileSync('git', ['ls-files', '-z'], { cwd: ROOT, encoding: 'utf8' }).split('\0')
  .filter((f) => f && !/^(i18n|docs|docker)\/|^STATE\.md$/.test(f) && existsSync(path.join(ROOT, f)));
for (const f of files) cpSync(path.join(ROOT, f), path.join(SRV, f));

const JS = files.filter((f) => /^(game|login)\.js$|^server\/[^/]+\.js$|^local\/src\/[^/]+\.js$/.test(f));
for (const f of Object.keys(CODE)) if (!JS.includes(f)) throw new Error(`i18n/code.mjs vá ${f} nhưng file không còn`);
for (const f of JS) writeFileSync(path.join(SRV, f), translateJs(applyCode(read(path.join(ROOT, f)), f), dict, f));

let css = read(path.join(ROOT, 'styles.css'));
for (const [a, b] of CSS) { if (!css.match(a)) throw new Error('styles.css không còn ' + a); css = css.replace(a, () => b); }
writeFileSync(path.join(SRV, 'styles.css'), css + '\n' + read(path.join(ROOT, 'i18n/vi.css')));

// build-local.mjs của bản gốc tìm mốc tiếng Trung trong index.html, nên chạy nó trước rồi mới dịch HTML
execFileSync(process.execPath, ['scripts/build-local.mjs'], { cwd: SRV, stdio: ['ignore', 'ignore', 'inherit'], env: { ...process.env, ESBUILD_LOG_LEVEL: 'error' } });
for (const f of ['index.html', 'login.html', 'local/index.html', 'local/login.html']) {
  writeFileSync(path.join(SRV, f), translateHtml(read(path.join(SRV, f)), dict, f));
}

cpSync(path.join(ROOT, 'i18n/art'), path.join(SRV, 'assets/linhhap'), { recursive: true });

// Bản một người, cùng bố cục với scripts/pack-local.mjs
mkdirSync(path.join(OUT, 'local/vendor'), { recursive: true });
for (const f of ['game.js', 'styles.css', 'theme-boot.js', 'favicon.svg', 'favicon.png', 'cover.png', 'cover.svg', 'LICENSE', 'assets',
  'local/local-bundle.js', 'local/local.css', 'local/vendor/sql-wasm.js', 'local/vendor/sql-wasm-b64.js', 'local/vendor/LICENSE.sql-js.txt']) {
  cpSync(path.join(SRV, f), path.join(OUT, f), { recursive: true });
}
cpSync(path.join(ROOT, 'i18n/vendor/sql-asm.js'), path.join(OUT, 'local/vendor/sql-asm.js'));
cpSync(path.join(SRV, 'local/login.html'), path.join(OUT, 'login.html'));
const html = read(path.join(SRV, 'local/index.html'));
if (!html.includes('<base href="../">')) throw new Error('local/index.html thiếu <base>, xem lại scripts/build-local.mjs');
writeFileSync(path.join(OUT, 'index.html'), html.replace(/<base href="\.\.\/">\n\s*/, ''));
for (const [f, muc] of Object.entries(MOT_NGUOI)) {
  let s = read(path.join(OUT, f));
  for (const [a, b] of muc) {
    const n = typeof a === 'string' ? s.split(a).length - 1 : (s.match(new RegExp(a.source, 'g')) || []).length;
    if (n !== 1) throw new Error(`MOT_NGUOI: ${f} có ${n} chỗ khớp ${a}`);
    s = s.replace(a, () => b);
  }
  writeFileSync(path.join(OUT, f), s);
}

// Cố ý để tiếng Trung: danh sách từ cấm, tên dành riêng, câu SQL, công cụ dòng lệnh, nhật ký máy chủ
const giu = (m) => /^server\/(moderation|codes)\.js/.test(m.where) || /^server\/auth\.js:2\d$/.test(m.where) ||
  /CREATE TABLE|INSERT INTO/.test(m.text) || /^(\[ws\]|\[警告\]|灵匣纪元服务端已启动)/.test(m.text);
const seen = new Map();
for (const m of dict.missing) if (HAN.test(m.text) && !giu(m)) (seen.get(m.text) || seen.set(m.text, []).get(m.text)).push(m.where);
const thieu = [...seen].map(([text, where]) => ({ text, where }));
writeFileSync(path.join(DIST, 'vi-thieu.json'), JSON.stringify(thieu, null, 1));
const thua = Object.keys(dict.text).filter((k) => !dict.used.has(k)).length;
console.log(`Bản Việt: ${dict.used.size} câu dùng, ${thieu.length} câu chưa dịch (dist/vi-thieu.json), ${thua} câu trong từ điển không còn dùng`);
if (thieu.length && process.argv.includes('--strict')) process.exit(1);
