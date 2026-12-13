#!/usr/bin/env node
/**
 * Alpha（奥法）设计系统 —— 令牌一致性「只读审计」脚本
 *
 * 用途：接入 CI，确认 DTCG 源文件、CSS 产物与组件消费三层之间的令牌一致：
 *       源文件可解析且结构合法、三份 CSS 产物齐全、light/dark 变量集合对称、
 *       组件 var() 引用零缺失、组件无硬编码颜色、无上游命名/葡语残留。
 *
 * 约定：纯 Node.js ESM，仅用 node: 内置模块，零第三方依赖；
 *       全程只读（仅 readFileSync / statSync / readdirSync），不写任何文件、不写缓存；
 *       不依赖 cwd（基于 import.meta.url 定位项目根）；递归遍历，不用 glob 包；
 *       所有正则与换行处理兼容 CRLF。
 * 退出码：全部通过 0；任一失败 1。
 */

import { readFileSync, existsSync, statSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, relative } from 'node:path';

// ────────────────────────────── 1. 定位项目根 ──────────────────────────────
const root = fileURLToPath(new URL('../', import.meta.url));
const tokenDir = join(root, 'design-tokens');
const cssDistDir = join(tokenDir, 'dist', 'css');
const componentsDir = join(root, 'packages', 'react', 'src', 'components');

const dtcgPath = join(tokenDir, 'design-tokens.json');
const flatPath = join(tokenDir, 'tokens-flat.json');
const configPath = join(tokenDir, 'style-dictionary.config.js');
const PRODUCTS = ['base.css', 'theme-light.css', 'theme-dark.css'];

const rel = (abs) => relative(root, abs).replace(/\\/g, '/');
const isFile = (abs) => existsSync(abs) && statSync(abs).isFile();
const sizeOf = (abs) => (isFile(abs) ? statSync(abs).size : 0);
const readText = (abs) => readFileSync(abs, 'utf8');

// ────────────────────────────── 2. 结果收集 ──────────────────────────────
const results = [];
function record(ok, label, detail = '') {
  results.push({ ok: !!ok, label, detail });
  console.log(`${ok ? '✅ PASS' : '❌ FAIL'} ${label}${detail ? `：${detail}` : ''}`);
}
function section(title) {
  console.log(`\n── ${title} ──`);
}
function finish() {
  const failed = results.filter((r) => !r.ok);
  console.log('\n────────────── 审计汇总 ──────────────');
  console.log(`共 ${results.length} 项：通过 ${results.length - failed.length} 项，失败 ${failed.length} 项`);
  if (failed.length > 0) {
    console.error('\n❌ 令牌一致性审计失败，失败项明细：');
    for (const f of failed) console.error(`  • ${f.label}：${f.detail || '校验未通过'}`);
    process.exit(1);
  }
  console.log('\n✅ 令牌一致性审计通过：源、产物、组件三层令牌一致，无残留与硬编码颜色。');
  process.exit(0);
}

// ────────────────────────────── 3. 通用解析工具 ──────────────────────────────
// 剔除 /* */ 注释时用等长空格替代（保留 \r / \n），以便凭下标还原行号；兼容 CRLF。
function stripBlockComments(text) {
  return text.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\r\n]/g, ' '));
}
function extractBlockComments(text) {
  return [...text.matchAll(/\/\*[\s\S]*?\*\//g)];
}
// 仅剔除「行首/空白后」的 // 行注释，避免误伤 https:// 与字符串内容。
function stripLineComments(text) {
  return text.replace(/(^|[\t ])\/\/[^\r\n]*/gm, '$1');
}
function lineAt(text, index) {
  let line = 1;
  for (let i = 0; i < index && i < text.length; i++) {
    if (text[i] === '\n') line++;
  }
  return line;
}
// 递归遍历，不依赖 glob 包；结果按路径排序保证 CI 输出稳定。
function walk(dir, accept) {
  const out = [];
  const visit = (d) => {
    if (!existsSync(d) || !statSync(d).isDirectory()) return;
    for (const entry of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, entry.name);
      if (entry.isDirectory()) visit(p);
      else if (entry.isFile() && accept(entry.name)) out.push(p);
    }
  };
  visit(dir);
  return out.sort((a, b) => rel(a).localeCompare(rel(b)));
}
// CSS 自定义变量「定义」：--xxx: （声明处），不含注释。
const DEF_RE = /(--[A-Za-z0-9_-]+)\s*:/g;
// CSS var() 引用：var(--xxx) / var(--xxx, fallback)，全文匹配可覆盖嵌套 var()。
const REF_RE = /var\(\s*(--[A-Za-z0-9_-]+)/g;
function definitionsOf(text) {
  return [...stripBlockComments(text).matchAll(DEF_RE)];
}
function setOfDefs(text) {
  return new Set(definitionsOf(text).map((m) => m[1]));
}
// 硬编码颜色：#hex、rgb(、rgba(、hsl(、hsla(
const HARD_COLOR_RE = /#[0-9a-fA-F]{3,8}\b|\b(?:rgb|rgba|hsl|hsla)\s*\([^)]*\)/g;
const ALLOWED_KEYWORD_RE = /\b(?:currentColor|transparent|inherit)\b/gi;

// ────────────────────────────── 4. 载入只读快照 ──────────────────────────────
const cssFiles = walk(componentsDir, (n) => n.endsWith('.module.css'));
const tsxFiles = walk(componentsDir, (n) => n.endsWith('.tsx'));
const cssSnapshot = new Map();
for (const f of cssFiles) cssSnapshot.set(f, readText(f));
const tsxSnapshot = new Map();
for (const f of tsxFiles) tsxSnapshot.set(f, readText(f));
const productSnapshot = new Map();
for (const name of PRODUCTS) {
  const p = join(cssDistDir, name);
  if (isFile(p)) productSnapshot.set(name, readText(p));
}

// ────────────────────────────── 5. 校验 1：JSON 与 DTCG ──────────────────────────────
const DTCG_DOLLAR_KEYS = new Set([
  '$value', '$type', '$description', '$extensions', '$deprecated', '$schema', '$metadata'
]);
function validateDtcg(node, pathStr, issues, counter) {
  const keys = Object.keys(node);
  if (keys.includes('$value')) {
    counter.leaves++;
    const v = node.$value;
    if (v === undefined || v === null) {
      issues.push(`${pathStr}: $value 为空值`);
    } else if (v && typeof v === 'object' && !Array.isArray(v)) {
      // 复合值（typography.$value）：子项必须是普通键 + 字符串/数值
      for (const [ck, cv] of Object.entries(v)) {
        if (ck.startsWith('$')) issues.push(`${pathStr}: 复合值子项含非法 $ 键 ${ck}`);
        else if (typeof cv !== 'string' && typeof cv !== 'number') {
          issues.push(`${pathStr}: 复合值子项 ${ck} 既非字符串也非数值`);
        }
      }
    } else if (typeof v !== 'string' && typeof v !== 'number') {
      issues.push(`${pathStr}: $value 类型非法（${typeof v}）`);
    }
    for (const k of keys) {
      if (k.startsWith('$') && !DTCG_DOLLAR_KEYS.has(k)) issues.push(`${pathStr}: 叶子含未知 $ 属性 ${k}`);
      if (!k.startsWith('$')) issues.push(`${pathStr}: 含 $value 的叶子又混入了分组键 ${k}`);
    }
    return;
  }
  // 分组节点：$ 键为元数据，其余键必须是子对象（分组或叶子）
  for (const k of keys) {
    if (k.startsWith('$')) {
      if (!DTCG_DOLLAR_KEYS.has(k)) issues.push(`${pathStr}: 分组含未知 $ 属性 ${k}`);
      continue;
    }
    const child = node[k];
    if (child && typeof child === 'object' && !Array.isArray(child)) {
      validateDtcg(child, `${pathStr}.${k}`, issues, counter);
    } else {
      issues.push(`${pathStr}.${k}: 分组子节点为裸值/数组，缺 $value（不符合 DTCG）`);
    }
  }
}
function countTerminals(node, counter) {
  if (node === null || typeof node !== 'object') {
    if (typeof node === 'string' || typeof node === 'number') counter.n++;
    return;
  }
  for (const v of Object.values(node)) countTerminals(v, counter);
}

console.log('═══ Alpha（奥法）设计系统 · 令牌一致性只读审计 ═══');
console.log(`项目根目录：${root.replace(/\\/g, '/')}`);
console.log('（下列 6 组校验按依赖顺序执行，全程只读）');

section('校验 1 · 令牌源文件 JSON 可解析 / DTCG 结构合法');
let dtcg = null;
let flat = null;
for (const [path, key] of [[dtcgPath, 'dtcg'], [flatPath, 'flat']]) {
  let value = null;
  let error = '';
  try {
    value = JSON.parse(readText(path));
  } catch (e) {
    error = e.message;
  }
  record(!error && value !== null && typeof value === 'object' && !Array.isArray(value),
    `${rel(path)} 可 JSON.parse`,
    error ? `解析失败：${error}` : `解析成功（${sizeOf(path)} 字节，顶层 ${Object.keys(value).length} 个键）`);
  if (key === 'dtcg') dtcg = value;
  else flat = value;
}
const dtcgCounter = { leaves: 0 };
const issues = [];
if (dtcg && typeof dtcg === 'object' && !Array.isArray(dtcg)) validateDtcg(dtcg, '$', issues, dtcgCounter);
else issues.push('design-tokens.json 顶层不是对象，无法校验 DTCG 结构');
record(issues.length === 0 && dtcgCounter.leaves > 0,
  'design-tokens.json DTCG 结构合法（叶子含 $value，允许 $type 等 DTCG 属性）',
  `共 ${dtcgCounter.leaves} 个 $value 叶子；非法结构 ${issues.length} 处` +
    (issues.length ? `：\n       - ${issues.slice(0, 20).join('\n       - ')}${issues.length > 20 ? `\n       - ……另有 ${issues.length - 20} 处` : ''}` : ''));
const flatCounter = { n: 0 };
if (flat && typeof flat === 'object') countTerminals(flat, flatCounter);
record(flatCounter.n > 0, 'tokens-flat.json 扁平值可遍历（非 DTCG，仅统计终值）',
  `共 ${flatCounter.n} 个终值叶子（字符串/数值）`);

// ────────────────────────────── 6. 校验 2：三份 CSS 产物 ──────────────────────────────
section('校验 2 · 三份 CSS 产物存在、非空且可解析变量定义');
const productDefs = new Map();
for (const name of PRODUCTS) {
  const p = join(cssDistDir, name);
  const text = productSnapshot.get(name);
  const defs = text === undefined ? new Set() : setOfDefs(text);
  productDefs.set(name, defs);
  record(isFile(p) && sizeOf(p) > 0 && defs.size > 0,
    `${rel(p)} 存在、非空且解析到 --变量定义`,
    !isFile(p) ? '文件缺失' : sizeOf(p) === 0 ? '文件为空' :
      `${sizeOf(p)} 字节，${defs.size} 个 --变量定义${defs.size === 0 ? '（未解析到任何定义）' : ''}`);
}
const baseDefs = productDefs.get('base.css');
const lightDefs = productDefs.get('theme-light.css');
const darkDefs = productDefs.get('theme-dark.css');

// ────────────────────────────── 7. 校验 3：light / dark 集合一致 ──────────────────────────────
section('校验 3 · light / dark 定义的变量集合完全一致');
const missingInDark = [...lightDefs].filter((v) => !darkDefs.has(v)).sort();
const extraInDark = [...darkDefs].filter((v) => !lightDefs.has(v)).sort();
record(missingInDark.length === 0, 'dark 无缺失变量（light ⊆ dark）',
  `light ${lightDefs.size} 个 / dark ${darkDefs.size} 个；缺失 ${missingInDark.length} 个` +
    (missingInDark.length ? `：${missingInDark.join(', ')}` : ''));
record(extraInDark.length === 0, 'dark 无多余变量（dark ⊆ light）',
  `多余 ${extraInDark.length} 个` + (extraInDark.length ? `：${extraInDark.join(', ')}` : ''));
record(missingInDark.length === 0 && extraInDark.length === 0 && lightDefs.size > 0,
  'light / dark 集合严格相等',
  lightDefs.size === darkDefs.size && missingInDark.length === 0 && extraInDark.length === 0
    ? `两侧各 ${lightDefs.size} 个变量，完全一致`
    : `不一致：light ${lightDefs.size} 个，dark ${darkDefs.size} 个`);

// ────────────────────────────── 8. 校验 4：组件 var() 引用零缺失 ──────────────────────────────
section('校验 4 · 组件 var() 引用全部有定义（先剔除注释）');
// 组件内自定义变量定义：CSS 声明处 --xxx:
const localDefs = new Set();
const localDefDetail = [];
for (const [f, text] of cssSnapshot) {
  for (const m of definitionsOf(text)) {
    localDefs.add(m[1]);
    localDefDetail.push(`${rel(f)}:${lineAt(text, m.index)} → ${m[1]}`);
  }
}
// TSX 内联 style 注入的自定义变量名：'--xxx' / "--xxx" 字面量（块注释与行注释已剔除）
const inlineDefs = new Set();
for (const [f, text] of tsxSnapshot) {
  const clean = stripLineComments(stripBlockComments(text));
  for (const m of clean.matchAll(/['"](--[A-Za-z0-9_-]+)['"]/g)) inlineDefs.add(m[1]);
}
record(cssFiles.length > 0 && localDefs.size > 0 && inlineDefs.size > 0,
  '扫描器有效性（组件内部自定义变量定义与 TSX 内联变量均已纳入）',
  `${cssFiles.length} 个 module.css / ${tsxFiles.length} 个 tsx；CSS 内定义 ${localDefDetail.length} 处（${localDefs.size} 个不同变量：` +
    `${[...localDefs].sort().join(', ')}）；TSX 内联 ${inlineDefs.size} 个（${[...inlineDefs].sort().join(', ')}）`);

// 已定义集合 = base.css ∪ theme-light.css ∪ 组件 CSS 内部定义 ∪ TSX 内联定义
const defined = new Set([...baseDefs, ...lightDefs, ...localDefs, ...inlineDefs]);
// 引用：仅统计剔除 /* */ 注释后的 var(--xxx)
const refCount = { occurrences: 0 };
const missingRefs = new Map(); // var → Set(文件:行号)
for (const [f, text] of cssSnapshot) {
  const clean = stripBlockComments(text);
  for (const m of clean.matchAll(REF_RE)) {
    refCount.occurrences++;
    if (!defined.has(m[1])) {
      if (!missingRefs.has(m[1])) missingRefs.set(m[1], new Set());
      missingRefs.get(m[1]).add(`${rel(f)}:${lineAt(clean, m.index)}`);
    }
  }
}
const distinctRefs = new Set();
for (const [f, text] of cssSnapshot) {
  for (const m of stripBlockComments(text).matchAll(REF_RE)) distinctRefs.add(m[1]);
}
const missingDetail = [...missingRefs.entries()].sort((a, b) => a[0].localeCompare(b[0]))
  .map(([v, locs]) => `${v} → ${[...locs].join(', ')}`);
record(missingRefs.size === 0 && refCount.occurrences > 0,
  '组件 CSS 的 var(--xxx) 引用零缺失',
  `${refCount.occurrences} 处引用 / ${distinctRefs.size} 个不同变量；已定义集合 ${defined.size} 个` +
    `（base ${baseDefs.size} + light ${lightDefs.size} + 组件内 ${localDefs.size} + TSX 内联 ${inlineDefs.size}，去重后）；缺失 ${missingRefs.size} 个` +
    (missingDetail.length ? `：\n       - ${missingDetail.join('\n       - ')}` : ''));

// ────────────────────────────── 9. 校验 5：组件 CSS 无硬编码颜色 ──────────────────────────────
section('校验 5 · 组件 CSS 禁止硬编码颜色（#hex / rgb / rgba / hsl / hsla）');
const hardColors = [];
let allowedKeywords = 0;
for (const [f, text] of cssSnapshot) {
  const clean = stripBlockComments(text);
  for (const m of clean.matchAll(HARD_COLOR_RE)) {
    hardColors.push(`${rel(f)}:${lineAt(clean, m.index)} → ${m[0]}`);
  }
  allowedKeywords += (clean.match(ALLOWED_KEYWORD_RE) || []).length;
}
record(hardColors.length === 0, '组件 CSS 硬编码颜色零残留',
  `扫描 ${cssFiles.length} 个 module.css（注释已剔除）；currentColor/transparent/inherit 共 ${allowedKeywords} 处按白名单放行；命中 ${hardColors.length} 处` +
    (hardColors.length ? `：\n       - ${hardColors.join('\n       - ')}` : '；零命中'));

// ────────────────────────────── 10. 校验 6：零 unids / 葡语特征词残留 ──────────────────────────────
section('校验 6 · 零 "unids" 残留与葡语特征词残留');
// 葡语特征词：明确属于 pt-BR、且不属于英文/中文技术术语的词（含重音变体）。
// 不含 Titulos / Textos 等字体专名，避免把品牌字体名误判为残留。
const PT_WORDS = [
  'não', 'nao', 'nunca', 'sempre', 'usar', 'preferir', 'diretamente', 'consumir',
  'primitivas', 'primitiva', 'semânticos', 'semânticas', 'semântico', 'semântica',
  'paletas', 'paleta', 'matriz', 'azul', 'amarelo', 'marca', 'cores',
  'famílias', 'familias', 'pesos', 'escalas', 'tipográficos', 'tipograficos',
  'cada', 'combina', 'derivados', 'critério', 'criterio', 'espelha',
  'mesmos', 'mesmo', 'nomes', 'escuro', 'referência', 'referencia', 'substitui',
  'valores', 'fonte', 'tamanhos', 'fixos', 'ícones', 'icones', 'avatares',
  'formato', 'esses', 'entrada', 'tema', 'guia'
].sort((a, b) => b.length - a.length);
const PT_RE = new RegExp(
  `(?<![\\p{L}\\p{N}_-])(?:${PT_WORDS.join('|')})(?![\\p{L}\\p{N}_-])`, 'giu'
);
// 描述文本：JSON 的 $description / description，以及 $metadata / _meta / frameworks 下的字符串
function descriptionTexts(json) {
  const out = [];
  const visit = (node, inMeta) => {
    if (!node || typeof node !== 'object') return;
    for (const [k, v] of Object.entries(node)) {
      if (k === '$value' || k === 'value') continue;
      const meta = inMeta || /^\$?metadata$|^_meta$|^frameworks$/i.test(k);
      if (typeof v === 'string') {
        if (/^\$?description$/i.test(k) || meta) out.push(v);
      } else if (v && typeof v === 'object') {
        visit(v, meta);
      }
    }
  };
  visit(json, false);
  return out;
}
// 扫描范围：令牌源文件（含配置）与组件 CSS 的注释/描述
const residueTargets = []; // { label, raw, descriptive }
const addJsonTarget = (path, json) => {
  if (!isFile(path) || !json) return;
  residueTargets.push({
    label: rel(path),
    raw: readText(path),
    descriptive: descriptionTexts(json).join('\n')
  });
};
addJsonTarget(dtcgPath, dtcg);
addJsonTarget(flatPath, flat);
if (isFile(configPath)) {
  const t = readText(configPath);
  residueTargets.push({
    label: rel(configPath),
    raw: t,
    descriptive: extractBlockComments(t).map((m) => m[0]).join('\n') +
      '\n' + (t.match(/(^|[\t ])\/\/[^\r\n]*/gm) || []).join('\n')
  });
}
for (const name of PRODUCTS) {
  const t = productSnapshot.get(name);
  if (t === undefined) continue;
  residueTargets.push({
    label: `design-tokens/dist/css/${name}`,
    raw: t,
    descriptive: extractBlockComments(t).map((m) => m[0]).join('\n')
  });
}
for (const [f, text] of cssSnapshot) {
  residueTargets.push({
    label: rel(f),
    raw: text,
    descriptive: extractBlockComments(text).map((m) => m[0]).join('\n')
  });
}
const cleanForWords = (s) => s
  .replace(/https?:\/\/[^\s)'"`，。]+/g, ' ')
  .replace(/#[0-9a-fA-F]{3,8}\b/g, ' ');

// 6a. "unids" 残留：扫描上述文件的完整原文（比仅扫注释更严格）
const unidsRe = /unids/gi;
const unidsHits = [];
for (const t of residueTargets) {
  for (const m of t.raw.matchAll(unidsRe)) {
    unidsHits.push(`${t.label}:${lineAt(t.raw, m.index)} → ${m[0]}`);
  }
}
record(unidsHits.length === 0, '零 "unids" 残留',
  `扫描 ${residueTargets.length} 个令牌源/产物/组件 CSS 文件；命中 ${unidsHits.length} 处` +
    (unidsHits.length ? `：\n       - ${unidsHits.join('\n       - ')}` : ''));

// 6b. 葡语特征词残留：仅注释/描述文本（不含 token 名、字体专名、URL、色值）
const ptHits = [];
const ptWordCount = new Map();
for (const t of residueTargets) {
  const cleaned = cleanForWords(t.descriptive);
  for (const m of cleaned.matchAll(PT_RE)) {
    const w = m[0].toLowerCase();
    ptWordCount.set(w, (ptWordCount.get(w) || 0) + 1);
    ptHits.push(`${t.label} → "${m[0]}"`);
  }
}
const topWords = [...ptWordCount.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
const ptFiles = new Set(ptHits.map((h) => h.split(' → ')[0]));
record(ptHits.length === 0, '零葡语特征词残留（注释/描述）',
  `扫描 ${residueTargets.length} 个文件的注释/描述；命中 ${ptHits.length} 处 / ${topWords.length} 个不同词 / ${ptFiles.size} 个文件` +
    (topWords.length ? `；高频词：${topWords.slice(0, 12).map(([w, n]) => `${w}×${n}`).join('、')}` +
      `；文件：${[...ptFiles].join(', ')}；示例命中：${ptHits.slice(0, 8).join('；')}` : ''));

// ────────────────────────────── 11. 汇总与退出码 ──────────────────────────────
finish();
