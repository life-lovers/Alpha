# Alpha（奥法）— Design System

> **Alpha**，中文名 **奥法** —— 设计系统（Design System）项目。
> 本项目派生自巴西银行 Banco do Brasil 的开源设计系统，已完成品牌与命名的全面重构，
> 现以 Alpha（奥法）独立运作，保留完整的 Token 流水线、React 组件库与 Storybook 架构。

Pipeline completo do Design System **Alpha（奥法）** (Banco do Brasil):

```
Figma Tokens    ─► design-tokens/ ──► Style Dictionary ──► tokens.css / tokens.ts
Figma Componentes ──────────────────► packages/react/   ──► React + Storybook
                                                        ──► GitHub ──► Vercel ──► URL pública
```

## Estrutura

```
.
├── design-tokens/         @alpha/tokens — fonte W3C DTCG + Style Dictionary
│   ├── design-tokens.json
│   ├── style-dictionary.config.js
│   └── dist/              (gerado: css/, scss/, ts/, json/)
│
├── packages/
│   └── react/             @alpha/react — componentes + Storybook
│       ├── src/components/
│       └── .storybook/
│
└── package.json           (npm workspaces)
```

## Setup

```bash
npm install              # instala tudo (workspaces)
npm run tokens           # gera dist/ dos tokens
npm run storybook        # abre Storybook em http://localhost:6006
```

## Tema light / dark

Os tokens semânticos são compilados em dois arquivos CSS, ativados via atributo `data-theme`:

```html
<html data-theme="light">  <!-- ou "dark" -->
```

Componentes consomem sempre **variáveis semânticas** (`var(--button-primary-default)`), nunca cores primitivas.

## Deploy

Storybook é buildado estático para `packages/react/storybook-static/` e publicado na **Vercel** a cada push em `main`.
