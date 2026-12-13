# Alpha — Design Tokens

**Alpha** 设计系统（Banco do Brasil）的设计令牌，直接从 Figma 导出为结构化格式。
是 **React** 与 **Angular** 的唯一数据源（single source of truth）。

## 📁 文件

| 文件 | 格式 | 何时使用 |
|---|---|---|
| `design-tokens.json` | **W3C DTCG**（含 `{token.path}` 引用） | **Style Dictionary** 的输入（推荐） |
| `tokens-flat.json`   | 扁平 JSON（值已解析） | 直接通过 `import tokens from './tokens-flat.json'` 消费 |

> 🎯 **建议：** 用 `design-tokens.json` 配合 Style Dictionary。这样**两个团队**（React/Angular）都能从同一份源文件生成各自需要的原生格式（CSS vars、SCSS、TS、Tailwind config）。

---

## 🗂 Token 结构

```
color            → 原始色板（neutral, blue, red, purple, amber, cyan, green, brand-blue, brand-yellow）
                   [50–950 色阶] — 切勿在组件中直接使用
semantic.light   → light 语义 token（text, icon, border, background, container, button, link, menu）
semantic.dark   → dark 语义 token（与 light 相同的 API）
typography       → font-family, font-weight, font-size, line-height, letter-spacing, typescale（复合值）
spacing          → none/2xs..7xl 色阶（基准 8px）
border-radius    → none/xs..2xl/pill
border-width     → none/thin/medium/thick
size             → 固定尺寸（图标、头像）
```

### ⚠️ 黄金法则
**组件始终消费语义 token，绝不使用原始色值。**

```tsx
// ❌ 错误
<Button style={{ background: tokens.color.brandBlue[600] }} />

// ✅ 正确
<Button style={{ background: tokens.semantic.light.button.primary.default }} />
```

---

## ⚛️ React — 如何消费

### 方案 A：Style Dictionary（推荐）

```bash
npm i -D style-dictionary
```

`style-dictionary.config.js`：
```js
export default {
  source: ['design-tokens.json'],
  platforms: {
    css: {
      transformGroup: 'css',
      buildPath: 'src/styles/',
      files: [{ destination: 'tokens.css', format: 'css/variables' }]
    },
    ts: {
      transformGroup: 'js',
      buildPath: 'src/tokens/',
      files: [
        { destination: 'tokens.ts', format: 'javascript/es6' },
        { destination: 'tokens.d.ts', format: 'typescript/es6-declarations' }
      ]
    }
  }
};
```

使用：
```tsx
import { SemanticLightTextDefault, SpacingSm } from '@/tokens/tokens';

export const Card = () => (
  <div style={{ color: SemanticLightTextDefault, padding: SpacingSm }}>…</div>
);
```

或通过 CSS vars（动态主题）：
```tsx
// styles/tokens.css 已在 _app.tsx/main.tsx 中导入
<div style={{ color: 'var(--semantic-light-text-default)' }} />
```

### 方案 B：直接消费（无需构建步骤）

```tsx
import tokens from '@/design-tokens/tokens-flat.json';

export const Card = () => (
  <div style={{
    color: tokens.semantic.light.text.default,
    padding: tokens.spacing.sm,
    borderRadius: tokens.borderRadius.lg,
  }} />
);
```

### 与 Tailwind 集成

```js
// tailwind.config.js
import tokens from './design-tokens/tokens-flat.json' assert { type: 'json' };

export default {
  theme: {
    colors:       tokens.color,
    spacing:      tokens.spacing,
    borderRadius: tokens.borderRadius,
    fontSize:     tokens.typography.fontSize,
    fontFamily:   { textos: tokens.typography.fontFamily.textos.split(','),
                    titulos: tokens.typography.fontFamily.titulos.split(',') }
  }
};
```

### 与 styled-components / emotion 集成

```ts
// src/theme.ts
import tokens from '@/design-tokens/tokens-flat.json';

export const lightTheme = {
  ...tokens.semantic.light,
  spacing: tokens.spacing,
  radius:  tokens.borderRadius,
  type:    tokens.typography
};
export type Theme = typeof lightTheme;

// App.tsx
<ThemeProvider theme={lightTheme}>…</ThemeProvider>
```

---

## 🅰️ Angular — 如何消费

### 方案 A：Style Dictionary（推荐）

`style-dictionary.config.js`：
```js
export default {
  source: ['design-tokens.json'],
  platforms: {
    scss: {
      transformGroup: 'scss',
      buildPath: 'src/styles/',
      files: [
        { destination: '_tokens.scss',    format: 'scss/variables' },
        { destination: '_tokens-map.scss',format: 'scss/map-deep' }
      ]
    },
    css: {
      transformGroup: 'css',
      buildPath: 'src/styles/',
      files: [{ destination: 'tokens.css', format: 'css/variables' }]
    }
  }
};
```

在 `styles.scss` 中：
```scss
@import 'styles/tokens';   // SCSS 变量（$color-neutral-50, …）
@import 'styles/tokens.css'; // 用于动态主题的 CSS vars
```

使用：
```scss
// meu-componente.component.scss
.card {
  color:         $semantic-light-text-default;
  padding:       $spacing-sm;
  border-radius: $border-radius-lg;
  background:    var(--semantic-light-background-default);
}
```

### 方案 B：TypeScript service

```ts
// tokens.service.ts
import tokens from '../../design-tokens/tokens-flat.json';

@Injectable({ providedIn: 'root' })
export class TokensService {
  readonly color  = tokens.color;
  readonly theme  = tokens.semantic.light;
  readonly space  = tokens.spacing;
  readonly radius = tokens.borderRadius;
  readonly type   = tokens.typography;
}

// componente.ts
constructor(public t: TokensService) {}
// template: [style.padding]="t.space.sm"
```

---

## 🌓 主题（Light / Dark）

导出指向当前主题的 CSS vars：

```css
:root,
[data-theme="light"] {
  --text-default: #09090b;
  --background-default: #ffffff;
  /* ... 来自 semantic.light */
}

[data-theme="dark"] {
  --text-default: #fafafa;
  --background-default: #09090b;
  /* ... 来自 semantic.dark */
}
```

在组件中：
```css
.card { color: var(--text-default); background: var(--background-default); }
```

切换主题（任意框架）：
```ts
document.documentElement.setAttribute('data-theme', 'dark');
```

---

## 🔤 排版 — Banco do Brasil 字体

本设计系统使用**两套专有字体族**：

| 字体族 | 用途 | 建议 fallback |
|---|---|---|
| `BancoDoBrasil Titulos` | 展示、标题 | `Georgia, serif` |
| `BancoDoBrasil Textos`  | 标签、段落、说明文字 | `system-ui, -apple-system, sans-serif` |

请务必在项目中托管字体文件（`.woff2`）并声明：
```css
@font-face {
  font-family: 'BancoDoBrasil Textos';
  src: url('/fonts/bb-textos.woff2') format('woff2');
  font-weight: 400; font-style: normal; font-display: swap;
}
/* 对 500、700 以及 BancoDoBrasil Titulos 重复上述声明 */
```

---

## 🔁 更新 Token

每当 Figma 更新时：
1. 重新运行提取（本项目中使用 `/design-system` 命令）
2. 替换 `design-tokens.json` 与 `tokens-flat.json`
3. 运行 `npx style-dictionary build`（如果使用 Style Dictionary）
4. 提交 + PR — CI 流水线会自动重新编译主题

---

## 📊 导出 Token 汇总

| 类别 | 数量 |
|---|---|
| 原始色板 | 10（neutral, brand-blue, brand-yellow, blue, cyan, green, amber, red, purple, raw） |
| 每色板色阶 | 11（50–950） |
| 语义 token（light + dark） | ~180 |
| 语义状态（container/button/menu） | default/hover/pressed/disabled/selected/soft/tint |
| typescale 色阶 | 16 个复合值（display, title, label, paragraph, caption） |
| spacing 色阶 | 13 个值 |
| border-radius 色阶 | 8 个值 |

---

## 📎 来源

- Figma：[Alpha - Guia de Estilos](https://www.figma.com/design/aFwjZ4z4swHMj7lhhttaVW/Alpha---Guia-de-Estilos)
- 格式：[W3C Design Tokens Community Group](https://design-tokens.github.io/community-group/format/)
- 推荐工具：[Style Dictionary](https://amzn.github.io/style-dictionary)
