# Alpha（奥法）— 贡献指南

> 面向设计与前端贡献者。本文的命令、路径、脚本均取自仓库现存配置；发布与部署相关的**人工授权动作**统一见 [`docs/PUBLISHING.md`](docs/PUBLISHING.md)。
> 结论先行：任何贡献都必须做到「令牌先编译、组件只消费语义变量、中文文档与中文可访问名称、类型/测试/审计脚本全绿、提交符合 Conventional Commits」，CI 校验链见 [ci.yml](.github/workflows/ci.yml)。

## 1. 项目定位

| 项 | 内容 |
|---|---|
| 名称 | **Alpha**，中文名 **奥法**；设计系统（Design System） |
| 由来 | 派生自巴西银行的开源设计系统，已完成品牌与命名的全面重构，现以独立品牌运作 |
| 组成 | 设计令牌流水线（`@alpha/tokens`）+ React 组件库（`@alpha/react`）+ Storybook 文档站 |
| 语言 | 全库中文：文档、注释、Storybook 归类、`aria-label`、分页文案；禁止葡语文案与上游命名残留 |
| 工程形态 | npm workspaces：`["design-tokens", "packages/*"]`；根包 `alpha` 为 `private: true`，`version: 0.0.0` |
| 主题机制 | 语义 token 编译为 `base.css` / `theme-light.css` / `theme-dark.css`，通过 `<html data-theme="light\|dark">` 切换 |
| 流水线 | `Figma Tokens → design-tokens/ → Style Dictionary → dist/（css/scss/ts/json） → packages/react/ → React + Storybook → CI → Vercel` |
| 现状 | 未发布；`@alpha/react` 与根包 `version` 均为 `0.0.0`，无历史发布记录 |

## 2. 目录结构

| 路径 | 职责 |
|---|---|
| `design-tokens/` | `@alpha/tokens`：W3C DTCG 源 `design-tokens.json`、`style-dictionary.config.js`、`tokens-flat.json`，生成物在 `dist/`（css / scss / ts / json） |
| `design-tokens/style-dictionary.config.js` | 定义三个主题 CSS 的选择器与语义前缀剥离规则，以及 scss / ts / json 平台产物 |
| `packages/react/src/components/` | 23 个组件；每个组件目录含 `X.tsx`、`X.module.css`、`X.stories.tsx` 三件套 |
| `packages/react/src/index.ts` | 统一导出 23 个组件值及各自的 `export type` 类型 |
| `packages/react/src/__tests__/` | Vitest 用例（按 `form/`、`display/` 等分类；无障碍用例见 `a11y/`） |
| `packages/react/src/test/setup.ts` | 测试初始化：注册 jest-dom 匹配器、`afterEach` 清理 DOM |
| `packages/react/vitest.config.ts` | `jsdom` + `globals: true` + `setupFiles`；单 worker 串行与项目内缓存目录 |
| `packages/react/.storybook/` | `main.ts`（stories 收集、addons）、`preview.ts`（令牌 CSS 与主题切换装饰器）、`preview.css` |
| `scripts/` | 只读校验脚本，如 `verify-package.mjs` |
| `.github/workflows/ci.yml` | CI 校验链（见 ci.yml） |
| `vercel.json` | Vercel 文档站部署配置 |
| `docs/` | `PUBLISHING.md`（发布 / 消费指南）、`ACCESSIBILITY.md`（无障碍契约） |
| `package.json` | 根 workspaces、根脚本、`engines.node >= 20` |

## 3. 开发环境

| 项 | 值 / 命令 | 依据 |
|---|---|---|
| Node | `>= 20`（根 `engines.node >= 20`）；CI 固定 Node `22` | `package.json`、见 ci.yml |
| 依赖安装 | `npm ci`（严格按 lockfile 安装，勿用 `npm install` 改动 lockfile 作为交付前提） | 见 ci.yml |
| 令牌编译 | `npm run tokens` → `npm run build --workspace @alpha/tokens` → `style-dictionary build --config ./style-dictionary.config.js` | `package.json`、`design-tokens/package.json` |
| 本地文档站 | `npm run storybook`（`storybook dev -p 6006`，访问 `http://localhost:6006`） | `package.json`、`packages/react/package.json` |
| 推荐准备顺序 | `npm ci` → `npm run tokens` → `npm run storybook` | 结论 |

> 说明：受运行环境限制，Vitest 将 `TEMP` / `TMP` / `TMPDIR` 重定向到项目内 `node_modules/.vitest-tmp`，`cacheDir` 指向 `node_modules/.vitest-cache`，并采用单 worker 串行（`fileParallelism: false`、`maxWorkers/minWorkers: 1`），以规避系统临时目录权限问题；详情见 `packages/react/vitest.config.ts`。

## 4. 常用脚本（真实存在）

### 4.1 根脚本（`package.json`）

| 命令 | 展开 | 作用 |
|---|---|---|
| `npm run tokens` | `npm run build --workspace @alpha/tokens` | 编译设计令牌到 `design-tokens/dist/` |
| `npm run storybook` | `npm run storybook --workspace @alpha/react` | 启动 Storybook（6006） |
| `npm run build-storybook` | `npm run tokens && npm run build-storybook --workspace @alpha/react` | 先编译令牌，再构建静态文档站 |
| `npm run build` | `npm run tokens && npm run build --workspace @alpha/react` | 先编译令牌，再构建 React 库（`dist/index.js`、`index.d.ts`、`style.css`） |
| `npm run test` | `npm run test --workspace @alpha/react` | Vitest watch 模式 |
| `npm run test:run` | `npm run test:run --workspace @alpha/react` | Vitest 单次运行（CI 使用） |

### 4.2 包内脚本

| 包 | 命令 | 展开 / 作用 |
|---|---|---|
| `@alpha/react` | `lint` | `tsc --noEmit`（包内类型检查，等价 `npx tsc --noEmit -p packages/react/tsconfig.json`） |
| `@alpha/react` | `test` / `test:run` | `vitest` / `vitest run` |
| `@alpha/react` | `build` | 清空 `dist` → `tsc -p tsconfig.build.json` → `vite build`（`emptyOutDir: false` 保留 `.d.ts`） |
| `@alpha/react` | `build-storybook` | `storybook build -o storybook-static` |
| `@alpha/react` | `dev` / `storybook` | `vite` / `storybook dev -p 6006` |
| `@alpha/react` | `prebuild` / `prebuild-storybook` | `npm --prefix ../../design-tokens run build`，保证令牌产物先就绪 |
| `@alpha/tokens` | `build` / `clean` | `style-dictionary build --config ./style-dictionary.config.js` / `rimraf dist` |

### 4.3 校验 / 审计脚本（全程只读，命令见 [README 质量校验](README.md#质量校验)）

| 命令 | 作用 | 现状 |
|---|---|---|
| `node scripts/verify-package.mjs` | 包可消费性：声明指向、核心产物、运行时导出、`index.d.ts` 相对路径、样式子路径；纯 Node ESM、零第三方依赖，退出码 `0` / `1` | 已存在，且已接入 CI（见 ci.yml） |
| `node scripts/verify-tokens.mjs` | 设计令牌一致性校验 | 命令已确定，随本次交付新增 |
| `node scripts/verify-components.mjs` | 组件清单完整性校验 | 命令已确定，随本次交付新增 |

## 5. 新增一个组件：标准流程

| # | 步骤 | 产物 / 命令 | 依据 |
|---|---|---|---|
| 1 | **三件套**：在 `packages/react/src/components/X/` 下建立 `X.tsx`、`X.module.css`、`X.stories.tsx` | 组件实现、CSS Modules 样式、Storybook 文档 | 现有 23 个组件目录 |
| 2 | **导出组件与类型**：在 `packages/react/src/index.ts` 追加 `export { X } from './components/X/X';` 与 `export type { XProps, ... } from './components/X/X';` | 值与类型统一从 `@alpha/react` 导出 | `src/index.ts`、`verify-package.mjs` 的 `checkRuntimeExports` |
| 3 | **stories 中文 title**：`title: '组件/X'`，归入中文「组件」分类；`description` / 参数说明 / `args` 文案全部中文 | Storybook 侧边栏一致 | `.storybook/main.ts` 收集 `../src/**/*.stories.@(ts\|tsx)`；现有 stories 的 `title: '组件/X'` |
| 4 | **测试**：在 `packages/react/src/__tests__/` 对应分类下新增 `X.test.tsx`，覆盖渲染、交互、可访问性（role / aria / 键盘）；无障碍用例归入 `a11y/` | Vitest + Testing Library + jsdom | `vitest.config.ts`、`src/test/setup.ts` |
| 5 | **跑类型检查 / 测试 / 审计脚本** | `npx tsc --noEmit -p packages/react/tsconfig.json` → `npm run test:run` → `npm run build` → `node scripts/verify-package.mjs`、`node scripts/verify-tokens.mjs`、`node scripts/verify-components.mjs`（见 README「质量校验」） | 见 ci.yml |
| 6 | **本地目视验收** | `npm run storybook`，在 light / dark 双主题、键盘与 `:focus-visible` 状态下检查 | `.storybook/preview.ts` 的 `withThemeByDataAttribute` |
| 7 | **提交** | 遵循 Conventional Commits，分支 → PR 到 `main`，CI 全绿后合并 | 见第 7 节 |

> 结论：新组件若缺少 `src/index.ts` 导出，`verify-package.mjs` 的运行时导出比对会失败；若 stories 未归入「组件」分类，文档站侧边栏会不一致。

## 6. 代码约定

| 约定 | 要求 |
|---|---|
| `forwardRef` | 所有组件用 `forwardRef`（含命名函数，便于调试），ref 指向真实根元素；泛型组件先定义泛型函数再断言签名（参见 `Table`） |
| `className` | 允许外部传入并合并到根元素；用 `[...].filter(Boolean).join(' ')` 拼接，语义样式类在前、`className` 在后 |
| `...rest` | 其余原生属性透传到根元素，不得吞掉；与组件 API 冲突的原生属性用 `Omit` 剔除（如 `size`、`type`、`onChange`、`content`、`title`）后再声明专用签名 |
| CSS 变量 / 禁硬编码色 | 组件 `X.module.css` 只引用语义变量 `var(--button-primary-default)` 等，**绝不直接写原始色值**，也不直接消费 `var(--color-...)` 原始色板；新增语义变量须改 `design-tokens/design-tokens.json` 后 `npm run tokens` |
| 中文注释 | 注释、Story 文档、参数说明、测试描述一律中文；`aria-label`、`aria-valuetext`、状态与分页文案用中文 |
| 语言边界 | 零葡语内容、零上游命名残留；装饰性图标用 `aria-hidden="true"`，可读名称不得依赖颜色或图标单独表达 |
| 焦点可见 | 交互元素提供 `:focus-visible` 焦点环；不得用 `outline: none` 而不给替代焦点样式 |
| 三件套一致性 | 组件名、目录名、CSS Modules 名、stories title 中的 `X` 保持一致；类型以 `XProps` 及具名联合类型导出 |
| 主题 | 同时验收 `data-theme="light"` 与 `data-theme="dark"`，不引入主题判断的 JS 分支，只依赖 CSS 变量切换 |
| 动效 | 过渡以 `120ms ease` 为主；循环动画须在 `@media (prefers-reduced-motion: reduce)` 下停止（参见 `Spinner`、`Skeleton`） |

## 7. 提交规范与分支 / PR 流程

### 7.1 Conventional Commits

格式：`<type>(<scope>): <中文描述>`，破坏性变更用 `!` 并在正文写 `BREAKING CHANGE:` 说明。

| type | 用途 |
|---|---|
| `feat` | 新组件、新令牌、新能力 |
| `fix` | 缺陷修复 |
| `docs` | 文档（README / docs / stories 文案） |
| `style` | 不影响逻辑的样式与格式 |
| `refactor` | 重构 |
| `perf` | 性能 |
| `test` | 测试增删改 |
| `build` | 构建链路、产物配置 |
| `ci` | CI 与部署配置 |
| `chore` | 杂项维护 |
| `revert` | 回滚 |

常用 scope：`tokens`、`react`、`storybook`、`ci`、`docs`、`scripts`。示例：`feat(react): 新增 X 组件`、`fix(tokens): 修正暗色主题语义变量`、`docs: 补充无障碍契约`。

### 7.2 分支与 PR

| # | 环节 | 要求 |
|---|---|---|
| 1 | 切分支 | 从 `main` 切出语义化分支（如 `feat/x-component`、`fix/tokens-dark`），不直接向 `main` 提交 |
| 2 | 本地自检 | 类型检查、测试、构建、审计脚本全绿（见第 5 节流程表） |
| 3 | 提交 | Conventional Commits，一个提交聚焦一件事，中文描述 |
| 4 | 开 PR | 目标分支 `main`；说明变更内容、涉及的组件 / 令牌清单、测试结果、破坏性变更 |
| 5 | CI | push / PR 到 `main` 触发校验链（见 ci.yml）；同一分支新提交会取消旧任务（`concurrency`），权限为 `contents: read` |
| 6 | 合并 | CI 全绿且评审通过后合并到 `main`；不跳过 CI |

## 8. CI 校验链（见 ci.yml）

| 环节 | 命令 / 动作 | 说明 |
|---|---|---|
| 触发与环境 | `push` / `pull_request` 到 `main`；`ubuntu-latest`；`actions/setup-node@v4`（Node `22`、`cache: npm`）；`permissions: contents: read`；`concurrency` 取消同分支旧任务 | job `verify`：测试 · 类型 · 构建 |
| 依赖 | `npm ci` | 严格按 lockfile 安装 |
| 令牌 | `npm run tokens` | 编译设计令牌 |
| 测试 | `npm run test:run` | 单元测试（含 role / aria / 键盘用例） |
| 类型 | `npx tsc --noEmit -p packages/react/tsconfig.json` | TypeScript 类型检查 |
| 构建 | `npm run build` | 生成 `dist/index.js`、`index.d.ts`、`style.css` |
| 产物校验 | `node scripts/verify-package.mjs` | 包可消费性（导出 / 声明 / 样式） |
| 文档站 | `npm run build-storybook`，并校验 `packages/react/storybook-static/index.html` 存在 | 静态文档站产物 |

> **不写死步数**：以上仅为当前环节说明，**环节顺序、数量与最新内容一律以 `.github/workflows/ci.yml` 为准（见 ci.yml）**；校验链扩展时以该文件为唯一事实来源，文档不承诺固定步数。

## 9. 发布流程

- **完整发布与消费指南见 [`docs/PUBLISHING.md`](docs/PUBLISHING.md)**：本地构建链路、产物清单、发布前检查清单、消费方接入、CI / 部署配置、人工授权清单。
- 结论：当前仓库**未发布**，`version` 仍为 `0.0.0`；`npm login`、取得 `@alpha` scope 权限、升版、`npm publish`、Vercel 导入仓库均属**需维护者人工授权的动作**，贡献者不得在 PR 中执行。
- 发布前须保证：CI 全绿（见 ci.yml）、`node scripts/verify-package.mjs` 退出码 `0`、`npm run build-storybook` 产物存在。

---

**口诀：令牌先编译、组件只消费；三件套加导出，中文 stories 与测试；类型测试审计全绿，规范提交、见 ci.yml。**
