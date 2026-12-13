# Alpha（奥法）— Design System

[![CI](https://github.com/life-lovers/Alpha/actions/workflows/ci.yml/badge.svg)](https://github.com/life-lovers/Alpha/actions/workflows/ci.yml)

> **Alpha**，中文名 **奥法** —— 设计系统（Design System）项目。
> 本项目派生自巴西银行 Banco do Brasil 的开源设计系统，已完成品牌与命名的全面重构，
> 现以 Alpha（奥法）独立运作，保留完整的 Token 流水线、React 组件库与 Storybook 架构。

**Alpha（奥法）** 设计系统完整流水线：

```
Figma Tokens      ─► design-tokens/ ──► Style Dictionary ──► tokens.css / tokens.ts
Figma 组件         ──────────────────► packages/react/   ──► React + Storybook
                                                          ──► GitHub CI ──► Vercel / GitHub Pages ──► 公开 URL
```

## 目录结构

```
.
├── design-tokens/         @alpha/tokens — W3C DTCG 源 + Style Dictionary
│   ├── design-tokens.json
│   ├── style-dictionary.config.js
│   └── dist/              (生成物: css/, scss/, ts/, json/)
│
├── packages/
│   └── react/             @alpha/react — 组件 + Storybook + 单元测试
│       ├── src/components/   23 个组件
│       ├── src/__tests__/    28 个测试文件 / 178 用例
│       ├── src/test/         Vitest 初始化
│       └── .storybook/
│
├── .github/workflows/ci.yml          CI 校验链：测试 · 类型 · 构建 · 审计
├── .github/workflows/deploy-pages.yml GitHub Pages 自动部署
├── vercel.json                Vercel 文档站部署配置
└── package.json               (npm workspaces)
```

## 组件库（23 个）

所有组件均 `forwardRef`、语义 token 驱动（零硬编码色值）、全中文文档、支持 Light/Dark 主题，从 `@alpha/react` 统一导出。

| 分类 | 组件 |
|---|---|
| 基础 | Button、Input、Card、Badge |
| 表单 | Select、Checkbox、Radio、Switch、Slider |
| 数据展示 | Table、Pagination、Breadcrumb |
| 反馈 | Alert、Progress、Toast |
| 展示 | Avatar、Divider、Skeleton |
| 交互 / 浮层 | Modal、Tabs、Tooltip、Popover |
| 加载 | Spinner |

每个组件目录含 `X.tsx`、`X.module.css`、`X.stories.tsx` 三件套，Storybook 侧边栏统一归类在「组件」下。

## 快速开始

```bash
npm install              # 安装所有依赖（workspaces，Node >= 20）
npm run tokens           # 编译生成 tokens 的 dist/
npm run storybook        # 启动 Storybook：http://localhost:6006
npm run build            # 编译 tokens + 构建 React 库（dist/index.js + index.d.ts + style.css）
node scripts/verify-package.mjs   # 校验包产物：声明 / 运行时导出 / 类型断链 / 样式
npm run build-storybook  # 构建静态文档站到 packages/react/storybook-static/
```

## 测试

使用 Vitest + Testing Library + jsdom，覆盖渲染、交互、可访问性（role / aria / 键盘）。

```bash
npm run test             # watch 模式
npm run test:run         # 单次运行（CI 使用）
```

当前状态：**28 个测试文件，178 个用例全部通过**。

> 说明：受运行环境限制，Vitest 配置将转译缓存重定向到项目内并采用单 worker 串行，
> 以规避系统临时目录权限（EPERM）问题；CI 环境同样适用。

## Light / Dark 主题

语义 token 被编译成两个 CSS 文件，通过 `data-theme` 属性切换：

```html
<html data-theme="light">  <!-- 或 "dark" -->
```

组件始终消费**语义变量**（`var(--button-primary-default)`），绝不直接使用原始色值。

## CI

CI 校验链（见 `.github/workflows/ci.yml`）在每次 push / PR 到 `main` 时运行：

| 校验 | 命令 / 动作 |
|---|---|
| 依赖 | `npm ci` 严格按 lockfile 安装 |
| 令牌 | 编译设计令牌 |
| 测试 | 运行单元测试（178 个用例） |
| 类型 | TypeScript 类型检查（`--noEmit`） |
| 构建与验包 | 构建 `@alpha/react` 组件库并用 `verify-package.mjs` 校验包可消费性 |
| 文档站 | 构建 Storybook 并校验产物 |

## 部署

Storybook 被构建为静态站点输出到 `packages/react/storybook-static/`。`vercel.json` 已配置好构建命令与产物目录：

- **构建命令**：`npm run build-storybook`
- **安装命令**：`npm ci`
- **产物目录**：`packages/react/storybook-static`

在 Vercel 导入本仓库即可自动部署（Framework 选「Other / 无」），字体资源设置了长期缓存头。

另有 **GitHub Pages 全自动链路**：`.github/workflows/deploy-pages.yml` 在 push 到 `main` 或手动触发时执行 `npm ci` → `npm run build-storybook` → `configure-pages` / `upload-pages-artifact` / `deploy-pages`，产物同上。需在仓库 **Settings → Pages → Source 选择 GitHub Actions** 后生效（待维护者确认）。两条路径的对比、启用步骤与排障见 [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md)。

## 设计令牌与主题

语义 token 由 `design-tokens/design-tokens.json`（W3C DTCG 源）经 Style Dictionary 编译，产物落在 `design-tokens/dist/`（css / scss / ts / json）。

```bash
npm run tokens   # = npm run build --workspace @alpha/tokens，编译生成 dist/
```

| `@alpha/tokens` 的 CSS 子路径 | 选择器 | 内容 |
|---|---|---|
| `@alpha/tokens/css/base.css` | `:root` | 原始色板、spacing、border-radius、border-width、size、typography |
| `@alpha/tokens/css/theme-light.css` | `:root, [data-theme="light"]` | 语义变量（light），`semantic-light-` 前缀被剥离 |
| `@alpha/tokens/css/theme-dark.css` | `[data-theme="dark"]` | 语义变量（dark），`semantic-dark-` 前缀被剥离 |

主题切换只需改 `data-theme` 属性，无需改组件代码：

```html
<html data-theme="light">  <!-- 或 "dark" -->
```

```ts
document.documentElement.setAttribute('data-theme', 'dark');
```

**结论**：组件样式（`var(--...)` 引用方）与令牌 CSS（定义方）是「引用方 / 定义方」关系，两者都要引入，否则语义变量无值；`.storybook/preview.ts` 正是同时引入三个令牌 CSS 与 `preview.css`，并由 `withThemeByDataAttribute` 提供 `light` / `dark` 切换器。组件只消费语义变量（如 `var(--button-primary-default)`），绝不直接使用原始色值。

## 无障碍

所有组件优先使用原生语义元素，补齐中文可访问名称、`role` 与 `aria-*` 状态；装饰性图标用 `aria-hidden="true"`；焦点环统一 `:focus-visible`；`Tabs` 用方向键与 roving tabindex，`Popover` / `Modal` 支持 `Escape` 关闭，`Modal` 另实现焦点陷阱与关闭后焦点归还；`Spinner` / `Skeleton` 在 `prefers-reduced-motion: reduce` 下停止循环动画。

> 设计原则、键盘交互矩阵、ARIA 契约表、`Modal` 焦点管理、对比度与暗色主题、a11y 测试运行方式及新组件检查清单，详见 **[`docs/ACCESSIBILITY.md`](docs/ACCESSIBILITY.md)**。

## 质量校验

以下命令均取自仓库现存配置；CI 校验链以 `.github/workflows/ci.yml` 为准（见 ci.yml）。

| 命令 | 作用 |
|---|---|
| `npm run test:run` | 单元测试单次运行（Vitest，含 role / aria / 键盘用例） |
| `npx tsc --noEmit -p packages/react/tsconfig.json` | TypeScript 类型检查（等价包内 `lint`: `tsc --noEmit`） |
| `npm run build` | 编译令牌 + 构建 `@alpha/react`（`dist/index.js`、`index.d.ts`、`style.css`） |
| `node scripts/verify-package.mjs` | 包可消费性验证：声明指向、核心产物、运行时导出、`index.d.ts` 相对路径、样式子路径 |
| `node scripts/verify-tokens.mjs` | 设计令牌一致性校验 |
| `npm run verify` | 组合校验：令牌一致性 + 组件一致性 + 包可消费性 |
| `node scripts/verify-tokens.mjs` | 令牌一致性单项校验 |
| `node scripts/verify-components.mjs` | 组件一致性单项校验 |
| `npm run build-storybook` | 构建静态文档站到 `packages/react/storybook-static/` |

`verify-package.mjs` 为纯 Node.js ESM、零第三方依赖、全程只读，校验声明 / 产物 / 运行时导出 / 类型断链 / 样式子路径，退出码 `0` 全通过 / `1` 有失败；`verify-tokens.mjs` 与 `verify-components.mjs` 为本次交付新增的只读审计脚本，命令以上表为准。发布前检查清单见 [`docs/PUBLISHING.md`](docs/PUBLISHING.md)。

## 贡献

新增组件、代码约定、Conventional Commits 提交规范、分支 / PR 流程与发布流程，详见 **[`CONTRIBUTING.md`](CONTRIBUTING.md)**。简要流程：`X.tsx` / `X.module.css` / `X.stories.tsx` 三件套 → `src/index.ts` 导出组件与类型 → stories 中文 title → 测试 → 跑类型检查 / 测试 / 审计脚本 → 规范提交，CI 校验链见 ci.yml。
