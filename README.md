# Alpha（奥法）— Design System

> **Alpha**，中文名 **奥法** —— 设计系统（Design System）项目。
> 本项目派生自巴西银行 Banco do Brasil 的开源设计系统，已完成品牌与命名的全面重构，
> 现以 Alpha（奥法）独立运作，保留完整的 Token 流水线、React 组件库与 Storybook 架构。

**Alpha（奥法）** 设计系统完整流水线：

```
Figma Tokens      ─► design-tokens/ ──► Style Dictionary ──► tokens.css / tokens.ts
Figma 组件         ──────────────────► packages/react/   ──► React + Storybook
                                                          ──► GitHub ──► Vercel ──► 公开 URL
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
│   └── react/             @alpha/react — 组件 + Storybook
│       ├── src/components/
│       └── .storybook/
│
└── package.json           (npm workspaces)
```

## 快速开始

```bash
npm install              # 安装所有依赖（workspaces）
npm run tokens           # 编译生成 tokens 的 dist/
npm run storybook        # 启动 Storybook：http://localhost:6006
```

## Light / Dark 主题

语义 token 被编译成两个 CSS 文件，通过 `data-theme` 属性切换：

```html
<html data-theme="light">  <!-- 或 "dark" -->
```

组件始终消费**语义变量**（`var(--button-primary-default)`），绝不直接使用原始色值。

## 部署

Storybook 被构建为静态站点输出到 `packages/react/storybook-static/`，每次 push 到 `main` 分支时自动发布到 **Vercel**。
