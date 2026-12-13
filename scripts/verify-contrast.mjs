#!/usr/bin/env node
/**
 * Alpha（奥法）设计系统 —— WCAG 2.1 语义令牌对比度「只读审计」脚本
 *
 * 用途：解析三份 CSS 产物，构建 light（base + theme-light）/ dark（base + theme-dark）
 *       两套变量表，把语义文本/图标令牌与语义背景令牌配对，按 WCAG 2.1 相对亮度
 *       公式计算对比度，如实列出真实存在的低对比组合（含 rgba alpha 合成）。
 *
 * 约定：纯 Node.js ESM，仅用 node: 内置模块，零第三方依赖；
 *       全程只读（readFileSync / existsSync / statSync），不写任何文件、不写缓存；
 *       不依赖 cwd（基于 import.meta.url 定位项目根）；CRLF / 多行声明 / 注释 /
 *       :root 与 [data-theme] 多选择器全部兼容。
 * 用法：node scripts/verify-contrast.mjs [--strict] [--json] [--top=N]
 * 退出码：默认报告模式恒为 0（设计现状审计，不该让 CI 无谓红灯）；
 *         --strict 下「严重（<3:1）」命中时为 1。
 */

import { readFileSync, existsSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, relative } from 'node:path';

// ────────────────────────────── 1. 路径与参数 ──────────────────────────────
const root = fileURLToPath(new URL('../', import.meta.url));
const cssDir = join(root, 'design-tokens', 'dist', 'css');
const dtcgPath = join(root, 'design-tokens', 'design-tokens.json');
const PRODUCTS = ['base.css', 'theme-light.css', 'theme-dark.css'];

const argv = process.argv.slice(2);
const STRICT = argv.includes('--strict');
const JSON_OUT = argv.includes('--json');
const HELP = argv.includes('--help') || argv.includes('-h');
const topArg = argv.find((a) => /^--top=\d+$/.test(a));
const TOP_N = topArg ? Math.max(1, Math.min(200, Number(topArg.slice(6)))) : 15;
const UNKNOWN_ARGS = argv.filter((a) => !['--strict', '--json', '--help', '-h'].includes(a) && !/^--top=\d+$/.test(a));

const rel = (abs) => relative(root, abs).replace(/\\/g, '/');
const isFile = (abs) => existsSync(abs) && statSync(abs).isFile();
const sizeOf = (abs) => (isFile(abs) ? statSync(abs).size : 0);
const readText = (abs) => readFileSync(abs, 'utf8');
const log = (...a) => { if (!JSON_OUT) console.log(...a); };
const section = (title) => log(`\n── ${title} ──`);

// 入口置于文件末尾（避免模块顶层 const 的 TDZ）。

// ────────────────────────────── 2. 通用工具 ──────────────────────────────
// 等长空格替换 /* */ 注释，保留 \r / \n 以便还原行号；兼容 CRLF。
function stripBlockComments(text) {
  return text.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\r\n]/g, ' '));
}
// 行注释（CSS 不常见，但避免误伤 https:// 与字符串，只剔除空白后出现的 //）
function stripLineComments(text) {
  return text.replace(/(^|[\t ])\/\/[^\r\n]*/gm, '$1');
}
function lineAt(text, index) {
  let line = 1;
  for (let i = 0; i < index && i < text.length; i++) if (text[i] === '\n') line++;
  return line;
}
// 中文按 2 列宽对齐（仅用于表格排版）
function width(s) {
  let w = 0;
  for (const ch of String(s)) w += /[\u1100-\u115f\u2e80-\ua4cf\ua960-\ua97f\uac00-\ud7a3\uf900-\ufaff\ufe30-\ufe6f\uff00-\uff60\uffe0-\uffe6]/.test(ch) ? 2 : 1;
  return w;
}
function pad(s, n, right = false) {
  const gap = ' '.repeat(Math.max(0, n - width(s)));
  return right ? gap + s : s + gap;
}
const r2 = (n) => n.toFixed(2);

// ────────────────────────────── 3. CSS 产物解析 ──────────────────────────────
/**
 * 解析 CSS 中所有 --xxx: 值; 声明。
 * 先剔除注释（等长），再按「选择器 { 声明块 }」切块（支持 :root, [data-theme="light"]
 * 这类逗号分隔的多选择器、跨行选择器、CRLF），块内按 ; 切分声明（支持多行值）。
 */
function parseCss(text, source) {
  const clean = stripLineComments(stripBlockComments(text));
  const out = [];
  const blockRe = /([^{}]*)\{([^{}]*)\}/g;
  for (const block of clean.matchAll(blockRe)) {
    const selector = block[1].replace(/\s+/g, ' ').trim() || '(无选择器)';
    const body = block[2];
    let cursor = block.index + block[1].length + 1; // 声明块起点下标
    const decls = body.split(';');
    for (const decl of decls) {
      const m = decl.match(/^\s*(--[A-Za-z0-9_-]+)\s*:([\s\S]*)$/);
      if (m) {
        out.push({
          name: m[1],
          raw: m[2].trim(),
          selector,
          source,
          line: lineAt(clean, cursor + (m.index ?? 0)),
        });
      }
      cursor += decl.length + 1;
    }
  }
  return out;
}
function buildVars(declLists) {
  const vars = new Map();
  for (const decls of declLists) {
    for (const d of decls) vars.set(d.name, d); // 后者覆盖前者（base → theme-*）
  }
  return vars;
}

// ────────────────────────────── 4. 颜色字面量 / 引用链解析 ──────────────────────────────
function num(v, scale) {
  const s = String(v).trim();
  if (!s) return null;
  if (s.endsWith('%')) {
    const n = Number(s.slice(0, -1));
    return Number.isFinite(n) ? (n / 100) * scale : null;
  }
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}
/** 返回 {r,g,b,a}（通道 0..255，a 0..1）或 null */
function parseColorLiteral(raw) {
  const s = String(raw).trim();
  const hex = s.match(/^#([0-9a-fA-F]{3,8})$/);
  if (hex) {
    let h = hex[1];
    if ([3, 4].includes(h.length)) h = [...h].map((c) => c + c).join('');
    if (h.length !== 6 && h.length !== 8) return null;
    const p = (i) => parseInt(h.slice(i, i + 2), 16);
    return { r: p(0), g: p(2), b: p(4), a: h.length === 8 ? p(6) / 255 : 1 };
  }
  const fn = s.match(/^(rgba?)\s*\(([\s\S]*)\)$/i);
  if (fn) {
    // 同时兼容 rgb(1,2,3)、rgba(1,2,3,.5)、CSS Color 4 的 rgb(1 2 3 / .5)
    const parts = fn[2].trim().split(/\s*[,/]\s*|\s+/).filter(Boolean);
    if (parts.length < 3 || parts.length > 4) return null;
    const r = num(parts[0], 255), g = num(parts[1], 255), b = num(parts[2], 255);
    const a = parts.length === 4 ? num(parts[3], 1) : 1;
    if ([r, g, b, a].some((x) => x === null)) return null;
    const clamp = (x) => Math.max(0, Math.min(255, x));
    return { r: clamp(r), g: clamp(g), b: clamp(b), a: Math.max(0, Math.min(1, a)) };
  }
  // 常见 CSS 颜色关键字（保持可解析性，不做静默跳过）
  const KEYWORDS = { white: '#ffffff', black: '#000000', transparent: 'rgba(0,0,0,0)' };
  if (Object.hasOwn(KEYWORDS, s.toLowerCase())) return parseColorLiteral(KEYWORDS[s.toLowerCase()]);
  return null;
}
function lookupPath(obj, segs) {
  let n = obj;
  for (const s of segs) {
    if (!n || typeof n !== 'object' || !Object.hasOwn(n, s)) return undefined;
    n = n[s];
  }
  return n;
}
/** 构造解析器：支持 #hex / rgb() / rgba() / {dotted.path} / var(--x[,fallback]) 及任意深度引用链 */
function makeResolver(vars, dtcg) {
  function resolve(raw, seen = new Set(), chain = []) {
    const s = String(raw ?? '').trim();
    if (!s) return { ok: false, reason: '空值' };
    if (chain.length > 24) return { ok: false, reason: '引用链过深（>24 层）' };
    const literal = parseColorLiteral(s);
    if (literal) return { ok: true, color: literal, chain };

    // DTCG 引用：{color.raw.white} / {semantic.light.text.default}
    const brace = s.match(/^\{([^{}]+)\}$/);
    if (brace) {
      const path = brace[1].trim();
      if (seen.has(`{${path}}`)) return { ok: false, reason: `循环引用 {${path}}` };
      const nextSeen = new Set(seen).add(`{${path}}`);
      const flat = path.replace(/\./g, '-');
      const candidates = [
        `--${flat}`,
        `--${path}`,
        `--color-${flat.replace(/^color-/, '')}`,
      ];
      for (const c of [...new Set(candidates)]) {
        if (vars.has(c)) {
          const r = resolve(vars.get(c).raw, nextSeen, [...chain, c]);
          if (r.ok) return r;
        }
      }
      if (dtcg) {
        const node = lookupPath(dtcg, path.split('.'));
        const value = node && typeof node === 'object' ? node.$value : node;
        if (typeof value === 'string' || typeof value === 'number') {
          const r = resolve(String(value), nextSeen, [...chain, `{${path}}`]);
          if (r.ok) return r;
        }
      }
      return { ok: false, reason: `引用 {${path}} 无法解析（变量表与 design-tokens.json 均无对应项）` };
    }

    // CSS 变量引用：var(--x) / var(--x, fallback)
    if (/^var\(/i.test(s) && s.endsWith(')')) {
      const inner = s.slice(4, -1);
      const comma = inner.indexOf(',');
      const name = (comma < 0 ? inner : inner.slice(0, comma)).trim();
      const fallback = comma < 0 ? null : inner.slice(comma + 1).trim();
      if (!/^--[A-Za-z0-9_-]+$/.test(name)) return { ok: false, reason: `var() 引用名非法：${name || '(空)'}` };
      if (seen.has(name)) return { ok: false, reason: `循环引用 ${name}` };
      const nextSeen = new Set(seen).add(name);
      let innerReason = null;
      if (vars.has(name)) {
        const r = resolve(vars.get(name).raw, nextSeen, [...chain, name]);
        if (r.ok) return r;
        innerReason = `引用 ${name}：${r.reason}`;
      }
      // 引用目标解析失败时仍尝试 fallback
      if (fallback !== null && fallback !== '') {
        const f = resolve(fallback, nextSeen, [...chain, `${name}(fallback)`]);
        if (f.ok) return f;
        return { ok: false, reason: `${innerReason || `引用 ${name} 未定义`}；fallback 亦失败（${f.reason}）` };
      }
      return { ok: false, reason: innerReason || `引用 ${name} 未定义且无 fallback` };
    }
    return { ok: false, reason: `不支持的颜色值格式：${s.length > 72 ? s.slice(0, 72) + '…' : s}` };
  }
  return resolve;
}

// ────────────────────────────── 5. WCAG 2.1 计算 ──────────────────────────────
function srgbChannel(c) {
  const x = c / 255;
  return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
}
function luminance({ r, g, b }) {
  return 0.2126 * srgbChannel(r) + 0.7152 * srgbChannel(g) + 0.0722 * srgbChannel(b);
}
function contrastRatio(a, b) {
  const l1 = luminance(a), l2 = luminance(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}
/** alpha 合成：前景色按自身 alpha 与不透明背景混合（sRGB 通道加权） */
function composite(fg, bg) {
  const a = fg.a;
  return {
    r: a * fg.r + (1 - a) * bg.r,
    g: a * fg.g + (1 - a) * bg.g,
    b: a * fg.b + (1 - a) * bg.b,
    a: 1,
  };
}
function fmtColor(c) {
  const q = (x) => Math.round(Math.max(0, Math.min(255, x)));
  if (c.a >= 0.999) return '#' + [q(c.r), q(c.g), q(c.b)].map((x) => x.toString(16).padStart(2, '0')).join('');
  return `rgba(${q(c.r)}, ${q(c.g)}, ${q(c.b)}, ${Number(c.a.toFixed(3))})`;
}
const grade = (ratio) => ratio >= 4.5 ? '通过' : ratio >= 3 ? '警告' : '严重';
const GRADE_MARK = { 通过: '✅ PASS', 警告: '⚠️ WARN', 严重: '❌ 严重' };

// ────────────────────────────── 6. 基准自测 ──────────────────────────────
function selfTest() {
  const cases = [
    { name: '#000000 / #ffffff', a: '#000000', b: '#ffffff', expected: 21, tol: 1e-6, label: '21.00:1' },
    { name: '#777777 / #ffffff', a: '#777777', b: '#ffffff', expected: 4.478, tol: 0.01, label: '≈4.48:1' },
    { name: 'rgba(0,0,0,0.5) 合成于 #ffffff', a: 'rgba(0, 0, 0, 0.5)', b: '#ffffff', expected: 3.977, tol: 0.01, label: '≈3.98:1', alpha: true },
  ];
  return cases.map((c) => {
    const resolve = makeResolver(new Map(), null);
    const A = resolve(c.a).color, B = resolve(c.b).color;
    const actual = c.alpha ? contrastRatio(composite(A, B), B) : contrastRatio(A, B);
    const pass = Math.abs(actual - c.expected) <= c.tol;
    return { name: c.name, expected: c.expected, expectedLabel: c.label, actual: Number(actual.toFixed(6)), ratio: r2(actual), pass };
  });
}

// ────────────────────────────── 7. 解析器内存自测 ──────────────────────────────
/** 合成样本全在内存中，不写任何文件；覆盖 CRLF / 注释 / 多行 / 多选择器 / 引用链 / 无法解析 */
function parserSelfTest() {
  const cases = [];
  const check = (name, cond, detail) => cases.push({ name, pass: !!cond, detail });

  const crlf = ':root,\r\n[data-theme="light"] {\r\n' +
    '  /* 注释里的 --fake: #000000; 不应被解析 */\r\n' +
    '  --a: #fcfc30;\r\n  --b:\r\n    rgba(1, 2, 3, 0.5);\r\n}\r\n';
  const decls = parseCss(crlf, 'synthetic.css');
  check('CRLF + 注释剔除 + 多行声明 + 逗号多选择器',
    decls.length === 2 && decls[0].name === '--a' && decls[1].name === '--b' && decls[1].raw === 'rgba(1, 2, 3, 0.5)' &&
    decls[0].selector === ':root, [data-theme="light"]' && !decls.some((d) => d.name === '--fake'),
    `解析到 ${decls.length} 个声明：${decls.map((d) => d.name).join(', ')}；选择器「${decls[0]?.selector}」`);

  const vt = new Map([
    ['--x', { name: '--x', raw: 'var(--y, #000000)' }],
    ['--y', { name: '--y', raw: '{color.raw.white}' }],
    ['--z', { name: '--z', raw: '{color.neutral.50}' }],
    ['--color-neutral-50', { name: '--color-neutral-50', raw: '#fafafa' }],
    ['--loop', { name: '--loop', raw: 'var(--loop)' }],
    ['--bad', { name: '--bad', raw: 'url(foo.png)' }],
    ['--hex8', { name: '--hex8', raw: '#3640f580' }],
  ]);
  const dtcgStub = { color: { raw: { white: { $value: '#ffffff' } } } };
  const rs = makeResolver(vt, dtcgStub);
  const chain = rs('var(--x)');
  check('引用链 var(--x) → var(--y) → {color.raw.white} → $value',
    chain.ok && fmtColor(chain.color) === '#ffffff' && chain.chain.length === 3,
    chain.ok ? `解析为 ${fmtColor(chain.color)}，链 ${chain.chain.join(' → ')}` : chain.reason);
  const z = rs('{color.neutral.50}');
  check('{...} 引用映射到变量表 --color-neutral-50', z.ok && fmtColor(z.color) === '#fafafa', z.ok ? fmtColor(z.color) : z.reason);
  const fb = rs('var(--undefined, #777777)');
  check('var(--x, fallback) 回退值', fb.ok && fmtColor(fb.color) === '#777777', fb.ok ? fmtColor(fb.color) : fb.reason);
  const loop = rs('var(--loop)');
  check('循环引用被识别为「无法解析」', !loop.ok && /循环引用/.test(loop.reason), loop.reason);
  const bad = rs('url(foo.png)');
  check('非法色值被识别为「无法解析」', !bad.ok && /不支持的颜色值格式/.test(bad.reason), bad.reason);
  const h8 = rs('#3640f580');
  check('8 位 #hex 解析出 alpha', h8.ok && Math.abs(h8.color.a - 128 / 255) < 1e-6,
    h8.ok ? `${fmtColor(h8.color)}（a=${h8.color.a.toFixed(3)}）` : h8.reason);
  return cases;
}

// ────────────────────────────── 8. 配对审计 ──────────────────────────────
const FG_RE = /^--(text|icon)-/;
const BG_RE = /^--background-/;
const SPOT_FG_RE = /^--(text|icon)-inverted-/;
const SPOT_BG_RE = /^--container-(primary|secondary|neutral-emphasis)-/;

function pick(vars, re) {
  return [...vars.entries()].filter(([name]) => re.test(name))
    .sort((a, b) => a[0].localeCompare(b[0])).map(([, d]) => d);
}
/** 背景若半透明，先与该主题的默认背景（不透明）合成；找不到则合成到白色 */
function flattenBackground(c, backdrop) {
  return c.a >= 0.999 ? c : composite(c, backdrop);
}
function runPairs(fgList, bgList, resolve, backdrop) {
  const combos = [];
  const unparseable = new Map(); // name → { name, raw, reason, role, affected }
  const note = (d, role, reason, affected = 1) => {
    const key = `${role}:${d.name}`;
    const cur = unparseable.get(key);
    if (cur) cur.affected += affected;
    else unparseable.set(key, { name: d.name, raw: d.raw, role, reason, source: d.source, line: d.line, affected });
  };
  for (const fg of fgList) {
    const fr = resolve(fg.raw);
    if (!fr.ok) { note(fg, '前景', fr.reason, bgList.length); continue; }
    for (const bg of bgList) {
      const br = resolve(bg.raw);
      if (!br.ok) { note(bg, '背景', br.reason); continue; }
      const bgFlat = flattenBackground(br.color, backdrop);
      const fgFlat = fr.color.a >= 0.999 ? fr.color : composite(fr.color, bgFlat);
      const ratio = contrastRatio(fgFlat, bgFlat);
      combos.push({
        fg: fg.name, fgRaw: fg.raw, fgColor: fmtColor(fr.color), fgFlat: fmtColor(fgFlat),
        bg: bg.name, bgRaw: bg.raw, bgColor: fmtColor(br.color), bgFlat: fmtColor(bgFlat),
        composited: fr.color.a < 0.999 || br.color.a < 0.999,
        chain: fr.chain, ratio: Number(ratio.toFixed(4)), level: grade(ratio),
      });
    }
  }
  const counts = {
    total: combos.length,
    pass: combos.filter((c) => c.level === '通过').length,
    warn: combos.filter((c) => c.level === '警告').length,
    severe: combos.filter((c) => c.level === '严重').length,
    unparseableVars: unparseable.size,
    unparseableCombos: [...unparseable.values()].reduce((n, u) => n + u.affected, 0),
  };
  const top = [...combos].sort((a, b) => a.ratio - b.ratio || a.fg.localeCompare(b.fg) || a.bg.localeCompare(b.bg)).slice(0, TOP_N);
  return { combos, counts, top, unparseable: [...unparseable.values()] };
}
function printTable(rows) {
  const head = ['#', '前景变量', '前景色', '背景变量', '背景色', '对比度', '等级'];
  const w = [3, 32, 22, 34, 22, 9, 10];
  log('  ' + head.map((h, i) => pad(h, w[i])).join(' '));
  log('  ' + w.map((n) => '-'.repeat(n)).join(' '));
  rows.forEach((c, i) => {
    const cells = [
      String(i + 1), c.fg, c.fgColor + (c.composited ? '*' : ''), c.bg, c.bgColor,
      `${r2(c.ratio)}:1`, c.level,
    ];
    log('  ' + cells.map((s, j) => pad(s, w[j], j === 0 || j === 5)).join(' '));
  });
  if (rows.some((c) => c.composited)) log('  * 含 alpha 合成：前景/背景已按 WCAG 要求合成后再计算，显示值为原始令牌色值。');
}
function printResult(title, r) {
  section(title);
  log(`组合 ${r.counts.total} 组：通过 ${r.counts.pass} 组，警告 ${r.counts.warn} 组，严重 ${r.counts.severe} 组`);
  log(`无法解析：${r.counts.unparseableVars} 个变量 / ${r.counts.unparseableCombos} 组受影响`);
  log(`低对比 TOP ${Math.min(TOP_N, r.counts.total)}（按对比度升序）：`);
  if (r.top.length === 0) log('  （无可计算组合）');
  else printTable(r.top);
}
function printUnparseable(label, list) {
  section(`无法解析明细 · ${label}`);
  if (list.length === 0) log('（无）');
  else for (const u of list) {
    log(`❌ ${u.name}（${u.role}，${u.source}:${u.line}）值 "${u.raw}"：${u.reason}；影响 ${u.affected} 组配对`);
  }
}

// ────────────────────────────── 8. 主流程 ──────────────────────────────
function main() {
  const fatal = [];
  const tests = selfTest();
  const parserTests = parserSelfTest();
  const products = new Map();
  const declsByFile = new Map();
  for (const name of PRODUCTS) {
    const p = join(cssDir, name);
    if (!isFile(p)) { fatal.push(`${rel(p)} 缺失`); declsByFile.set(name, []); continue; }
    try {
      const text = readText(p);
      products.set(name, text);
      declsByFile.set(name, parseCss(text, name));
      if (sizeOf(p) === 0) fatal.push(`${rel(p)} 为空文件`);
    } catch (e) { fatal.push(`${rel(p)} 读取失败：${e.message}`); declsByFile.set(name, []); }
  }
  let dtcg = null;
  try { if (isFile(dtcgPath)) dtcg = JSON.parse(readText(dtcgPath)); } catch (e) { fatal.push(`${rel(dtcgPath)} 解析失败：${e.message}`); }

  const lightVars = buildVars([declsByFile.get('base.css'), declsByFile.get('theme-light.css')]);
  const darkVars = buildVars([declsByFile.get('base.css'), declsByFile.get('theme-dark.css')]);

  const themes = {};
  for (const [themeName, vars] of [['light', lightVars], ['dark', darkVars]]) {
    const resolve = makeResolver(vars, dtcg);
    const fg = pick(vars, FG_RE), bg = pick(vars, BG_RE);
    const spotFg = pick(vars, SPOT_FG_RE), spotBg = pick(vars, SPOT_BG_RE);
    // 背景 alpha 合成的兜底底色：该主题 --background-default（若可解析且不透明），否则白
    const defDecl = vars.get('--background-default');
    const defRes = defDecl ? resolve(defDecl.raw) : { ok: false };
    const backdrop = defRes.ok && defRes.color.a >= 0.999 ? defRes.color : { r: 255, g: 255, b: 255, a: 1 };
    const mainPairs = runPairs(fg, bg, resolve, backdrop);
    const spot = runPairs(spotFg, spotBg, resolve, backdrop);
    themes[themeName] = {
      declared: vars.size,
      foreground: fg.length, background: bg.length,
      spotForeground: spotFg.length, spotBackground: spotBg.length,
      backdrop: fmtColor(backdrop),
      main: mainPairs, spot,
      severe: mainPairs.counts.severe + spot.counts.severe,
      unparseableVars: mainPairs.counts.unparseableVars + spot.counts.unparseableVars,
    };
  }

  const totalCombos = Object.values(themes).reduce((n, t) => n + t.main.counts.total + t.spot.counts.total, 0);
  const totalSevere = Object.values(themes).reduce((n, t) => n + t.severe, 0);
  const totalWarn = Object.values(themes).reduce((n, t) => n + t.main.counts.warn + t.spot.counts.warn, 0);
  const totalPass = Object.values(themes).reduce((n, t) => n + t.main.counts.pass + t.spot.counts.pass, 0);
  const totalUnparsable = Object.values(themes).reduce((n, t) => n + t.unparseableVars, 0);
  const selftestFailed = tests.filter((t) => !t.pass).length;
  const parserTestFailed = parserTests.filter((t) => !t.pass).length;
  const exitCode = STRICT && (totalSevere > 0 || selftestFailed > 0 || parserTestFailed > 0 || fatal.length > 0) ? 1 : 0;

  const worst = [...Object.entries(themes)].flatMap(([name, t]) => t.main.top.map((c) => ({ theme: name, ...c })))
    .sort((a, b) => a.ratio - b.ratio)[0];
  // 重点问题：亮黄色 secondary 令牌配浅色背景（用户关注的设计现状）
  const highlight = themes.light?.main.combos.find((c) => c.fg === '--text-secondary' && c.bg === '--background-default');
  const conclusion = worst
    ? `结论：语义令牌中确实存在 WCAG AA 不达标的组合——共 ${totalSevere} 组严重（<3:1）、${totalWarn} 组警告（3~4.5:1）；最差为 ${worst.theme} 主题 ${worst.fg}（${worst.fgColor}）配 ${worst.bg}（${worst.bgColor}）= ${r2(worst.ratio)}:1。属设计现状问题，需由设计侧修正令牌取值，本脚本不做任何修改。`
    : `结论：未发现严重（<3:1）低对比组合；已计算 ${totalCombos} 组配对，其中警告 ${totalWarn} 组。`;

  // ── JSON 输出 ──
  if (JSON_OUT) {
    const out = {
      tool: 'verify-contrast', wcag: '2.1', thresholds: { pass: 4.5, warn: 3 },
      mode: STRICT ? 'strict' : 'report', topN: TOP_N,
      selftest: tests, selftestPassed: tests.length - selftestFailed, selftestFailed,
      parserSelftest: parserTests, parserSelftestPassed: parserTests.length - parserTestFailed, parserSelftestFailed: parserTestFailed,
      highlight: highlight ? { theme: 'light', fg: highlight.fg, fgColor: highlight.fgColor, bg: highlight.bg, bgColor: highlight.bgColor, ratio: highlight.ratio } : null,
      products: PRODUCTS.map((name) => ({ file: `design-tokens/dist/css/${name}`, bytes: sizeOf(join(cssDir, name)), declarations: declsByFile.get(name).length,
        selectors: [...new Set(declsByFile.get(name).map((d) => d.selector))] })),
      dtcg: dtcg ? { semanticLightGroups: Object.keys(dtcg.semantic?.light || {}), semanticDarkGroups: Object.keys(dtcg.semantic?.dark || {}) } : null,
      themes: Object.fromEntries(Object.entries(themes).map(([k, t]) => [k, {
        declared: t.declared, foreground: t.foreground, background: t.background,
        spotForeground: t.spotForeground, spotBackground: t.spotBackground, backdrop: t.backdrop,
        main: { counts: t.main.counts, top: t.main.top, combinations: t.main.combos, unparseable: t.main.unparseable },
        spot: { counts: t.spot.counts, top: t.spot.top, combinations: t.spot.combos, unparseable: t.spot.unparseable },
      }])),
      totals: { combinations: totalCombos, pass: totalPass, warn: totalWarn, severe: totalSevere, unparseableVars: totalUnparsable },
      fatal, conclusion, exitCode,
    };
    console.log(JSON.stringify(out, null, 2));
    process.exitCode = exitCode;
    return;
  }

  // ── 中文报告 ──
  log('═══ Alpha（奥法）设计系统 · WCAG 2.1 对比度只读审计 ═══');
  log(`项目根目录：${root.replace(/\\/g, '/')}`);
  log(`模式：${STRICT ? '严格模式（--strict，严重命中 exit 1）' : '报告模式（默认，恒 exit 0）'}${JSON_OUT ? ' + JSON' : ''}；TOP N = ${TOP_N}`);
  log('判级：≥4.5:1 通过（正文 AA）｜3~4.5:1 警告（大字/图标图形 AA）｜<3:1 严重');
  log('公式：sRGB 伽马解算 → L = 0.2126R+0.7152G+0.0722B → (L亮+0.05)/(L暗+0.05)；rgba 前景按 alpha 与背景合成后计算');

  section('基准自测（WCAG 已知值）');
  for (const t of tests) log(`${t.pass ? '✅ PASS' : '❌ FAIL'} ${t.name} = ${t.ratio}:1（期望 ${t.expectedLabel}）`);
  log(`共 ${tests.length} 项：通过 ${tests.length - selftestFailed} 项，失败 ${selftestFailed} 项`);

  section('解析器自测（内存合成样本，不写文件）');
  for (const t of parserTests) log(`${t.pass ? '✅ PASS' : '❌ FAIL'} ${t.name}：${t.detail}`);
  log(`共 ${parserTests.length} 项：通过 ${parserTests.length - parserTestFailed} 项，失败 ${parserTestFailed} 项`);

  section('产物解析（CRLF / 多行 / 注释 / 多选择器）');
  for (const name of PRODUCTS) {
    const p = join(cssDir, name);
    const ds = declsByFile.get(name);
    const ok = ds.length > 0;
    const sels = [...new Set(ds.map((d) => d.selector))];
    const crlf = (products.get(name) || '').includes('\r\n') ? 'CRLF' : 'LF';
    log(`${ok ? '✅ PASS' : '❌ FAIL'} ${rel(p)}：${sizeOf(p)} 字节，${crlf}，解析到 ${ds.length} 个 --变量声明；选择器 ${sels.length} 个${sels.length ? `（${sels.join(' | ')}）` : ''}`);
  }
  if (dtcg) log(`✅ PASS ${rel(dtcgPath)}：semantic.light ${Object.keys(dtcg.semantic?.light || {}).length} 组 / semantic.dark ${Object.keys(dtcg.semantic?.dark || {}).length} 组（用于 {...} 引用链兜底解析）`);
  else log(`❌ FAIL ${rel(dtcgPath)}：不可用，{...} 引用仅按变量表解析`);
  if (UNKNOWN_ARGS.length) log(`⚠️ 忽略未知参数：${UNKNOWN_ARGS.join(', ')}`);
  if (fatal.length) for (const f of fatal) log(`❌ FAIL ${f}`);

  for (const [name, t] of Object.entries(themes)) {
    log(`\n═══ 主题 ${name}（${name === 'light' ? 'base.css + theme-light.css' : 'base.css + theme-dark.css'}）═══`);
    log(`变量表 ${t.declared} 个声明；参与审计：文本/图标 ${t.foreground} 个、背景 ${t.background} 个；反色抽查前景 ${t.spotForeground} 个、容器底 ${t.spotBackground} 个；半透明背景合成兜底底色 ${t.backdrop}`);
    log('未纳入配对的令牌（typography / spacing / border / elevation-shadow 等非文本-背景语义组）不计入本审计范围，未静默丢弃任何参与配对的值。');
    log('注：按题目要求做全量笛卡尔配对，其中 inverted-* 与浅色背景等「语义上本不该搭配」的组合也如实计入，不做绿饰；请按实际使用场景解读。');
    printResult(`主配对 · 文本/图标 × 背景（${t.foreground} × ${t.background}）`, t.main);
    printResult('反色抽查 · inverted-* × container-primary/secondary/neutral-emphasis-*', t.spot);
    printUnparseable(name, [...t.main.unparseable, ...t.spot.unparseable]);
  }

  log('\n────────────── 审计汇总 ──────────────');
  log(`共计算 ${totalCombos} 组配对：通过 ${totalPass} 组，警告 ${totalWarn} 组，严重 ${totalSevere} 组；无法解析变量 ${totalUnparsable} 个`);
  for (const [name, t] of Object.entries(themes)) {
    log(`  ${name}：主配对 严重 ${t.main.counts.severe} / 警告 ${t.main.counts.warn} / 通过 ${t.main.counts.pass}（共 ${t.main.counts.total}）；反色抽查 严重 ${t.spot.counts.severe} / 警告 ${t.spot.counts.warn} / 通过 ${t.spot.counts.pass}（共 ${t.spot.counts.total}）`);
  }
  if (highlight) log(`重点问题：light 主题 --text-secondary（${highlight.fgColor}）配 --background-default（${highlight.bgColor}）= ${r2(highlight.ratio)}:1，${highlight.level}；亮黄色次级文本在白底上几乎不可读。`);
  log(`\n${conclusion}`);
  log(`退出码：${exitCode}${STRICT ? `（严格模式；严重命中 ${totalSevere} 组${fatal.length ? `，致命错误 ${fatal.length} 项` : ''}）` : '（报告模式，恒 0）'}`);
  process.exitCode = exitCode;
}

// ────────────────────────────── 9. 入口 ──────────────────────────────
if (HELP) {
  console.log('用法：node scripts/verify-contrast.mjs [--strict] [--json] [--top=N]');
  console.log('  （默认）报告模式：输出中文审计结果，恒 exit 0');
  console.log('  --strict         ：严重（<3:1）命中时 exit 1');
  console.log('  --json           ：仅输出结构化 JSON 结果');
  console.log('  --top=N          ：低对比 TOP N（默认 15）');
  process.exitCode = 0;
} else {
  main();
}
