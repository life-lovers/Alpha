# 变更日志 / Changelog

**Alpha（奥法）设计系统** 的显著变更记录。格式遵循 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/) 结构：版本号 + 日期 + `新增` / `修复` / `变更` 分类。

> **状态声明（务必先读）**：截至 `2026-12-13`，根 `package.json` 与 `packages/react/package.json` 的 `version` 均为 `0.0.0`；仓库中**没有任何历史发布记录**，也**未执行过 `npm publish`**。下方 `[0.1.0]` 是「首个可用版本」的**候选内容快照**（建议版本号 + 本日日期），并非已发布版本；正式发布前须由维护者确认升版并取得 `@alpha` scope 权限，详见 [`docs/PUBLISHING.md`](docs/PUBLISHING.md)。

## [Unreleased]

### 新增

| 分类 | 本轮细化内容 |
|---|---|
| 令牌 | 补齐 6 个 `elevation` 语义令牌（light / dark），消除组件 CSS 中的硬编码色值；Style Dictionary 配置补 `dist/ts/tokens.js` 入口（`javascript/es6` 格式） |
| 组件 | `Modal` 实现 WAI-ARIA dialog 焦点管理：打开时初始聚焦（优先首个可聚焦元素，否则面板 `tabIndex=-1`）、`Tab` / `Shift+Tab` 焦点陷阱循环、关闭 / 卸载恢复打开前焦点、`Escape` 与遮罩关闭、`body` 滚动锁定与恢复 |
| 测试 | 新增 42 个 a11y 键盘 / ARIA / 受控用例，`Modal` 另增补 13 个用例；总数由 88 增至 **143 个用例**、共 **26 个测试文件** |
| 文档 | 4 篇中文 MDX 文档（`01-Introduction`、`02-Tokens`、`03-Accessibility`、`04-Components`）；新增 `CONTRIBUTING.md` 与 `docs/ACCESSIBILITY.md`，并同步修订 `docs/PUBLISHING.md`、`README.md` |
| 工程 | 新增 `scripts/verify-tokens.mjs`、`scripts/verify-components.mjs` 两个零第三方依赖、全程只读的审计脚本，覆盖令牌一致性、组件清单完整性与上游命名 / 葡语特征词残留 |

### 修复

| 分类 | 本轮细化内容 |
|---|---|
| 语言 | 葡语描述汉化：令牌源与产物的描述文本、`.storybook/preview.ts` 第 4 行注释改为纯中文；5 个 stories 的葡语导出名统一改为英文 `AllVariants` |
| 文档 | 修正因并行开发过时的表述：`docs/ACCESSIBILITY.md` 的 `Modal` 焦点契约与检查清单、`docs/PUBLISHING.md` 与 `README.md` 的 CI 步数与测试数字 |

### 变更

| 分类 | 本轮细化内容 |
|---|---|
| 文档 | `README.md` 与 `docs/PUBLISHING.md` 的 CI 表述统一为「CI 校验链（见 `.github/workflows/ci.yml`）」，不再写死步数；测试规模更新为 26 个测试文件 / 143 个用例 |

### 新增（夜间自主细化）

| 分类 | 内容 |
|---|---|
| 质量 | 接入 `@vitest/coverage-v8` 覆盖率与四项阈值；新增 `scripts/verify-contrast.mjs` 零依赖 WCAG 2.1 对比度审计（报告模式，368 组配对如实暴露 130 组严重低对比，色值调整属设计决策待确认）；新增 28 个 SSR 用例（`@vitest-environment node`），23 组件全覆盖且无 DOM 依赖崩溃 |
| 部署 | 新增 `.github/workflows/deploy-pages.yml`（configure-pages / upload-pages-artifact / deploy-pages）与 `docs/DEPLOYMENT.md`，作为 Vercel 之外的全自动 Pages 链路 |
| 文档 | 新增 `docs/ROADMAP.md`：现状基线、P0–P2 优先级矩阵、明早统一确认清单、质量护栏 |
| 工程 | CI 校验链扩为 11 步（+ 覆盖率阈值、+ 对比度报告）；根包加 `test:coverage`、`verify:contrast` 并纳入 `npm run verify`；`.gitignore` 忽略 `coverage/` |

> 测试规模由 26 文件 / 143 用例增至 **28 文件 / 171 用例**。对比度脚本发现的设计问题、Pages Source 启用、npm 发包等需人工确认事项统一见 `docs/ROADMAP.md`。

### 新增（2026-12-14 凌晨 · 自动化小步增量）

| 分类 | 内容 |
|---|---|
| 测试 | 补齐 `Button` 分支用例 7 个：`iconLeft` / `iconRight` / `isIconOnly`、`variant` / `size` / `fullWidth` / `className` / `type`、`forwardRef` 与 `rest` 透传；`Button.tsx` 由 84.61% lines / 16.66% branches 提升至 **100% 全覆盖** |
| 覆盖率 | 全库 lines/statements **93.98% → 94.37%**、branches **81.15% → 82.77%**、functions 94.23% 持平；四项阈值（85 / 85 / 85 / 75）不变 |
| 文档 | 测试规模口径全库同步 **28 文件 / 171 → 178 用例**（README、ROADMAP、PUBLISHING、DEPLOYMENT、vitest 配置注释、2 篇 MDX、`ci.yml` 步骤名）；历史沿革条目保留原值不改 |

### 新增（2026-12-14 · 自动化小步增量第 2 轮）

| 分类 | 内容 |
|---|---|
| 测试 | 补齐 `Select` 分支用例 7 个：`error` / `helperText` 与 `aria-invalid` / `aria-describedby` 关联、`variant` / `size` / `fullWidth` / `iconLeft` / `className`、`disabled`、自定义 `id` 与 `forwardRef`、`rest` 透传、空 `options`；`Select.tsx` 由 92.59% lines / 36.36% branches 提升至 **100% 全覆盖** |
| 覆盖率 | 全库 lines/statements **94.37% → 94.76%**、branches **82.77% → 85.11%**、functions 94.23% 持平；四项阈值（85 / 85 / 85 / 75）不变 |
| 文档 | 测试规模口径全库同步 **28 文件 / 178 → 185 用例**（README、ROADMAP、PUBLISHING、DEPLOYMENT、vitest 配置注释、2 篇 MDX、`ci.yml` 步骤名）；历史沿革条目保留原值不改 |
| 工程 | `.gitignore` 补 `/.workbuddy/` 与 `*.timestamp-*.mjs` 两条忽略规则，避免 `git add -A` 纳入自动化内部记忆与 Vite 临时产物（不删除任何已跟踪文件） |

### 新增（2026-12-14 · 自动化小步增量第 3 轮）

| 分类 | 内容 |
|---|---|
| 测试 | 补齐 `Breadcrumb` 分支用例 7 个：`maxItems` 折叠（首尾保留 / 省略号 / 省略项数）、`maxItems=1` 与未触发溢出的全量渲染分支、无 `href` 项渲染为 `<button>` 并触发 `onClick`、链接项 `onClick`、ReactNode separator 与 label、`className` / `forwardRef` / `rest` 透传；`Breadcrumb.tsx` 由 72.05% lines / 46.15% branches 提升至 **100% 全覆盖** |
| 覆盖率 | 全库 lines/statements **94.76% → 95.99%**、branches **85.11% → 87.39%**（分母 336 → 341）、functions 94.23% 持平；四项阈值（85 / 85 / 85 / 75）不变 |
| 文档 | 测试规模口径全库同步 **28 文件 / 185 → 192 用例**（README、ROADMAP、PUBLISHING、DEPLOYMENT、vitest 配置注释、2 篇 MDX、`ci.yml` 步骤名）；ROADMAP 覆盖率数字与进展段同步（任务状态仍 ✅ 已完成、未变化）；历史沿革条目保留原值不改 |

### 新增（2026-12-14 · 自动化小步增量第 4 轮）

| 分类 | 内容 |
|---|---|
| 测试 | 补齐 `Checkbox` 分支用例 7 个：`helperText` 与 `aria-describedby` 关联、`error` 与 `aria-invalid`、`className` 透传、自定义 `id` 与 `useId` 生成、`forwardRef` 与 `rest` 透传、`aria-describedby` 兜底、无 `label` 时 `aria-label` 可访问名；`Checkbox.tsx` 由 92.5% lines / 50% branches 提升至 **100% 全覆盖** |
| 覆盖率 | 全库 lines/statements **95.99% → 96.18%**、branches **87.39% → 88.43%**（分母 341 → 346）、functions 94.23% 持平；四项阈值（85 / 85 / 85 / 75）不变 |
| 文档 | 测试规模口径全库同步 **28 文件 / 192 → 199 用例**（README、ROADMAP、PUBLISHING、DEPLOYMENT、vitest 配置注释、2 篇 MDX、`ci.yml` 步骤名）；ROADMAP 覆盖率数字与进展段同步（任务状态仍 ✅ 已完成、未变化）；历史沿革条目保留原值不改 |

### 新增（2026-12-14 · 自动化小步增量第 5 轮）

| 分类 | 内容 |
|---|---|
| 测试 | 补齐 `Radio` 分支用例 7 个：`helperText` 与 `aria-describedby` 关联、`error` 与 `aria-invalid`、`className` 透传、自定义 `id` 与 `useId` 生成、`forwardRef` 与 `rest` 透传、`aria-describedby` 兜底、无 `label` 时 `aria-label` 可访问名；`Radio.tsx` 由 92.5% lines / 50% branches 提升至 **100% 全覆盖** |
| 覆盖率 | 全库 lines/statements **96.18% → 96.38%**、branches **88.43% → 89.45%**（分母 346 → 351）、functions 94.23% 持平；四项阈值（85 / 85 / 85 / 75）不变 |
| 文档 | 测试规模口径全库同步 **28 文件 / 199 → 206 用例**（README、ROADMAP、PUBLISHING、DEPLOYMENT、vitest 配置注释、2 篇 MDX、`ci.yml` 步骤名）；ROADMAP 覆盖率数字与进展段同步（任务状态仍 ✅ 已完成、未变化）；历史沿革条目保留原值不改 |

### 新增（2026-12-14 · 自动化小步增量第 6 轮）

| 分类 | 内容 |
|---|---|
| 测试 | 补齐 `Input` 分支用例 7 个：`iconLeft` / `iconRight` 装饰渲染与 `aria-hidden` 契约、`helperText` 与 `aria-describedby` 关联、`variant` / `size` / `fullWidth` / `className` / `disabled`、自定义 `id` 与 `useId` 生成、`forwardRef` 与 `rest` 透传、无 `helperText` 时 `aria-describedby` 兜底、无 `label` 时 `aria-label` 可访问名；`Input.tsx` 由 90.76% lines / 53.33% branches 提升至 **100% 全覆盖** |
| 覆盖率 | 全库 lines/statements **96.38% → 96.76%**、branches **89.45% → 91.47%**（分母 351 → 352）、functions 94.23% 持平；四项阈值（85 / 85 / 85 / 75）不变 |
| 文档 | 测试规模口径全库同步 **28 文件 / 206 → 213 用例**（README、ROADMAP、PUBLISHING、DEPLOYMENT、vitest 配置注释、2 篇 MDX、`ci.yml` 步骤名）；ROADMAP 覆盖率数字与进展段同步（任务状态仍 ✅ 已完成、未变化）；历史沿革条目保留原值不改 |

> 以上仅为 `[Unreleased]` 段的细化条目，下方 `[0.1.0]` 候选快照及其演进阶段、修复记录等历史沿革内容保持不变。

## [0.1.0] - 2026-12-13（未发布 / Unreleased）

### 演进阶段一览

| # | 阶段 | 事实要点 | 主要依据 |
|---|---|---|---|
| 1 | 派生与改名 | 从 `fabiocjardim/unids`（巴西银行 Banco do Brasil 的 uniDS 设计系统）派生，全局改名 **Alpha**、中文名 **奥法**，以独立品牌运作 | `README.md` |
| 2 | 全库汉化 | 原葡语（pt-BR）内容 → 中文：组件文档、Storybook 归类、组件内 `aria-label` / 分页文案、注释与说明 | `README.md`、`src/index.ts`、各 `*.tsx` |
| 3 | 组件扩容 | 从 **1 个 Button** 扩到 **23 个组件**，7 个分类，统一由 `@alpha/react` 导出 | `README.md`、`packages/react/src/index.ts` |
| 4 | 测试体系 | Vitest + Testing Library + jsdom，**23 个测试文件 / 88 个用例**全部通过 | `README.md`、`packages/react/vitest.config.ts` |
| 5 | CI 与部署 | GitHub Actions `.github/workflows/ci.yml`、`vercel.json`、`.vercelignore` 配置齐备 | 对应配置文件 |
| 6 | 包可消费性 | `npm run build` 产物链路 + `scripts/verify-package.mjs` 只读校验脚本 | `packages/react/package.json`、`scripts/verify-package.mjs` |

### 新增

#### 品牌与流水线

| 项目 | 内容 |
|---|---|
| 命名 | `alpha`（根，`displayName: "Alpha（奥法）"`）、`@alpha/tokens`、`@alpha/react` |
| 令牌流水线 | `design-tokens/design-tokens.json`（W3C DTCG 源）→ Style Dictionary → `dist/css/`、`dist/scss/`、`dist/ts/`、`dist/json/` |
| 主题 CSS | `base.css`（`:root`，非主题 token）、`theme-light.css`（`:root, [data-theme="light"]`）、`theme-dark.css`（`[data-theme="dark"]`）；语义前缀 `semantic-light-` / `semantic-dark-` 被剥离 |
| 令牌消费规则 | 组件只消费语义变量 `var(--button-primary-default)`，绝不直接消费原始色值 |
| 工程骨架 | npm workspaces `["design-tokens", "packages/*"]`，根 `engines.node >= 20`；`type: module`（`@alpha/react`） |
| 文档站 | Storybook 8（`@storybook/react-vite` + `addon-essentials` + `addon-themes`），`stories` 收集 `../src/**/*.stories.@(ts|tsx)`，侧边栏统一归入「组件」 |

#### 组件库（23 个，按分类）

| 分类 | 数量 | 组件 |
|---|---|---|
| 基础 | 4 | Button、Input、Card、Badge |
| 表单 | 5 | Select、Checkbox、Radio、Switch、Slider |
| 数据展示 | 3 | Table、Pagination、Breadcrumb |
| 反馈 | 3 | Alert、Progress、Toast |
| 展示 | 3 | Avatar、Divider、Skeleton |
| 交互 / 浮层 | 4 | Modal、Tabs、Tooltip、Popover |
| 加载 | 1 | Spinner |
| **合计** | **23** | 每个组件含 `X.tsx`、`X.module.css`、`X.stories.tsx` 三件套 |

组件共性：`forwardRef`、语义 token 驱动（零硬编码色值）、全中文文档、支持 Light/Dark，`src/index.ts` 统一导出组件值与对应 `export type`。

#### 测试体系（Vitest）

| 项目 | 配置 / 命令 |
|---|---|
| 运行 | `npm run test`（watch）、`npm run test:run`（单次，CI 使用）；workspace 内为 `vitest` / `vitest run` |
| 环境 | `jsdom` + `globals: true` + `setupFiles: ['./src/test/setup.ts']`（jest-dom 匹配器） |
| 覆盖 | 渲染、交互、可访问性（role / aria / 键盘）；`src/__tests__/` 下 23 文件 / 88 用例 |
| 规模 | `23 个测试文件，88 个用例全部通过` |

#### CI 与部署配置

| 项目 | 配置 |
|---|---|
| 触发 | `.github/workflows/ci.yml`：push / PR 到 `main`；`concurrency` 取消同分支旧任务；`permissions: contents: read` |
| 环境 | `ubuntu-latest` + `actions/setup-node@v4`（Node `22`，`cache: npm`）+ `npm ci` |
| 校验 | 4 个编号步骤（编译令牌 → 88 用例 → `tsc --noEmit` → `build-storybook`）+ 产物存在校验 |
| 部署 | `vercel.json`：`buildCommand: npm run build-storybook`、`installCommand: npm ci`、`outputDirectory: packages/react/storybook-static`、`framework: null`、`cleanUrls: true`、字体长期缓存头 |
| 忽略规则 | `.vercelignore`：排除 `node_modules`、`design-tokens/dist`、`**/storybook-static`、测试代码与本地 env |

#### 发布侧基础设施

| 项目 | 内容 |
|---|---|
| 构建脚本 | `npm run build` = `npm run tokens && npm run build --workspace @alpha/react`；包内 `build` = 清空 `dist` → `tsc -p tsconfig.build.json` → `vite build`（`emptyOutDir: false` 保留 `.d.ts`） |
| 包声明 | `main` / `module` → `./dist/index.js`，`types` / `exports['.'].types` → `./dist/index.d.ts`，`exports['.'].default` → `./dist/index.js`；新增 `exports['./style.css']` → `./dist/style.css`、`exports['./package.json']`，`sideEffects: ["**/*.css"]`，`files: ["dist","src"]` |
| 产物校验 | 新增 `scripts/verify-package.mjs`：纯 Node ESM、零第三方依赖、全程只读，校验声明指向、核心产物、运行时导出、`index.d.ts` 相对路径完整性与样式子路径；12 项检查，退出码 0/1；已接入 `ci.yml` 第 5/6 步 |

### 修复

| # | 问题 | 修复结果与依据 |
|---|---|---|
| 1 | **Input 的 `size` 类型冲突**：原生 `<input>` 的 `size` 为 `number`，与组件 `'sm' \| 'md' \| 'lg'` 语义冲突 | `InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'>`，再声明 `size?: InputSize` — `packages/react/src/components/Input/Input.tsx:5-11` |
| 2 | **Pagination 错误导入路径** | 改为 `import { Button } from '../Button/Button'`（相对组件目录）— `packages/react/src/components/Pagination/Pagination.tsx:3` |
| 3 | **Pagination 非法 `HTMLNavElement` 类型** | 改用 `HTMLAttributes<HTMLElement>` 并 `Omit<..., 'onChange'>` 解决分页回调与原生 `onChange` 冲突；`forwardRef<HTMLElement, PaginationProps>`，渲染 `<nav>` — `Pagination.tsx:13,49,80` |
| 4 | **Vitest 沙箱 EPERM**：`vite-node` 写系统 TEMP/TMP 触发权限错误、worker 崩溃、测试文件漏收集 | 配置加载最早期将 `TEMP`/`TMP`/`TMPDIR` 重定向到项目内 `node_modules/.vitest-tmp`，`cacheDir: './node_modules/.vitest-cache'`，单 worker 串行（`fileParallelism: false`、`maxWorkers/minWorkers: 1`）— `packages/react/vitest.config.ts:5-26`、`README.md:75-76` |
| 5 | **`vite build` 清空 `d.ts`**：输出目录被清空导致 `tsc` 生成的类型声明丢失，`types` 声明指向不存在的文件 | `vite.config.ts` 设 `emptyOutDir: false` 保留声明；`build` 脚本先清空 `dist` 再串行 `tsc`→`vite`；`tsconfig.build.json` 排除 `src/test`/`src/__tests__`；`dist/index.d.ts` 存在性与相对引用断链纳入 `scripts/verify-package.mjs` 检查。实测产物含 `index.js`/`index.d.ts`/`style.css`、24 个 d.ts、零测试声明残留 — `packages/react/vite.config.ts`、`packages/react/package.json`、`packages/react/tsconfig.build.json` |
| 6 | **`.vercelignore` 误排除 stories**：stories 是 Storybook 的构建源，排除后文档站缺页 | 现仅排除 `**/__tests__`、`**/*.test.tsx`、`packages/react/src/test`，并在注释中明确「`stories.tsx` 是 Storybook 的构建源，不能排除」— `.vercelignore:13-16` |

### 变更

| 项目 | 变更前 | 变更后 |
|---|---|---|
| 命名空间 | uniDS / 上游命名 | `@alpha/tokens`、`@alpha/react`、根包 `alpha` |
| 语言 | 葡语（pt-BR）文档与文案 | 全库汉化（中文文档、Storybook 归类、`aria-label`、分页文案） |
| 组件规模 | 1 个 Button | 23 个组件 / 7 分类，统一 `src/index.ts` 导出 |
| 主题机制 | 语义 token 双份 API | 编译为 `base.css` + `theme-light.css` + `theme-dark.css`，通过 `<html data-theme="light\|dark">` 切换；Storybook 用 `withThemeByDataAttribute` 提供切换器 |
| 根脚本 | — | `tokens`、`storybook`、`build-storybook`、`build`、`test`、`test:run`（根 `private: true`） |
| Node 要求 | — | 根 `engines.node >= 20`，CI 固定 Node `22` |
| peer 依赖 | — | `react >= 18`、`react-dom >= 18`；`dependencies: { "@alpha/tokens": "*" }` |

> **未变更 / 明确边界**：`@alpha/react` 与根包 `version` 仍为 `0.0.0`；`@alpha/react` 未设置 `private` 字段（根包 `private: true`）；**尚未登录 npm、未取得 `@alpha` scope 权限、未升版、未执行任何发布**；Vercel 实际部署仍需在网页导入仓库。以上均为待发布前的确认项，不构成已发布能力。

---

**口诀：Token 定语义、组件只消费；先测后建、验包绿灯才发布。**
