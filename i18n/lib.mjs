// Lõi của lớp tiếng Việt: tách câu chữ khỏi mã JS/HTML, thay bằng bản dịch, không đụng mã gốc.
// Một "câu" là cả biểu thức nối chuỗi: '第 ' + n + ' 关' -> "第 ⟦0⟧ 关", nên bản dịch đổi được thứ tự.
import { parse } from 'acorn';
import { parse as parseHtml } from 'parse5';

export const HAN = /\p{Script=Han}/u;
const OPT = { ecmaVersion: 'latest', locations: true, allowHashBang: true };
export function parseJs(src) {
  try { return parse(src, { ...OPT, sourceType: 'module' }); }
  catch { return parse(src, { ...OPT, sourceType: 'script' }); }
}

const isStrLit = (n) => n.type === 'Literal' && typeof n.value === 'string';
const isStr = (n) => isStrLit(n) || n.type === 'TemplateLiteral' ||
  (n.type === 'BinaryExpression' && n.operator === '+' && (isStr(n.left) || isStr(n.right)));
export const isUnit = (n) => !!n && isStr(n);

// Biểu thức chuỗi -> { msg, exprs }. Phần số cộng đứng trước chuỗi (n + 1 + '级') giữ nguyên một khối.
export function toUnit(node) {
  let msg = ''; const exprs = [];
  const add = (n) => {
    if (isStrLit(n)) msg += n.value;
    else if (n.type === 'TemplateLiteral') {
      n.quasis.forEach((q, i) => { msg += q.value.cooked; if (i < n.expressions.length) add(n.expressions[i]); });
    } else if (isStr(n)) { add(n.left); add(n.right); }
    else { msg += `⟦${exprs.length}⟧`; exprs.push(n); }
  };
  add(node);
  return { msg, exprs };
}

const nameOf = (n) => {
  if (n.type === 'VariableDeclarator' || n.type === 'FunctionDeclaration' || n.type === 'ClassDeclaration') return n.id?.name;
  if (n.type === 'Property' || n.type === 'MethodDefinition') return n.key?.name ?? (n.key?.value != null ? String(n.key.value) : null);
  if (n.type === 'AssignmentExpression') return n.left.name ?? n.left.property?.name;
  return null;
};
// Ngữ cảnh để phân biệt một chữ Trung có nhiều cách dịch; bỏ số đuôi vì esbuild tự thêm khi gộp file.
export const pushCtx = (ctx, n) => { const s = nameOf(n); return s ? [...ctx, s.replace(/\d+$/, '')].slice(-3) : ctx; };

export function children(n) {
  const out = [];
  for (const k of Object.keys(n)) {
    if (k === 'loc') continue;
    const v = n[k];
    if (Array.isArray(v)) out.push(...v.filter((x) => x && x.type));
    else if (v && typeof v === 'object' && typeof v.type === 'string') out.push(v);
  }
  return out;
}

const TAG = /(<[^<>]*>|\n\s*)/;
export class Dict {
  constructor(data) {
    this.text = data.text; this.ctx = data.ctx || {}; this.regex = data.regex || {};
    this.seen = new Map(); this.missing = []; this.used = new Set(); this.seg = new Map();
    // Từng đoạn giữa các thẻ HTML: thượng nguồn chỉ sửa một phần câu dài thì phần còn lại vẫn dịch được.
    for (const [a, b] of Object.entries(this.text)) {
      const x = a.split(TAG), y = b.split(TAG);
      if (x.length !== y.length || x.length < 3) continue;
      x.forEach((s, i) => { if (HAN.test(s) && !/⟦/.test(s) && !this.seg.has(s)) this.seg.set(s, y[i]); });
    }
  }
  reset() { this.seen.clear(); }
  get(msg, ctx, where) {
    const by = this.ctx[msg];
    if (by) {
      const c = ctx.join('.'), k = c + '\u0000' + msg, i = this.seen.get(k) || 0;
      this.seen.set(k, i + 1);
      const hit = by[`${c}#${i}`] ?? by[c];
      if (hit !== undefined) { this.used.add(msg); return hit; }
    }
    if (Object.hasOwn(this.text, msg)) { this.used.add(msg); return this.text[msg]; }
    if (!HAN.test(msg)) return null;
    let left = false;
    const out = msg.split(TAG).map((s) => {
      if (!HAN.test(s)) return s;
      const lead = s.match(/^\s*/)[0], tail = s.trim() ? s.match(/\s*$/)[0] : '';
      const t = this.seg.get(s) ?? (Object.hasOwn(this.text, s.trim()) ? lead + this.text[s.trim()] + tail : undefined);
      if (t === undefined) { left = true; return s; }
      return t;
    }).join('');
    if (left) this.missing.push({ where, ctx: ctx.join('.'), text: msg });
    return out === msg ? null : out;
  }
}

const q = (s) => "'" + JSON.stringify(s).slice(1, -1).replace(/\\"/g, '"').replace(/'/g, "\\'")
  .replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029') + "'";

export function translateJs(src, dict, file) {
  dict.reset();
  const ast = parseJs(src);
  const render = (n, ctx) => { // trả về mã của node sau khi dịch
    const edits = []; visit(n, ctx, edits, true);
    return splice(src, n.start, n.end, edits);
  };
  const visit = (n, ctx0, edits, top) => {
    const ctx = pushCtx(ctx0, n);
    if (n.type === 'ImportDeclaration' || n.type === 'ExportAllDeclaration') return;
    if (n.type === 'Literal' && n.regex) {
      const r = dict.regex[n.raw]; if (r) edits.push([n.start, n.end, r]);
      else if (HAN.test(n.raw) && !Object.hasOwn(dict.regex, n.raw)) dict.missing.push({ where: `${file}:${n.loc.start.line}`, ctx: 'regex', text: n.raw });
      return;
    }
    if (n.type === 'Property' && !n.computed && isStrLit(n.key)) {
      const v = dict.get(n.key.value, ctx, `${file}:${n.loc.start.line}`);
      if (v !== null) edits.push([n.key.start, n.key.end, q(v)]);
      visit(n.value, ctx, edits); return;
    }
    if (n.type === 'ExpressionStatement' && n.directive) return;
    if (n.type === 'TaggedTemplateExpression') { children(n).forEach((c) => visit(c, ctx, edits)); return; }
    if (isUnit(n)) {
      const u = toUnit(n);
      const v = dict.get(u.msg, ctx, `${file}:${n.loc.start.line}`);
      if (v === null) { u.exprs.forEach((e) => visit(e, ctx, edits)); return; }
      const parts = v.split(/⟦(\d+)⟧/), code = [];
      parts.forEach((p, i) => {
        if (i % 2) {
          const e = u.exprs[+p]; if (!e) throw new Error(`${file}:${n.loc.start.line} bản dịch gọi chỗ trống ⟦${p}⟧ không có: ${v}`);
          const c = render(e, ctx);
          code.push(/^(Identifier|MemberExpression|CallExpression|Literal)$/.test(e.type) ? c : `(${c})`);
        } else if (p) code.push(q(p));
      });
      if (!parts[0] && parts.length > 1 && !(parts[2] && parts.length > 2)) code.unshift("''"); // luôn là phép nối chuỗi
      const s = code.length ? code.join(' + ') : "''";
      edits.push([n.start, n.end, n.type === 'TemplateLiteral' && code.length > 1 ? `(${s})` : s]);
      return;
    }
    children(n).forEach((c) => visit(c, ctx, edits));
  };
  const edits = []; visit(ast, [], edits);
  return splice(src, 0, src.length, edits);
}

function splice(src, from, to, edits) {
  let out = '', at = from;
  for (const [s, e, t] of edits.sort((a, b) => a[0] - b[0])) { out += src.slice(at, s) + t; at = e; }
  return out + src.slice(at, to);
}

// ---- HTML: chữ giữa thẻ và các thuộc tính hiện ra màn hình ----
export const ATTRS = new Set(['title', 'placeholder', 'aria-label', 'alt', 'content', 'value', 'data-tip', 'data-title', 'label']);
// Chữ Trung viết liền sát thẻ <b>, chữ Việt cần dấu cách ở chỗ giáp
const ke = (n) => {
  const anh = n.parentNode?.childNodes || [], i = anh.indexOf(n);
  return { sauB: anh[i - 1]?.tagName === 'b', truocB: anh[i + 1]?.tagName === 'b' };
};
export function htmlUnits(src) {
  const out = [];
  const walk = (n, tag) => {
    if (n.nodeName === '#text') {
      const L = n.sourceCodeLocation;
      if (L && !['script', 'style'].includes(tag)) out.push({ kind: 'text', s: L.startOffset, e: L.endOffset, raw: src.slice(L.startOffset, L.endOffset), tag, ...ke(n) });
    }
    for (const a of n.attrs || []) {
      const L = n.sourceCodeLocation?.attrs?.[a.name] ?? n.sourceCodeLocation?.startTag?.attrs?.[a.name];
      if (L) out.push({ kind: 'attr', name: a.name, s: L.startOffset, e: L.endOffset, raw: src.slice(L.startOffset, L.endOffset), tag: n.tagName, id: n.attrs.find((x) => x.name === 'id')?.value });
    }
    (n.childNodes || []).forEach((c) => walk(c, n.tagName));
    if (n.content) walk(n.content, 'template');
  };
  walk(parseHtml(src, { sourceCodeLocationInfo: true }), '');
  return out;
}
export const attrVal = (raw) => { const m = raw.match(/^([^=]+=)(["'])([\s\S]*)\2$/); return m && { pre: m[1] + m[2], v: m[3], post: m[2] }; };

export function translateHtml(src, dict, file) {
  dict.reset();
  const edits = [];
  for (const u of htmlUnits(src)) {
    const line = `${file}:${src.slice(0, u.s).split('\n').length}`;
    if (u.kind === 'text') {
      const t = u.raw.trim(); if (!t) continue;
      let v = dict.get(t, ['html', u.tag], line);
      if (v === null) continue;
      if (u.sauB && /^[\p{L}\p{N}(“]/u.test(v)) v = ' ' + v;
      if (u.truocB && /[\p{L}\p{N}.,;:!?)”]$/u.test(v)) v += ' ';
      edits.push([u.s, u.e, u.raw.replace(t, () => v)]);
    } else {
      const a = attrVal(u.raw); if (!a) continue;
      if (u.tag === 'html' && u.name === 'lang') { edits.push([u.s, u.e, 'lang="vi"']); continue; }
      const v = dict.get(a.v, ['html', u.tag, u.name], line);
      if (v !== null) edits.push([u.s, u.e, a.pre + v.replaceAll(a.post, a.post === '"' ? '&quot;' : '&#39;') + a.post]);
    }
  }
  return splice(src, 0, src.length, edits);
}
