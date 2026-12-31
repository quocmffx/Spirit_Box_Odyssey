import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { applyCode } from './code.mjs';

const src = readFileSync(new URL('../local/src/ui.js', import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const ui = applyCode(src, 'local/src/ui.js');
const nodes = { lxImportRow: element(), lxImportDo: element() };
function element() {
  return {
    addEventListener(event, fn) { this[event] = fn; },
    querySelector(key) { return nodes[key.slice(1)] ??= element(); },
  };
}
let imported;
const context = {
  window: {}, document: { createElement: element, getElementById: () => null, body: { appendChild() {} } },
  b64decode: s => Buffer.from(s, 'base64'), flushSync: () => true, location: { reload() {} },
};
runInNewContext(ui.replace(/^import .*$/m, '').replace('export function installUI', 'function installUI'), context);
context.installUI({ server: { db: { exportBytes: () => [], importBytes: b => { imported = b.toString(); } } } });
const { lxImportFile: file, lxImportRow: row, lxImportDo: ok } = nodes;
function pick(text) {
  file.files = [{ text }];
  return file.change();
}
const backup = name => JSON.stringify({ type: 'lx-local-backup', db: Buffer.from(name).toString('base64') });
await pick(() => backup('A'));
assert.equal(row.hidden, false);
await pick(() => { throw Error('read failed'); });
assert.equal(row.hidden, true);
assert.equal(ok.onclick, null);
let finish;
const slow = pick(() => new Promise(resolve => { finish = resolve; }));
await pick(() => backup('B'));
finish(backup('A'));
await slow;
assert.equal(row.hidden, false);
await ok.onclick();
assert.equal(imported, 'B');
console.log('OK');
