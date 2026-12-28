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
// Kho đôi: localStorage trên đĩa có thể lùi về bản cũ khi trình duyệt bị tắt ngang
const maPersist = va('local/src/persist.js').replace(/^export /gm, '');
const ls = new Map(), idb = new Map();
let idbTreo = false, gio = 1e12;
const LS = { getItem: (k) => ls.get(k) ?? null, setItem: (k, v) => { ls.set(k, String(v)); }, removeItem: (k) => { ls.delete(k); } };
const IDB = { open() {
  const mo = { result: { createObjectStore() {}, close() {}, transaction() {
    const tx = { objectStore: () => ({ get: (k) => ({ result: idb.get(k) }), put: (v, k) => { idb.set(k, v); return {}; } }) };
    queueMicrotask(() => tx.oncomplete());
    return tx;
  } } };
  if (!idbTreo) queueMicrotask(() => mo.onsuccess());
  return mo;
} };
// Mỗi lần gọi là một lần mở trang mới. Hẹn giờ chạy ngay để khỏi chờ kho treo
const moTrang = () => { globalThis.__lxDaXoa = false; return new Function('localStorage', 'indexedDB', 'Date', 'setTimeout', 'clearTimeout',
  maPersist + '\nreturn { doc: loadSavedBytes, ghi: flushSync, xoa: xoaKhoDoi };')(LS, IDB, { now: () => ++gio }, (f, ms) => setTimeout(f, ms / 100), clearTimeout); };
const nghi = () => new Promise((r) => setTimeout(r, 5));
const khoLuu = (n) => ({ exportBytes: () => new TextEncoder().encode('SQLite ' + String(n).padStart(6, '0') + ' '.repeat(60)) });
const doc = async (t) => { const b = await t.doc(); return b && Number(new TextDecoder().decode(b).slice(7, 13)); };
const chup = () => new Map(ls), traDia = (m) => { ls.clear(); for (const [k, v] of m) ls.set(k, v); };
const K = 'lx_local_db_v1';

ls.set(K, 'raw1:' + Buffer.from(khoLuu(5).exportBytes()).toString('base64'));
assert.equal(await doc(moTrang()), 5, 'bản lưu đời trước, chưa có dấu');
let t = moTrang(); await doc(t); t.ghi(khoLuu(10)); await nghi();
let dia = chup(); t.ghi(khoLuu(20)); await nghi(); traDia(dia);
assert.equal(await doc(moTrang()), 20, 'tắt ngang: lấy bản mới trong kho đôi');
idbTreo = true; t = moTrang();
assert.equal(await doc(t), 10); idbTreo = false; t.ghi(khoLuu(11)); await nghi();
assert.equal(idb.get(K).text.length > 0 && idb.get(K).luc > 0 && await doc({ doc: async () => Buffer.from(idb.get(K).text.slice(5), 'base64') }), 20, 'kho đôi treo lúc mở: không ghi đè bản mới');
traDia(dia); ls.set(K, 'raw1:' + Buffer.from(khoLuu(3000).exportBytes()).toString('base64'));
assert.equal(await doc(moTrang()), 3000, 'bản game cũ đã chơi tiếp');
t = moTrang(); await doc(t); gio -= 864e5; t.ghi(khoLuu(40)); await nghi(); dia = chup(); t.ghi(khoLuu(41)); await nghi(); traDia(dia);
assert.equal(await doc(moTrang()), 41, 'vặn lùi đồng hồ');
t = moTrang(); await doc(t); await t.xoa(); ls.delete(K);
assert.equal(await doc(moTrang()), null, 'xóa rồi không sống lại');
traDia(dia);
assert.equal(await doc(moTrang()), null, 'xóa rồi tắt ngang, localStorage lùi về trước lúc xóa');
ls.clear(); idb.clear(); t = moTrang(); await doc(t); t.ghi(khoLuu(7)); await nghi(); ls.delete(K);
assert.equal(await doc(moTrang()), null, 'bản game cũ bấm xóa, lên lại không sống lại');
t = moTrang(); await doc(t); t.ghi(khoLuu(8)); await nghi(); idbTreo = true; await t.xoa(); ls.delete(K); idbTreo = false;
assert.equal(await doc(moTrang()), null, 'xóa lúc kho đôi treo');
t = moTrang(); await doc(t); t.ghi(khoLuu(9)); await nghi(); ls.clear();
assert.equal(await doc(moTrang()), 9, 'mất hẳn localStorage: lấy lại từ kho đôi');
console.log('ĐẠT test-luu');
