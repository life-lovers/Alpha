#!/usr/bin/env node
/**
 * Alpha（奥法）设计系统 —— 组件一致性只读审计（7 项，面向 CI）
 *
 * 约定：纯 Node.js ESM，仅用 node: 内置模块，零第三方依赖；
 *       全程只读，不写入任何文件；不依赖 cwd（基于 import.meta.url 定位仓库根）。
 *       CRLF 统一：所有读入文本先 replace(/\r/g, '')（等价 tr -d '\r'）。
 *       注释剔除：结构性正则与颜色统计均在剥离注释后的代码上进行，
 *       避免把注释里的示例文本当作真实代码。
 * 退出码：7 项全部通过 0；任一失败 1。
 */

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, relative, extname, basename } from 'node:path';

// ────────────────────────────── 1. 路径定位 ──────────────────────────────
// 脚本位于 <root>/scripts/verify-components.mjs
const ROOT = fileURLToPath(new URL('../', import.meta.url));
const PKG = join(ROOT, 'packages', 'react');
const SRC = join(PKG, 'src');
const COMPONENTS = join(SRC, 'components');
const TESTS = join(SRC, '__tests__');
const INDEX = join(SRC, 'index.ts');
const EXPECTED_COMPONENTS = 23;

const rel = (abs) => relative(ROOT, abs).replace(/\\/g, '/');
const isFile = (abs) => existsSync(abs) && statSync(abs).isFile();
const isDir = (abs) => existsSync(abs) && statSync(abs).isDirectory();

/** 读取并统一换行（CRLF → LF，等价 tr -d '\r'） */
const read = (abs) => readFileSync(abs, 'utf8').replace(/\r/g, '');

// ────────────────────────────── 结果收集 ──────────────────────────────
const results = [];
function check(no, label, ok, detail = '') {
  results.push({ no, label, ok: !!ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'} [${no}/7] ${label}${detail ? `：${detail}` : ''}`);
}
const info = (text) => console.log(`   ℹ️ ${text}`);
const detail = (text) => console.log(`   • ${text}`);

// ────────────────────────────── 通用工具 ──────────────────────────────
/** 递归收集文件；skipDirs 用于排除生成物/依赖目录 */
function walk(dir, { exts = null, skipDirs = new Set() } = {}) {
  const out = [];
  const go = (d) => {
    if (!isDir(d)) return;
    for (const entry of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, entry.name);
      if (entry.isDirectory()) {
        if (!skipDirs.has(entry.name)) go(p);
      } else if (entry.isFile()) {
        if (!exts || exts.has(extname(entry.name).toLowerCase())) out.push(p);
      }
    }
  };
  go(dir);
  return out.sort();
}

/**
 * 注释剔除（保留行列位置，用空格/换行填充，便于定位行号）。
 * 处理引号字符串/模板字符串，避免把字符串里的 // 或 /* 误判为注释。
 * TS/TSX 支持 // 与 /* *\/；CSS 仅支持 /* *\/（CSS 无行注释）。
 */
function stripComments(text, { line = true } = {}) {
  let out = '';
  let quote = null;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    const n = text[i + 1];
    if (quote) {
      out += c;
      if (c === '\\' && i + 1 < text.length) {
        out += text[++i];
        continue;
      }
      if (c === quote) quote = null;
      continue;
    }
    if (c === '"' || c === "'" || c === '`') {
      quote = c;
      out += c;
      continue;
    }
    if (c === '/' && n === '*') {
      const end = text.indexOf('*/', i + 2);
      const stop = end === -1 ? text.length : end + 2;
      for (let k = i; k < stop; k++) out += text[k] === '\n' ? '\n' : ' ';
      i = stop - 1;
      continue;
    }
    if (line && c === '/' && n === '/') {
      const end = text.indexOf('\n', i + 2);
      const stop = end === -1 ? text.length : end;
      for (let k = i; k < stop; k++) out += ' ';
      i = stop - 1;
      continue;
    }
    out += c;
  }
  return out;
}

const lineOf = (text, index) => text.slice(0, index).split('\n').length;

/** 提取所有「小写 DOM 元素」的 JSX 起始标签（大写组件/泛型不在此列） */
function jsxOpenTags(code) {
  const tags = [];
  for (let i = 0; i < code.length; i++) {
    if (code[i] !== '<') continue;
    const m = /^<([a-z][a-z0-9-]*)\b/.exec(code.slice(i, i + 80));
    if (!m) continue;
    let quote = null;
    let brace = 0;
    let j = i + 1;
    for (; j < code.length; j++) {
      const c = code[j];
      if (quote) {
        if (c === '\\') { j++; continue; }
        if (c === quote) quote = null;
        continue;
      }
      if (c === '"' || c === "'" || c === '`') { quote = c; continue; }
      if (c === '{') brace++;
      else if (c === '}') brace--;
      else if (c === '>' && brace === 0) break;
    }
    if (j >= code.length) continue;
    tags.push({ name: m[1], start: i, end: j, text: code.slice(i, j + 1), line: lineOf(code, i) });
    i = j;
  }
  return tags;
}

/** 找出 `[ ... className ... ].filter(Boolean).join(' ')` 形式组合出的变量名 */
function classComposedVars(code) {
  const names = new Set();
  const re = /const\s+([A-Za-z_$][\w$]*)\s*=\s*\[([\s\S]*?)\]\s*\.filter\(Boolean\)\s*\.join\(\s*['"]\s*['"]\s*\)/g;
  let m;
  while ((m = re.exec(code)) !== null) {
    if (/\bclassName\b/.test(m[2])) names.add(m[1]);
  }
  // 兼容 `\`${styles.x} ${className}\`` 模板字符串写法
  const reTpl = /const\s+([A-Za-z_$][\w$]*)\s*=\s*`[^`]*\$\{\s*className\s*\}[^`]*`/g;
  while ((m = reTpl.exec(code)) !== null) names.add(m[1]);
  return names;
}

// ────────────────────────── 明确打印的例外白名单 ──────────────────────────
// 原则：例外必须写明原因并在输出中显式列出，绝不静默放过。
/**
 * 校验 2：`...rest` 未落在组件最外层 DOM 元素上的合理例外。
 * 这些组件的根是纯布局包装层，原生属性必须透传到真实的交互元素
 * （<input>/<select>/对话框面板）才有语义。
 */
const REST_EXCEPTIONS = new Map([
  ['Checkbox', '表单控件：...rest 落在真实 <input>，根 <div> 仅为 field 包装层'],
  ['Input', '表单控件：...rest 落在真实 <input>，根 <div> 为 label/helper 布局层'],
  ['Radio', '表单控件：...rest 落在真实 <input>，根 <div> 仅为 field 包装层'],
  ['Select', '表单控件：...rest 落在真实 <select>，根 <div> 为 control 布局层'],
  ['Switch', '表单控件：...rest 落在真实 <input>，根 <div> 仅为 field 包装层'],
  ['Slider', '表单控件：...rest 落在真实 <input type="range">，根 <div> 为布局层'],
  ['Modal', '对话框：...rest 落在 dialog 面板（ref 与 role 所在元素），遮罩层不接收业务属性']
]);

/**
 * 校验 6：葡语词作 design-tokens 继承的字体族 token 键名/字体名时豁免。
 * `BancoDoBrasil Textos` / `BancoDoBrasil Titulos` 是历史 API 名称，
 * 只在明确出现 token 引用上下文的行才豁免；葡语散文句子仍计为违规。
 */
const TOKEN_NAME_EXCEPTION = {
  words: new Set(['textos', 'titulos', 'títulos', 'titulo', 'título']),
  reason:
    'design-tokens 继承的字体族 token 键名/字体名（BancoDoBrasil Textos / BancoDoBrasil Titulos、--typography-font-family-*、fontFamily 引用），属有意保留的 API 名称，非 UI 葡语文案',
  applies: (lineText) =>
    /--typography-font-family-(?:textos|titulos)|fontFamily|BancoDoBrasil (?:Textos|Titulos)|\bTitulos\b|\bTextos\b|"(?:textos|titulos)"\s*[}:,]|bb-(?:textos|titulos)/.test(lineText)
};

/**
 * 校验 6：`unids` 作为「项目沿革 / 本地部署指引」的溯源记录时豁免。
 * 只接受明确写了派生来源、旧命名空间、旧密钥名的行，且仅限这两个文件；
 * 其余任何文件、任何行出现旧项目名一律计为违规，不静默放过。
 */
const HISTORY_EXCEPTION = {
  files: new Set(['CHANGELOG.md', '.DEPLOY_KEY_SETUP.md']),
  reason:
    '项目沿革与本地部署指引：记录派生来源（`fabiocjardim/unids`）、上游命名空间与旧密钥名，属合法历史溯源而非品牌残留；其中 .DEPLOY_KEY_SETUP.md 已被 .gitignore 排除，不进入 CI',
  applies: (lineText) =>
    /派生与改名|fabiocjardim|uniDS|上游命名|老账号|deploy_ed25519|历史/i.test(lineText)
};

/** 葡语特征词表：精确词 + 驼峰片段匹配，刻意不含英文技术词（component/text/variant/description…） */
const PT_WORDS = new Set([
  'componentes', 'componente', 'botão', 'botao', 'padrão', 'padrao', 'padrões', 'padroes',
  'texto', 'textos', 'título', 'titulo', 'títulos', 'titulos', 'descrição', 'descricao',
  'descrições', 'descricoes', 'exemplo', 'exemplos', 'variantes', 'variante',
  'primário', 'primario', 'primária', 'primaria', 'primários', 'primarios',
  'secundário', 'secundario', 'secundária', 'secundaria', 'não', 'nao',
  'usuário', 'usuario', 'semânticos', 'semanticos', 'semânticas', 'semanticas',
  'primitivas', 'primitivos', 'temas', 'dois', 'duas', 'diretamente', 'preferir',
  'nunca', 'também', 'tambem', 'todas', 'todos', 'fontes'
]);

const SCAN_EXTS = new Set(['.ts', '.tsx', '.css', '.mdx', '.json', '.md']);
const SKIP_DIRS = new Set([
  'node_modules', '.git', 'dist', 'storybook-static', '.claude', 'cache', '.vitest-cache', '.cache'
]);

// ────────────────────────────── 校验 1 ──────────────────────────────
function checkTriad() {
  console.log('\n── [1/7] 组件目录与三件套 ──');
  const dirs = readdirSync(COMPONENTS, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .filter((name) => readdirSync(join(COMPONENTS, name)).some((f) => f.endsWith('.tsx')))
    .sort();
  const missing = [];
  for (const name of dirs) {
    for (const suffix of ['.tsx', '.module.css', '.stories.tsx']) {
      const p = join(COMPONENTS, name, `${name}${suffix}`);
      if (!isFile(p)) missing.push(`${name}/${name}${suffix}`);
    }
  }
  check(1, '组件目录数 = 23 且三件套齐全',
    dirs.length === EXPECTED_COMPONENTS && missing.length === 0,
    `含 .tsx 的目录 ${dirs.length} 个（预期 ${EXPECTED_COMPONENTS}）；三件套应有 ${dirs.length * 3} 个文件，缺失 ${missing.length} 个` +
    (missing.length ? `：${missing.join(', ')}` : '；目录：' + dirs.join(', ')));
  return dirs;
}

// ────────────────────────────── 校验 2 ──────────────────────────────
function checkComponentCode(dirs) {
  console.log('\n── [2/7] X.tsx 结构规范（forwardRef / Props / className / ...rest）──');
  const failedFiles = [];
  const applied = [];
  for (const name of dirs) {
    const file = join(COMPONENTS, name, `${name}.tsx`);
    if (!isFile(file)) { failedFiles.push({ file: rel(file), miss: ['文件缺失'] }); continue; }
    const code = stripComments(read(file), { line: true });
    const miss = [];

    if (!/\bforwardRef\s*[<(]/.test(code)) miss.push('forwardRef');
    if (!new RegExp(`export\\s+(?:interface|type)\\s+${name}Props\\b`).test(code))
      miss.push(`export interface/type ${name}Props`);

    const composed = classComposedVars(code);
    if (composed.size === 0) miss.push('className 合并进最终 class');
    else if (![...composed].some((v) => new RegExp(`className=\\{${v}\\}`).test(code)))
      miss.push('className 合并结果未用于 DOM 的 className');

    const tags = jsxOpenTags(code);
    const restTags = tags.filter((t) => /\.\.\.rest/.test(t.text));
    const returns = [...code.matchAll(/\breturn\s*\(/g)].map((m) => m.index);
    const rootTags = returns.map((pos) => tags.find((t) => t.start > pos)).filter(Boolean);
    const rootHasRest = rootTags.some((t) => /\.\.\.rest/.test(t.text));
    if (!/\.\.\.rest/.test(code)) {
      miss.push('...rest 透传');
    } else if (!rootHasRest) {
      const reason = REST_EXCEPTIONS.get(name);
      if (reason && restTags.length > 0) {
        applied.push({ name, reason, target: [...new Set(restTags.map((t) => `<${t.name}>`))].join('/') });
      } else {
        miss.push('...rest 透传到 DOM 根元素');
      }
    }
    if (miss.length) failedFiles.push({ file: rel(file), miss });
  }
  if (failedFiles.length) {
    for (const f of failedFiles) detail(`${f.file} 缺失项：${f.miss.join('、')}`);
  }
  if (applied.length) {
    info(`例外白名单（显式列出 ${applied.length} 项，原因如下；未列出的组件一律严格校验）：`);
    for (const a of applied) detail(`${a.name} → ${a.target}：${a.reason}`);
  }
  check(2, '每个 X.tsx 满足 4 项结构规范', failedFiles.length === 0,
    `检查 ${dirs.length} 个文件 × 4 项 = ${dirs.length * 4} 项；不合规文件 ${failedFiles.length} 个；白名单例外 ${applied.length} 个（已逐项列出原因）`);
}

// ────────────────────────────── 校验 3 ──────────────────────────────
function parseExportNames(block) {
  const names = [];
  for (const raw of block.split(',')) {
    const item = raw.trim().replace(/^type\s+/, '');
    if (!item) continue;
    const parts = item.split(/\s+as\s+/);
    const name = (parts.length > 1 ? parts[parts.length - 1] : parts[0]).trim();
    if (name) names.push(name);
  }
  return names;
}

function checkIndexExports(dirs) {
  console.log('\n── [3/7] src/index.ts 导出一致性 ──');
  const text = stripComments(read(INDEX), { line: true });
  const valueRe = /^export\s*\{([^}]*)\}\s*from\s*['"]([^'"]+)['"]\s*;?/gm;
  const typeRe = /^export\s+type\s*\{([^}]*)\}\s*from\s*['"]([^'"]+)['"]\s*;?/gm;
  const valueNames = [];
  const typeNames = [];
  let m;
  while ((m = valueRe.exec(text)) !== null) valueNames.push(...parseExportNames(m[1]));
  while ((m = typeRe.exec(text)) !== null) typeNames.push(...parseExportNames(m[1]));
  const values = [...new Set(valueNames)];
  const types = [...new Set(typeNames)];
  const componentExports = values.filter((n) => /^[A-Z][A-Za-z0-9]*$/.test(n));
  const helpers = values.filter((n) => !componentExports.includes(n));
  const setOf = (a) => new Set(a);
  const dirsSet = setOf(dirs);
  const missingDirs = dirs.filter((d) => !componentExports.includes(d));
  const extraExports = componentExports.filter((n) => !dirsSet.has(n));
  const missingTypes = dirs.filter((d) => !types.includes(`${d}Props`));

  info(`值导出总数 ${values.length} 个：组件 ${componentExports.length} 个，非组件辅助导出 ${helpers.length} 个（${helpers.join(', ') || '无'}）`);
  info(`类型导出总数 ${types.length} 个；其中 ${dirs.length - missingTypes.length}/${dirs.length} 个组件有 <组件名>Props 类型导出`);
  if (missingDirs.length) detail(`目录有而值导出缺失：${missingDirs.join(', ')}`);
  if (extraExports.length) detail(`值导出有而目录缺失：${extraExports.join(', ')}`);
  if (missingTypes.length) detail(`缺少对应 export type：${missingTypes.map((d) => `${d}Props`).join(', ')}`);
  check(3, 'index.ts 组件值导出集合 = 目录集合，且每个组件有对应 export type',
    missingDirs.length === 0 && extraExports.length === 0 && missingTypes.length === 0 && values.length > 0,
    `值导出 ${values.length} 个 / 类型导出 ${types.length} 个；值导出差异 ${missingDirs.length + extraExports.length} 个，缺类型 ${missingTypes.length} 个`);
}

// ────────────────────────────── 校验 4 ──────────────────────────────
function checkStories(dirs) {
  console.log('\n── [4/7] stories title 命名 ──');
  const bad = [];
  for (const name of dirs) {
    const file = join(COMPONENTS, name, `${name}.stories.tsx`);
    if (!isFile(file)) { bad.push(`${name}（文件缺失）`); continue; }
    const code = stripComments(read(file), { line: true });
    const re = new RegExp(`\\btitle\\s*:\\s*(['"])组件/${name}\\1`);
    if (!re.test(code)) bad.push(name);
  }
  if (bad.length) for (const b of bad) detail(`title 缺失或不匹配：组件/${b}`);
  check(4, "每个 stories.tsx 含 title: '组件/<组件名>'", bad.length === 0,
    `检查 ${dirs.length} 个 stories，合规 ${dirs.length - bad.length} 个，不合规 ${bad.length} 个`);
}

// ────────────────────────────── 校验 5 ──────────────────────────────
function checkTests(dirs) {
  console.log('\n── [5/7] Vitest 测试覆盖 ──');
  const files = walk(TESTS, { exts: new Set(['.tsx']) }).filter((f) => f.endsWith('.test.tsx'));
  const names = new Set(files.map((f) => basename(f).replace(/\.test\.tsx$/, '')));
  const missing = dirs.filter((d) => !names.has(d));
  const extra = [...names].filter((n) => !dirs.includes(n));
  if (missing.length) for (const d of missing) detail(`缺少对应测试：${d}.test.tsx`);
  if (extra.length) info(`非组件命名的测试文件（${extra.length} 个，不计入组件覆盖）：${extra.join(', ')}`);
  check(5, '每个组件有对应 *.test.tsx', missing.length === 0,
    `递归找到测试文件 ${files.length} 个，覆盖组件 ${dirs.length - missing.length}/${dirs.length} 个，缺失 ${missing.length} 个`);
}

// ────────────────────────────── 校验 6 ──────────────────────────────
/** 把标识符拆成驼峰片段，用于识别 TodasAsVariantes 这类葡语标识符 */
function camelParts(token) {
  return token
    .replace(/([a-zà-ÿ0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-zà-ÿ])/g, '$1 $2')
    .split(/\s+/)
    .filter(Boolean);
}

function checkTextResidue() {
  console.log('\n── [6/7] unids 残留与葡语特征词 ──');
  const files = walk(ROOT, { exts: SCAN_EXTS, skipDirs: SKIP_DIRS })
    .filter((f) => !/package-lock\.json$/.test(f)); // 生成文件不参与源码文本审计
  const unidsHits = new Map();
  const ptHits = new Map();
  const whitelisted = new Map();
  const historyLines = new Map();
  let whitelistCount = 0;
  let historyCount = 0;

  for (const file of files) {
    const text = read(file); // 文本残留审计保留注释文本（注释里的葡语文案同样是残留）
    const lines = text.split('\n');
    const filePath = rel(file);
    // 逐行判定：只有「历史沿革」上下文的命中才豁免，其余一律计入违规
    for (let li = 0; li < lines.length; li++) {
      const lineText = lines[li];
      const count = (lineText.match(/unids/gi) || []).length;
      if (!count) continue;
      if (HISTORY_EXCEPTION.files.has(filePath) && HISTORY_EXCEPTION.applies(lineText)) {
        historyCount += count;
        if (!historyLines.has(filePath)) historyLines.set(filePath, []);
        historyLines.get(filePath).push(`${li + 1} 行(${count} 处)`);
      } else {
        unidsHits.set(filePath, (unidsHits.get(filePath) || 0) + count);
      }
    }

    const wordsOf = (map, word, line) => {
      if (!map.has(rel(file))) map.set(rel(file), { count: 0, words: new Set(), lines: new Set() });
      const e = map.get(rel(file));
      e.count++;
      e.words.add(word);
      e.lines.add(line);
    };

    for (let li = 0; li < lines.length; li++) {
      const lineText = lines[li];
      const re = /[A-Za-zÀ-ÿ][A-Za-z0-9À-ÿ]*/g;
      let m;
      while ((m = re.exec(lineText)) !== null) {
        const raw = m[0];
        const candidates = new Set([raw.toLowerCase(), ...camelParts(raw).map((s) => s.toLowerCase())]);
        for (const word of candidates) {
          if (!PT_WORDS.has(word)) continue;
          if (TOKEN_NAME_EXCEPTION.words.has(word) && TOKEN_NAME_EXCEPTION.applies(lineText)) {
            whitelistCount++;
            if (!whitelisted.has(rel(file))) whitelisted.set(rel(file), 0);
            whitelisted.set(rel(file), whitelisted.get(rel(file)) + 1);
          } else {
            wordsOf(ptHits, word, li + 1);
          }
        }
      }
    }
  }

  const unidsTotal = [...unidsHits.values()].reduce((a, b) => a + b, 0);
  const ptTotal = [...ptHits.values()].reduce((a, b) => a + b.count, 0);
  info(`扫描 ${files.length} 个源文件（.ts/.tsx/.css/.mdx/.json/.md，已排除 node_modules/dist/storybook-static/缓存与 package-lock.json）`);
  info(`葡语特征词表 ${PT_WORDS.size} 词，精确词 + 驼峰片段匹配，刻意不含英文技术词（component/text/variant/description 等）`);
  if (whitelistCount) {
    info(`例外白名单（显式列出，共 ${whitelistCount} 处、${whitelisted.size} 个文件）：token 键名/字体名词 ${[...TOKEN_NAME_EXCEPTION.words].join('/')}`);
    detail(`原因：${TOKEN_NAME_EXCEPTION.reason}`);
    detail(`分布：${[...whitelisted].map(([f, c]) => `${f}(${c})`).join(', ')}`);
  }
  if (historyCount) {
    info(`历史沿革例外（显式列出，共 ${historyCount} 处、${historyLines.size} 个文件）：`);
    detail(`原因：${HISTORY_EXCEPTION.reason}`);
    detail(`分布：${[...historyLines].map(([f, ls]) => `${f}（${ls.join('、')}）`).join('；')}`);
  }
  if (unidsTotal || ptTotal) {
    if (unidsHits.size) {
      detail(`"unids" 命中 ${unidsTotal} 处 / ${unidsHits.size} 个文件：`);
      for (const [f, c] of unidsHits) detail(`  ${f}（${c} 处）`);
    }
    if (ptHits.size) {
      detail(`葡语特征词命中 ${ptTotal} 处 / ${ptHits.size} 个文件：`);
      for (const [f, e] of ptHits)
        detail(`  ${f}（${e.count} 处，词：${[...e.words].join('/')}，行：${[...e.lines].join(',')}）`);
    }
  }
  check(6, '零 "unids" 残留、零葡语特征词', unidsTotal === 0 && ptTotal === 0,
    `"unids" ${unidsTotal} 处 / ${unidsHits.size} 个文件；葡语词 ${ptTotal} 处 / ${ptHits.size} 个文件；字体名例外 ${whitelistCount} 处；沿革例外 ${historyCount} 处`);
}

// ────────────────────────────── 校验 7 ──────────────────────────────
function checkHardcodedColors() {
  console.log('\n── [7/7] .tsx / .module.css 零硬编码颜色 ──');
  const files = walk(SRC, { exts: new Set(['.tsx', '.css']) })
    .filter((f) => f.endsWith('.tsx') || f.endsWith('.module.css'));
  const re = /#[0-9a-fA-F]{3,8}\b|\brgba?\s*\(|\bhsla?\s*\(/g;
  const hits = new Map();
  for (const file of files) {
    const code = stripComments(read(file), { line: file.endsWith('.tsx') });
    let m;
    while ((m = re.exec(code)) !== null) {
      if (!hits.has(rel(file))) hits.set(rel(file), []);
      hits.get(rel(file)).push({ token: m[0].trim(), line: lineOf(code, m.index) });
    }
  }
  const total = [...hits.values()].reduce((a, b) => a + b.length, 0);
  if (total) {
    for (const [f, list] of hits) {
      detail(`${f}（${list.length} 处）：${list.map((h) => `L${h.line} ${h.token}`).join('；')}`);
    }
  }
  check(7, '注释剔除后零 #hex / rgb( / hsl( 硬编码颜色', total === 0,
    `扫描 ${files.length} 个文件（.tsx ${files.filter((f) => f.endsWith('.tsx')).length} + .module.css ${files.filter((f) => f.endsWith('.module.css')).length}），命中 ${total} 处 / ${hits.size} 个文件`);
}

// ────────────────────────────── 主流程 ──────────────────────────────
function main() {
  console.log('═══ Alpha（奥法）设计系统 · 组件一致性只读审计（7 项）═══');
  console.log(`仓库根：${ROOT.replace(/\\/g, '/')}`);
  console.log('策略：CRLF 先统一；结构/颜色正则先剔除注释；例外白名单显式打印原因；全程只读。\n');

  const dirs = checkTriad();
  checkComponentCode(dirs);
  checkIndexExports(dirs);
  checkStories(dirs);
  checkTests(dirs);
  checkTextResidue();
  checkHardcodedColors();

  const failed = results.filter((r) => !r.ok);
  console.log('\n────────────── 审计汇总 ──────────────');
  console.log(`共 ${results.length} 项：PASS ${results.length - failed.length} 项，FAIL ${failed.length} 项`);
  if (failed.length) {
    console.error('\n❌ 组件一致性审计失败，失败项：');
    for (const f of failed) console.error(`  • [${f.no}/7] ${f.label}：${f.detail}`);
    process.exit(1);
  }
  console.log('\n✅ 组件一致性审计全部通过（7/7）。');
  process.exit(0);
}

main();
