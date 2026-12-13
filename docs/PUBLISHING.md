# Alpha（奥法）— 发布 / 消费指南

> 面向 **维护者（发布）** 与 **消费方（接入）**。所有字段、命令、路径均取自仓库现存配置；**`npm publish`、`Vercel 导入仓库`、npm 登录等步骤均未执行，属于需要人工授权的动作**，本文不宣称已完成发布或部署。

## 0. 现状速查

| 项目 | 实际值 | 来源 |
|---|---|---|
| 根包 | `alpha`，`private: true`，`version: 0.0.0`，`engines.node >= 20` | `package.json` |
| workspaces | `["design-tokens", "packages/*"]` | `package.json` |
| 发布候选包 | `@alpha/react`，`version: 0.0.0`，`type: module`，**未设置 `private`** | `packages/react/package.json` |
| 产物声明 | `main`/`module` → `./dist/index.js`；`types` → `./dist/index.d.ts` | 同上 |
| `exports` | `"."`（types → `dist/index.d.ts`、default → `dist/index.js`）、`"./style.css"` → `./dist/style.css`、`"./package.json"` | 同上 |
| `sideEffects` | `["**/*.css"]`，避免打包器误删样式副作用 | 同上 |
| `files` | `["dist", "src"]` | 同上 |
| `dependencies` | `@alpha/tokens: "*"` | 同上 |
| `peerDependencies` | `react >= 18`、`react-dom >= 18` | 同上 |
| 包脚本 | `build`: 清空 `dist` → `tsc -p tsconfig.build.json` → `vite build`（`emptyOutDir: false` 保留 `.d.ts`）；`lint`: `tsc --noEmit`；`test`: `vitest`；`test:run`: `vitest run`；`storybook`: `storybook dev -p 6006`；`build-storybook`: `storybook build -o storybook-static` | 同上 |
| 根脚本 | `tokens`、`storybook`、`build-storybook`、`build`、`test`、`test:run` | `package.json` |
| 发布状态 | **未发布**，`version` 仍是 `0.0.0`，无历史发布记录 | 仓库现状 |

## 1. 本地构建

### 1.1 构建链路与命令

| 命令 | 展开 | 作用 |
|---|---|---|
| `npm run build` | `npm run tokens && npm run build --workspace @alpha/react` | 先编译设计令牌，再构建 React 库 |
| `npm run tokens` | `npm run build --workspace @alpha/tokens` | `style-dictionary build --config ./style-dictionary.config.js`，生成 `design-tokens/dist/` 下 css/scss/ts/json |
| 包内 `prebuild` | `npm --prefix ../../design-tokens run build` | 保证令牌产物先就绪 |
| 包内 `build` | `tsc -p tsconfig.build.json && vite build` | `tsc` 仅产出声明（`declaration: true`、`emitDeclarationOnly: true`、`declarationDir: ./dist`）；`vite build` 以 `src/index.ts` 为 lib entry，ES 格式、`fileName: index`，external `react`/`react-dom`/`react/jsx-runtime` |

### 1.2 `npm run build` 产物

| 产物 | 生成者 | 说明 |
|---|---|---|
| `packages/react/dist/index.js` | `vite build`（lib mode，ES） | 运行时 bundle，聚合 23 个组件的值导出 |
| `packages/react/dist/index.d.ts` | `tsc -p tsconfig.build.json` | 类型入口，另有 `dist/components/**/*.d.ts` 供相对引用 |
| `packages/react/dist/style.css` | `vite build` | 组件 CSS Modules 的聚合样式，样式内部使用 `var(--...)` 语义变量 |

> `dist/`、`storybook-static/` 已被 `.gitignore` 忽略，属于本地生成物，不入库。

### 1.3 产物校验：`node scripts/verify-package.mjs`

脚本**真实存在**（`scripts/verify-package.mjs`），纯 Node.js ESM、仅内置模块、零第三方依赖，**全程只读**，基于 `import.meta.url` 定位、不依赖 cwd，退出码 `0` 全通过 / `1` 有失败。校验 5 类内容：

| 检查 | 内容 |
|---|---|
| `checkDeclarations` | `main` / `module` / `types` / `exports['.'].types` / `exports['.'].default` 的声明值正确且文件真实存在；并校验 `exports['./style.css']` 指向的 CSS 文件存在 |
| `checkArtifacts` | `dist/index.js` 存在且 > 1KB；`dist/style.css` 存在且非空 |
| `checkRuntimeExports` | 动态 `import` `dist/index.js`，与从 `src/index.ts` 解析出的值导出清单比对，核对数量、无缺失/多余、每个导出为 function 或 object（`forwardRef` 为 object） |
| `checkDtsPaths` | 扫描 `dist/index.d.ts` 中 `from './...'` 与 `import('./...')` 相对引用，确认对应 `.d.ts` 或 `index.d.ts` 存在，无断链 |
| `finish` | 汇总通过/失败数并打印提示，失败退出 `1` |

> **说明**：该脚本已挂到根 `npm run verify`，并在 `.github/workflows/ci.yml` 的「包可消费性验证」步骤中执行；本地也可在 `npm run build` 之后单独运行 `node scripts/verify-package.mjs`。

## 2. 发布流程（维护者）

### 2.1 需要人工授权的前置条件

| 动作 | 说明 |
|---|---|
| `npm login` | 需维护者本人在 npm 登录有效账号，**本文未执行** |
| 取得 `@alpha` scope 权限 | 首次以 scope 包公开发布，需账号具备该 scope 的发布权限；否则 `--access public` 会失败 |
| 确认版本号 | 当前 `0.0.0`，正式发布前须升版（如升到 `0.1.0`），**本次文档工作未修改任何 `package.json`** |
| 令牌包可用性 | `@alpha/react` 依赖 `@alpha/tokens: "*"`；消费方安装时需该依赖可解析（发布或私有 registry 可用），否则运行时/安装会断链 |
| Vercel 导入仓库 | 属控制台人工操作，详见第 4 节 |

### 2.2 发布前检查清单

| # | 检查项 | 命令（与真实配置一致） | 期望 |
|---|---|---|---|
| 1 | 依赖按 lockfile 安装 | `npm ci` | 成功；根 `engines.node >= 20`，CI 用 Node `22` |
| 2 | 编译设计令牌 | `npm run tokens` | `design-tokens/dist/` 产物就绪 |
| 3 | 单元测试 | `npm run test:run` | 28 文件 / 178 用例全部通过 |
| 4 | TypeScript 类型检查 | `npx tsc --noEmit -p packages/react/tsconfig.json` | 无错误（等价包内 `lint`: `tsc --noEmit`） |
| 5 | 构建 React 库 | `npm run build` | 生成 `dist/index.js`、`dist/index.d.ts`、`dist/style.css` |
| 6 | 产物校验 | `node scripts/verify-package.mjs` | 退出码 `0`，`✅ 包可消费性验证通过` |
| 7 | 文档站构建 | `npm run build-storybook` | `packages/react/storybook-static/index.html` 存在 |
| 8 | CI 绿灯 | `.github/workflows/ci.yml` | push / PR 到 `main` 的 `测试 · 类型 · 构建` 全绿 |

### 2.3 发布命令（**仅示例，不代表可执行**）

```bash
# 前置：npm login 已完成、已取得 @alpha scope 权限、版本号已确认升版
npm publish --workspace @alpha/react --access public
```

> 上述命令**仅示例**：当前仓库**未登录 npm、未取得 scope 权限、未升版、未执行过任何发布**。`@alpha/react` 未设置 `private`（根包 `private: true` 不影响 workspace 子包），`files: ["dist","src"]` 决定 tarball 内容，`exports` 决定消费方可解析的子路径。

### 2.4 发布侧已知注意点

| 点 | 现状 |
|---|---|
| `exports` 子路径 | 已声明 `"."`、`"./style.css"`、`"./package.json"`；`verify-package.mjs` 会校验样式子路径文件存在 |
| `files` | 含 `src`，源码会随包发布 |
| 版本 | `0.0.0`；根 `private: true` 不参与发布 |
| peer | `react >= 18`、`react-dom >= 18` 由消费方提供 |

## 3. 消费方接入

> 以下安装/导入均为**发布后的接入示例**；当前 `@alpha/react` 尚未发布到 npm，无法直接安装。

### 3.1 安装

```bash
npm install @alpha/react react react-dom
```

`react` / `react-dom` 为 peerDependencies（`>= 18`）；`@alpha/tokens` 是 `@alpha/react` 的 `dependencies`（`"*"`），主题 CSS 与令牌 TS 类型来自它。Node 侧遵循根 `engines.node >= 20`。

### 3.2 引入组件

```tsx
import { Button, Input, Pagination } from '@alpha/react';
```

`src/index.ts` 统一导出 23 个组件值及各自的 `export type`（如 `ButtonProps`、`InputSize`、`PaginationLocale`），由 `exports['.'].default` 指向 `dist/index.js` 提供运行时。

### 3.3 类型来源

| 项 | 值 |
|---|---|
| 入口 | `types: ./dist/index.d.ts`，且 `exports['.'].types: ./dist/index.d.ts` |
| 生成 | `tsc -p tsconfig.build.json` 以 `emitDeclarationOnly` 输出到 `./dist`，`index.d.ts` 通过相对路径引用 `components/**/*.d.ts` |
| 校验 | `scripts/verify-package.mjs` 的 `checkDtsPaths` 保证相对引用不断链 |
| TS 配置参考 | 包内 `tsconfig.json`：`strict: true`、`moduleResolution: Bundler`、`jsx: react-jsx`、`target: ES2020` |

### 3.4 引入样式：`style.css` 与设计令牌 CSS 的关系

| 文件 | 归属 | 内容 | 是否含 token 定义 |
|---|---|---|---|
| `@alpha/react` 的 `dist/style.css` | Vite lib 构建产物 | 23 个组件的 CSS Modules 聚合样式，只写 `var(--button-primary-default)` 这类**语义变量引用** | ❌ 不含 |
| `@alpha/tokens/css/base.css` | `@alpha/tokens` 的 `exports` 子路径 | 原始色板、spacing、border-radius、border-width、size、typography，挂在 `:root` | ✅ 基础 token 定义 |
| `@alpha/tokens/css/theme-light.css` | 同上 | `semantic.light.*`，前缀 `semantic-light-` 被剥离，挂在 `:root, [data-theme="light"]` | ✅ 语义 token 定义 |
| `@alpha/tokens/css/theme-dark.css` | 同上 | `semantic.dark.*`，前缀 `semantic-dark-` 被剥离，挂在 `[data-theme="dark"]` | ✅ 语义 token 定义 |

**结论**：组件样式与设计令牌 CSS 是「引用方 / 定义方」的关系，**两者都要引入**，否则 `var(--...)` 无值；Storybook 的 `.storybook/preview.ts` 正是同时 `import '@alpha/tokens/css/base.css'`、`theme-light.css`、`theme-dark.css`，再 `import './preview.css'`。

```ts
// 发布后接入示例：令牌定义方 + 组件样式引用方，两者都要引入
import '@alpha/tokens/css/base.css';
import '@alpha/tokens/css/theme-light.css';
import '@alpha/tokens/css/theme-dark.css';
import '@alpha/react/style.css';
```

> `@alpha/react` 的 `exports` 已声明 `"./style.css"` → `./dist/style.css`，配合 `sideEffects: ["**/*.css"]`，打包器不会误删样式；`verify-package.mjs` 会校验该子路径产物真实存在。

### 3.5 Light / Dark 主题切换

```html
<html data-theme="light">  <!-- 或 "dark" -->
```

```ts
document.documentElement.setAttribute('data-theme', 'dark');
```

- `theme-light.css` 的选择器是 `:root, [data-theme="light"]`（默认即 light）；`theme-dark.css` 的选择器是 `[data-theme="dark"]`，切换属性即可切换语义变量取值。
- 组件始终消费语义变量，不含硬编码色值，故无需改组件代码。
- Storybook 侧由 `@storybook/addon-themes` 的 `withThemeByDataAttribute` 提供 `light` / `dark` 切换，`attributeName: 'data-theme'`，`defaultTheme: 'light'`。

## 4. CI / 部署

### 4.1 CI 校验链（见 `.github/workflows/ci.yml`）

| 阶段 | 命令 / 动作 | 说明 |
|---|---|---|
| 前置 | `actions/checkout@v4`；`actions/setup-node@v4`（Node `22`，`cache: npm`）；`permissions: contents: read`；`concurrency` 取消同分支旧任务 | `runs-on: ubuntu-latest`，触发于 push/PR 到 `main` |
| 依赖 | `npm ci` | 严格按 lockfile 安装 |
| 令牌 | `npm run tokens` | 编译设计令牌 |
| 测试 | `npm run test:run` | 运行单元测试（28 文件 / 178 用例） |
| 类型 | `npx tsc --noEmit -p packages/react/tsconfig.json` | TypeScript 类型检查 |
| 构建 | `npm run build` | 构建 `@alpha/react` 组件库（js + d.ts + css） |
| 验包 | `node scripts/verify-package.mjs` | 包可消费性验证（导出 / 声明 / 样式） |
| 文档站 | `npm run build-storybook` | 构建 Storybook 文档站（23 组件） |
| 收尾 | `test -f packages/react/storybook-static/index.html && echo "Storybook 产物 OK"` | 校验产物存在 |

> CI 已覆盖 `npm run build` 与包校验，库产物回归会在 push 时自动拦截。

### 4.2 `vercel.json`

| 字段 | 值 |
|---|---|
| `buildCommand` | `npm run build-storybook` |
| `installCommand` | `npm ci` |
| `outputDirectory` | `packages/react/storybook-static` |
| `framework` | `null`（Other / 无） |
| `cleanUrls` | `true` |
| `headers` | `/(.*)\.(woff2\|woff\|ttf\|otf)` → `Cache-Control: public, max-age=31536000, immutable`（字体长期缓存） |

- 另有 `packages/react/vercel.json`（`outputDirectory: storybook-static`、`framework: null`）。
- `.vercelignore` 排除 `.git`、`.gitignore`、`node_modules`、`design-tokens/dist`、`**/storybook-static`、`**/.vitest-cache`、`**/.vitest-tmp`、`**/__tests__`、`**/*.test.tsx`、`packages/react/src/test`、`.env*` 与 `*.local`；**明确不排除 stories**（stories 是 Storybook 构建源）。

### 4.3 人工授权清单

| 动作 | 是否已自动完成 | 说明 |
|---|---|---|
| `npm login` | ❌ 未执行 | 需维护者人工登录 |
| 取得 `@alpha` scope 权限 / 升版 | ❌ 未完成 | `version` 仍为 `0.0.0`，无发布记录 |
| `npm publish --workspace @alpha/react --access public` | ❌ 未执行 | 仅示例命令 |
| Vercel 导入本仓库（Framework 选「Other / 无」） | ❌ 需人工在控制台完成 | 配置文件已就绪，导入后才会自动部署；`.DEPLOY_KEY_SETUP.md` 为本地指引且不入库 |

---

**口诀：先测类型再构建，验包绿灯才发布；组件带样式、样式靠令牌，换肤只换 `data-theme`。**
