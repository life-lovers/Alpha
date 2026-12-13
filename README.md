# Alpha（奥法）— Design System

[![CI](https://github.com/life-lovers/Alpha/actions/workflows/ci.yml/badge.svg)](https://github.com/life-lovers/Alpha/actions/workflows/ci.yml)

> **Alpha**，中文名 **奥法** —— 设计系统（Design System）项目。
> 本项目派生自巴西银行 Banco do Brasil 的开源设计系统，已完成品牌与命名的全面重构，
> 现以 Alpha（奥法）独立运作，保留完整的 Token 流水线、React 组件库与 Storybook 架构。

**Alpha（奥法）** 设计系统完整流水线：

```
Figma Tokens      ─► design-tokens/ ──► Style Dictionary ──► tokens.css / tokens.ts
Figma 组件         ──────────────────► packages/react/   ──► React + Storybook
                                                          ──► GitHub CI ──► Vercel ──► 公开 URL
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
│       ├── src/__tests__/    23 个测试文件 / 88 用例
│       ├── src/test/         Vitest 初始化
│       └── .storybook/
│
├── .github/workflows/ci.yml   CI：测试 · 类型 · 构建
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

当前状态：**23 个测试文件，88 个用例全部通过**。

> 说明：受运行环境限制，Vitest 配置将转译缓存重定向到项目内并采用单 worker 串行，
> 以规避系统临时目录权限（EPERM）问题；CI 环境同样适用。

## Light / Dark 主题

语义 token 被编译成两个 CSS 文件，通过 `data-theme` 属性切换：

```html
<html data-theme="light">  <!-- 或 "dark" -->
```

组件始终消费**语义变量**（`var(--button-primary-default)`），绝不直接使用原始色值。

## CI

`.github/workflows/ci.yml` 在每次 push / PR 到 `main` 时依次执行：

1. `npm ci` 严格按 lockfile 安装
2. 编译设计令牌
3. 运行 88 个单元测试
4. TypeScript 类型检查（`--noEmit`）
5. 构建 `@alpha/react` 组件库并用 `verify-package.mjs` 校验包可消费性
6. 构建 Storybook 并校验产物

## 部署

Storybook 被构建为静态站点输出到 `packages/react/storybook-static/`。`vercel.json` 已配置好构建命令与产物目录：

- **构建命令**：`npm run build-storybook`
- **安装命令**：`npm ci`
- **产物目录**：`packages/react/storybook-static`

在 Vercel 导入本仓库即可自动部署（Framework 选「Other / 无」），字体资源设置了长期缓存头。
