#!/usr/bin/env node
/**
 * Alpha（奥法）设计系统 —— @alpha/react「包可消费性」验证脚本
 *
 * 用途：在 CI 中（npm run build 之后）确认 packages/react 的构建产物
 *       是一个真正可发布、可消费的 npm 包：声明完整、产物存在、
 *       运行时导出齐全、类型声明不断链。
 *
 * 约定：纯 Node.js ESM，仅用内置模块，零第三方依赖；
 *       全程只读，不修改任何文件；不依赖 cwd（基于 import.meta.url 定位）。
 * 退出码：全部通过 0；任一失败 1。
 */

import { readFileSync, existsSync, statSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolve, dirname, join, relative, extname } from 'node:path';

// ────────────────────────────── 1. 定位包根 ──────────────────────────────
// 脚本位于 <root>/scripts/verify-package.mjs，据此解析 <root>/packages/react/
const pkgRoot = fileURLToPath(new URL('../packages/react/', import.meta.url));
const distDir = join(pkgRoot, 'dist');
const pkgJsonPath = join(pkgRoot, 'package.json');
const srcIndexPath = join(pkgRoot, 'src', 'index.ts');

// 相对包根的可读路径，统一正斜杠输出
const rel = (abs) => relative(pkgRoot, abs).replace(/\\/g, '/') || '.';
const norm = (spec) => String(spec).replace(/^\.\//, '').replace(/\\/g, '/');
const isFile = (abs) => existsSync(abs) && statSync(abs).isFile();
const sizeOf = (abs) => (existsSync(abs) ? statSync(abs).size : 0);

// ────────────────────────────── 结果收集 ──────────────────────────────
const results = [];
function record(ok, label, detail = '') {
  results.push({ ok: !!ok, label, detail });
  console.log(`${ok ? '✅' : '❌'} ${label}${detail ? `：${detail}` : ''}`);
}

function finish() {
  const failed = results.filter((r) => !r.ok);
  console.log('\n────────────── 验证汇总 ──────────────');
  console.log(`共 ${results.length} 项：通过 ${results.length - failed.length} 项，失败 ${failed.length} 项`);
  if (failed.length > 0) {
    console.error('\n❌ 包可消费性验证失败，失败项明细：');
    for (const f of failed) console.error(`  • ${f.label}：${f.detail || '校验未通过'}`);
    console.error('\n提示：请确认已在 packages/react 下成功执行 npm run build 生成完整 dist 产物。');
    process.exit(1);
  }
  console.log('\n✅ 包可消费性验证通过：@alpha/react 构建产物声明完整、可加载、类型不断链。');
  process.exit(0);
}

// 递归收集 exports 中出现的所有字符串值（用于发现样式子路径声明）
function collectStrings(value, out = []) {
  if (typeof value === 'string') {
    out.push(value);
  } else if (value && typeof value === 'object') {
    for (const v of Object.values(value)) collectStrings(v, out);
  }
  return out;
}

// ── 2. package.json 声明指向的产物真实存在 ──
function checkDeclarations(pkg) {
  // main / module → ./dist/index.js；types / exports['.'].types → ./dist/index.d.ts
  const expectations = [
    ['main', './dist/index.js'],
    ['module', './dist/index.js'],
    ['types', './dist/index.d.ts'],
  ];
  for (const [field, expected] of expectations) {
    const value = pkg[field];
    if (typeof value !== 'string' || !value.trim()) {
      record(false, `package.json 声明 ${field} → ${expected}`, '字段缺失或不是字符串');
      continue;
    }
    const abs = resolve(pkgRoot, value);
    const matched = norm(value) === norm(expected);
    const exists = isFile(abs);
    record(
      matched && exists,
      `package.json 声明 ${field} → ${expected}`,
      !matched
        ? `实际声明为 "${value}"，与预期不符（指向绝对/相对路径：${rel(abs)}）`
        : exists
          ? `文件存在（${sizeOf(abs)} 字节，${rel(abs)}）`
          : `文件缺失：${rel(abs)}`
    );
  }

  // exports['.'] 条件导出
  const dot = pkg.exports && typeof pkg.exports === 'object' ? pkg.exports['.'] : undefined;
  if (!dot || typeof dot !== 'object') {
    record(false, "package.json 声明 exports['.']", '缺少 "." 条件导出对象');
  } else {
    const typesSpec = dot.types;
    if (typeof typesSpec !== 'string' || !typesSpec.trim()) {
      record(false, "package.json 声明 exports['.'].types → ./dist/index.d.ts", '字段缺失或不是字符串');
    } else {
      const abs = resolve(pkgRoot, typesSpec);
      const matched = norm(typesSpec) === norm('./dist/index.d.ts');
      const exists = isFile(abs);
      record(
        matched && exists,
        "package.json 声明 exports['.'].types → ./dist/index.d.ts",
        !matched
          ? `实际声明为 "${typesSpec}"，与预期不符`
          : exists
            ? `文件存在（${sizeOf(abs)} 字节，${rel(abs)}）`
            : `文件缺失：${rel(abs)}`
      );
    }
    const defaultSpec = dot.default ?? dot.import;
    if (typeof defaultSpec === 'string' && defaultSpec.trim()) {
      const abs = resolve(pkgRoot, defaultSpec);
      record(isFile(abs), `package.json 声明 exports['.'].default → ${defaultSpec}`,
        isFile(abs) ? `文件存在（${rel(abs)}）` : `文件缺失：${rel(abs)}`);
    } else {
      record(false, "package.json 声明 exports['.'].default", '缺少运行时默认条件导出');
    }
  }

  // exports 中若声明样式子路径，校验对应 css 文件存在
  const cssSpecs = [...new Set(collectStrings(pkg.exports).filter((v) => /\.css$/i.test(v)))];
  if (cssSpecs.length === 0) {
    record(true, 'exports 样式子路径', '未声明样式子路径（无需校验）');
  } else {
    for (const spec of cssSpecs) {
      const abs = resolve(pkgRoot, spec);
      record(isFile(abs), `exports 样式子路径 ${spec}`,
        isFile(abs) ? `css 文件存在（${sizeOf(abs)} 字节）` : `css 文件缺失：${rel(abs)}`);
    }
  }
}

// ── 3. 核心产物存在且非空 ──
function checkArtifacts() {
  const indexPath = join(distDir, 'index.js');
  const indexSize = sizeOf(indexPath);
  record(isFile(indexPath) && indexSize > 1024, 'dist/index.js 存在且非空（> 1KB）',
    isFile(indexPath)
      ? `大小 ${indexSize} 字节${indexSize <= 1024 ? '，未超过 1KB，疑似空产物' : ''}`
      : `文件缺失：${rel(indexPath)}`);

  const stylePath = join(distDir, 'style.css');
  const styleSize = sizeOf(stylePath);
  record(isFile(stylePath) && styleSize > 0, 'dist/style.css 存在且非空',
    isFile(stylePath) ? `大小 ${styleSize} 字节` : `文件缺失：${rel(stylePath)}`);
}

// 从 src/index.ts 解析所有值导出符号（排除 `export type { ... }`）
function parseExpectedExports(text) {
  const names = [];
  // 仅匹配 `export { ... } from '...'`；`export type {` 因 type 关键字不会命中 `\s*\{`
  const re = /^export\s*\{([\s\S]*?)\}\s*from\s*['"][^'"]+['"]\s*;?/gm;
  let m;
  while ((m = re.exec(text)) !== null) {
    for (const raw of m[1].split(',')) {
      const item = raw.trim();
      if (!item) continue;
      // 兼容 `X as Y` 别名，以对外导出名 Y 为准；`A, B` 一行多符号逐个收集
      const parts = item.split(/\s+as\s+/);
      const name = (parts.length > 1 ? parts[parts.length - 1] : parts[0]).trim();
      if (name) names.push(name);
    }
  }
  return [...new Set(names)];
}

// ── 4. 动态 import dist/index.js，核对运行时导出 ──
async function checkRuntimeExports() {
  let srcText;
  try {
    srcText = readFileSync(srcIndexPath, 'utf8');
  } catch (e) {
    record(false, '读取 src/index.ts 权威导出清单', `读取失败：${e.message}`);
    return;
  }
  const expected = parseExpectedExports(srcText);
  if (expected.length === 0) {
    record(false, '解析 src/index.ts 值导出', '未解析到任何 `export { ... }` 符号，正则或源码格式异常');
    return;
  }
  console.log(`   ℹ️ src/index.ts 值导出清单（${expected.length} 个）：${expected.join(', ')}`);

  const indexPath = join(distDir, 'index.js');
  let mod;
  try {
    mod = await import(pathToFileURL(indexPath).href);
  } catch (e) {
    record(false, '动态 import dist/index.js',
      `加载失败（${e.code || 'Error'}）：${e.message}\n     常见原因：缺少 react / react-dom / @alpha/tokens 等依赖，或产物语法有误`);
    return;
  }

  const actual = Object.keys(mod);
  const expectedSet = new Set(expected);
  const missing = expected.filter((n) => !actual.includes(n));
  const extra = actual.filter((n) => !expectedSet.has(n));

  record(
    actual.length === expected.length && missing.length === 0 && extra.length === 0,
    `导出符号数量与 src/index.ts 一致（预期 ${expected.length} 个）`,
    `实际 ${actual.length} 个；缺失：${missing.join(', ') || '无'}；多余：${extra.join(', ') || '无'}`
  );

  // 每个导出必须是 function 或 object（forwardRef 组件是 object），不可为 undefined
  const bad = [];
  for (const name of expected) {
    const value = mod[name];
    if (value === undefined) bad.push(`${name}（未导出 / undefined）`);
    else if (typeof value !== 'function' && typeof value !== 'object') bad.push(`${name}（类型 ${typeof value}）`);
  }
  record(bad.length === 0, '每个导出均为 function 或 object（forwardRef 为 object）',
    bad.length ? `异常导出：${bad.join('；')}` : `${expected.length} 个导出类型全部合法`);

  // 独立列出缺失的组件名，便于 CI 直接定位
  record(missing.length === 0, '无缺失组件导出',
    missing.length ? `缺失的组件名：${missing.join(', ')}` : `全部 ${expected.length} 个符号均已导出`);
}

// ── 5. dist/index.d.ts 相对路径完整性 ──
function checkDtsPaths() {
  const dtsPath = join(distDir, 'index.d.ts');
  if (!isFile(dtsPath)) {
    record(false, 'dist/index.d.ts 相对路径完整性', `文件缺失：${rel(dtsPath)}`);
    return;
  }
  const text = readFileSync(dtsPath, 'utf8');
  const refs = new Set();
  // 覆盖 `from './components/X/X'` 与 `import('./x')` 两种相对引用
  for (const re of [/\bfrom\s*['"](\.[^'"]+)['"]/g, /\bimport\(\s*['"](\.[^'"]+)['"]\s*\)/g]) {
    let m;
    while ((m = re.exec(text)) !== null) refs.add(m[1]);
  }
  if (refs.size === 0) {
    record(true, 'dist/index.d.ts 相对路径完整性', '未发现相对路径引用（无需校验）');
    return;
  }

  const broken = [];
  for (const spec of refs) {
    const base = resolve(dirname(dtsPath), spec);
    // tsc 生成的引用无扩展名，对应同目录的 .d.ts 文件
    const candidates = extname(base) ? [base] : [`${base}.d.ts`, join(base, 'index.d.ts')];
    if (!candidates.some(isFile)) {
      broken.push(`'${spec}' → 期望文件 ${rel(candidates[0])}（或其 index.d.ts）不存在`);
    }
  }
  record(broken.length === 0, `dist/index.d.ts 相对路径完整性（${refs.size} 条引用）`,
    broken.length
      ? `${broken.length} 条断链：\n       - ${broken.join('\n       - ')}`
      : `全部 ${refs.size} 条相对路径对应的 .d.ts 均存在`);
}

// ────────────────────────────── 主流程 ──────────────────────────────
async function main() {
  console.log('═══ Alpha 设计系统 · @alpha/react 包可消费性验证 ═══');
  console.log(`包根目录：${pkgRoot.replace(/\\/g, '/')}\n`);

  let pkg;
  try {
    pkg = JSON.parse(readFileSync(pkgJsonPath, 'utf8'));
  } catch (e) {
    record(false, '读取 packages/react/package.json', `失败：${e.message}`);
    finish(); // 后续检查均依赖 package.json，直接汇总退出
    return;
  }

  checkDeclarations(pkg);
  checkArtifacts();
  await checkRuntimeExports();
  checkDtsPaths();
  finish();
}

main().catch((e) => {
  console.error(`❌ 验证脚本执行异常：${e && e.stack ? e.stack : e}`);
  process.exit(1);
});
