#!/usr/bin/env node
// Kiểm các vá lưu/xuất/nhập, không cần build: node i18n/test-luu.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { applyCode } from './code.mjs';

const va = (f) => applyCode(readFileSync(new URL('../' + f, import.meta.url), 'utf8').replace(/\r\n/g, '\n'), f);
for (const f of ['game.js', 'local/src/boot.js', 'local/src/persist.js']) va(f);

// Chạy ui.js đã vá với DOM và kho giả
const ui = va('local/src/ui.js').replace(/^import .*$/m, '').replace('export function', 'function');
const els = {};
const el = () => ({
  dataset: {}, hidden: true, classList: { add() {}, remove() {}, toggle() {} },
  addEventListener(t, f) { this['on_' + t] = f; }, appendChild() {}, click() {}, remove() {}, focus() {}, select() {},
  querySelector(s) { return (els[s.slice(1)] ||= el()); },
});
let nutLuu;
let kho = 'cũ', ghiDuoc = true, taiLai = 0, chep = '';
const db = { exportBytes: () => kho, importBytes: (b) => { kho = b; } };
new Function('document', 'window', 'navigator', 'location', 'b64encode', 'b64decode', 'flushNow', 'flushSync', 'db',
  ui + '\ninstallUI({ server: { db }, version: 1 });')(
  { createElement: el, body: el(), getElementById: id => id === 'setOpenBtn' ? { before: b => { nutLuu = b; } } : null }, {}, { clipboard: { writeText: async (t) => { chep = t; } } }, { reload: () => taiLai++ },
  (x) => x, (x) => x, async () => ghiDuoc, () => ghiDuoc, db);

assert.equal(nutLuu.id, 'lxLocalBtn');
const dan = (text) => { els.lxImportText.value = text; els.lxImportText.on_change(); };
const tot = JSON.stringify({ type: 'lx-local-backup', v: 1, db: 'mới' });

// Sao chép ngay sau thao tác phải lấy trạng thái mới
globalThis.__lxDongBo = () => { kho = 'vừa mở hạp'; return true; };
await els.lxExportCopy.on_click();
assert.equal(JSON.parse(chep).db, 'vừa mở hạp');

globalThis.__lxDongBo = () => false;
chep = '';
await els.lxExportCopy.on_click();
assert.equal(chep, '');
assert.match(els.lxLocalStatus.textContent, /Chưa thể xuất/);

// Dán bản hỏng sau bản tốt: không còn nút xác nhận
dan(tot); assert.equal(els.lxImportRow.hidden, false);
dan('{hỏng'); assert.equal(els.lxImportRow.hidden, true);

// Ghi thất bại: kho giữ nguyên, không tải lại, không khóa ghi
ghiDuoc = false; kho = 'cũ'; dan(tot);
await els.lxImportDo.onclick();
assert.deepEqual([kho, taiLai, !!globalThis.__lxDaXoa], ['cũ', 0, false]);

ghiDuoc = true;
await els.lxImportDo.onclick();
assert.deepEqual([kho, taiLai, globalThis.__lxDaXoa], ['mới', 1, true]);
console.log('ĐẠT test-luu');
