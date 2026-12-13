# Alpha（奥法）— 无障碍（Accessibility）契约

> 面向组件贡献者与接入方。本文的键盘行为、`role` 与 ARIA 属性**全部取自 `packages/react/src/components/` 现存源码**，尚未覆盖的能力明确标注为「边界」，不作已实现宣称。
> 结论先行：优先使用原生语义元素与原生键盘能力，用语义 token 保证双主题对比度，装饰性内容一律 `aria-hidden`，焦点环统一 `:focus-visible`，循环动画在 `prefers-reduced-motion: reduce` 下停止；`Modal` 已实现 WAI-ARIA dialog 焦点管理（初始聚焦、Tab 陷阱循环、关闭后焦点归还、滚动锁定与恢复），详见第 4.2 节。

## 1. 设计原则

| # | 原则 | 落地方式 |
|---|---|---|
| 1 | 语义优先 | 能用 `<button>` / `<input>` / `<select>` / `<nav>` / `<table>` 就不自己造控件；`role` 只在原生语义不足时补充 |
| 2 | 名称、角色、状态三要素 | 每个交互元素有可访问名称（中文 `aria-label` 或 `<label htmlFor>`），有正确 `role`，状态用 `aria-selected` / `aria-expanded` / `aria-invalid` / `aria-current` / `aria-valuenow` 表达 |
| 3 | 键盘可达 | 所有交互元素进 Tab 序列；`Enter` / 空格 / 方向键 / `Escape` 行为可预期；自定义控件自行补齐键盘逻辑 |
| 4 | 焦点可见 | 统一 `:focus-visible` 焦点环；隐藏原生 input 时把焦点样式画在相邻视觉元素上（`:focus-visible + .box` / `+ .track`） |
| 5 | 装饰内容隔离 | 图标、分隔线、省略号、骨架屏等纯视觉内容用 `aria-hidden="true"`；不为装饰元素生成可访问名称 |
| 6 | 不只靠颜色与动效传达信息 | 状态另有文本标签 / `aria-label` / `role` 播报（如 `getBadgeVariantLabel`、`Spinner` 的 `label`、`Toast` 的 `role`） |
| 7 | 语义 token 驱动 | 颜色、间距、边框取 `var(--...)` 语义变量，Light / Dark 由 `data-theme` 切换，组件不写原始色值 |
| 8 | 尊重动效偏好 | `@media (prefers-reduced-motion: reduce)` 下停止循环动画；过渡以短时长为主 |
| 9 | 测试固化 | role / aria / 键盘断言写入 Vitest 用例（见第 7 节），契约变更须同步本文 |

## 2. 键盘交互矩阵

### 2.1 原生语义继承（无需自定义按键逻辑）

| 组件 | 焦点载体 | 按键与行为 | 焦点样式 |
|---|---|---|---|
| `Button` | 原生 `<button type="button">`（默认） | `Tab` 聚焦；`Enter` / 空格 触发 click；`disabled` 由原生处理 | `.button:focus-visible` |
| `Input`、`Select` | 原生 `<input>` / `<select>` | 原生输入、选择、展开与方向键行为 | `.input:focus-visible` / `.select:focus-visible` |
| `Checkbox`、`Radio`、`Switch` | 视觉隐藏但可聚焦的原生 `<input>`；`Switch` 为 `role="switch"` 的 checkbox | 空格勾选 / 切换；`Radio` 方向键在同组选择 | `.input:focus-visible + .box` / `+ .track` |
| `Slider` | 原生 `<input type="range">` | 方向键、`Home` / `End`、`PageUp` / `PageDown` 由原生提供；`aria-valuetext` 补充单位读法 | `.input:focus-visible::-webkit-slider-thumb` / `::-moz-range-thumb` |
| `Pagination`、`Breadcrumb`、`Alert`、`Toast` | 复用 `Button`、`<a>`、`<button>` 原生元素 | 原生 `Enter` / 空格激活；禁用与边界态用 `disabled` / 不渲染交互元素 | `:focus-visible`（如 `.link:focus-visible`、`.dismiss:focus-visible`） |

### 2.2 组件自定义键盘逻辑（源码确认）

| 组件 | 焦点载体 | 按键 | 真实行为 | 源码依据 |
|---|---|---|---|---|
| `Card`（`interactive`） | `div`，`tabIndex=0`、`role="button"` | `Enter` / 空格 | 先调用用户 `onKeyDown`，若未 `defaultPrevented` 且 `interactive`，则 `preventDefault()` 并触发 `onClick` | `Card.tsx:43-59` |
| `Tabs` | `role="tab"` 的 `<button>`，roving tabindex（当前项 `0`，其余 `-1`） | `ArrowLeft` / `ArrowRight` | 在可用标签间**循环**切换，跳过 `disabled`，选中新标签并把焦点移到该标签；面板 `role="tabpanel"` 带 `tabIndex=0` | `Tabs.tsx:60-79,106,126` |
| `Popover` 触发器 | `span`，`role="button"`、`tabIndex=0` | `Enter` / 空格 | 仅当事件目标是包裹层自身时 `preventDefault()` 并开合；内部按钮的按键由 click 冒泡处理，避免重复触发 | `Popover.tsx:84-94` |
| `Popover`（打开态） | `document` 级监听 | `Escape` | 关闭浮层；另有 `pointerdown` 点击外部关闭 | `Popover.tsx:50-80` |
| `Modal` | `role="dialog"` 面板（`tabIndex=-1`）+ 关闭按钮 | `Escape` | 面板 `onKeyDown` 先调用用户 `onKeyDown`，未 `defaultPrevented` 时 `preventDefault()` + `stopPropagation()` + `onClose()`；`document` 上另有 keydown 监听兜底，`stopPropagation` 防止重复触发 | `Modal.tsx:126-135,191-199` |
| `Modal`（打开态） | `document` 级 keydown 监听 + 面板内可聚焦元素 | `Tab` / `Shift+Tab` | 接管默认行为（`preventDefault()`），按 DOM 顺序在面板内**循环**移动焦点，`Shift+Tab` 反向；无可聚焦元素时聚焦面板本身；`defaultPrevented` 的事件不接管 | `Modal.tsx:27-67,137-163` |
| `Modal`（焦点生命周期） | 面板 / `document.activeElement` | — | 打开时记录打开前焦点，再优先聚焦首个可聚焦元素（否则聚焦面板，`tabIndex=-1`）；关闭或卸载时恢复打开前焦点，并恢复 `body` 滚动 | `Modal.tsx:105-122,166-182` |
| `Tooltip` | `span`，默认 `tabIndex=0`（可用 `tabIndex` 覆盖，`-1` 可移除） | 无自定义按键 | `:focus-visible` / `:focus-within` 显示气泡；`disabled` 时不设 `tabIndex`、不设 `aria-describedby`、不渲染气泡 | `Tooltip.tsx:46-61`、`Tooltip.module.css:20,50` |
| `Modal` 遮罩 | 无（点击交互） | — | 仅当 `event.target === event.currentTarget`（直接点遮罩）时 `onClose()` | `Modal.tsx:185-189` |

### 2.3 非交互组件（不进入 Tab 序列）

| 组件 | 键盘关系 |
|---|---|
| `Progress`、`Spinner`、`Avatar`、`Divider`、`Badge`、`Table` | 无焦点交互；通过 `role` / `aria-*` 向辅助技术提供只读信息 |
| `Skeleton` | 整体 `aria-hidden="true"`，纯视觉占位；外层容器可加 `aria-busy="true"` 表明加载态 |

## 3. ARIA 契约表

| 组件 | 元素 / role | 关键 ARIA 属性 | 说明 |
|---|---|---|---|
| `Button` | `<button>` | 纯图标时由调用方传 `aria-label` | 左右图标 `<span aria-hidden="true">` |
| `Input` | `<input>` | `aria-invalid={error \|\| undefined}`；`aria-describedby` 指向 `helperId`（有 `helperText` 时），否则透传外部值 | `<label htmlFor>` 由 `useId` 生成稳定 id |
| `Select` | `<select>` | 同上 | `placeholder` 为 `disabled` 的空 `<option>` |
| `Checkbox` | `<input type="checkbox">` | `aria-invalid`、`aria-describedby` 同 `Input` | 视觉方框 `<span aria-hidden="true">` |
| `Radio` | `<input type="radio">` | `aria-invalid`、`aria-describedby` 同 `Input` | 视觉圆框 `aria-hidden` |
| `Switch` | `<input type="checkbox" role="switch">` | `aria-describedby` 同 `Input` | 轨道 `<span aria-hidden="true">`；原生 checkbox 语义 + switch 角色 |
| `Slider` | `<input type="range">` | `aria-valuetext`（数值 + `unit`，如 `50%`）；原生自带 `aria-valuenow` | `<label htmlFor>`；`showValue` 文本 `aria-hidden` |
| `Progress` | `role="progressbar"` | `aria-valuenow`（夹紧值）、`aria-valuemin={0}`、`aria-valuemax={safeMax}`、`aria-labelledby`（传入 `label` 时） | 百分比文本 `aria-hidden` |
| `Modal` | `role="dialog"`（面板 `tabIndex=-1`） | `aria-modal="true"`；有 `title` 时 `aria-labelledby` 指向标题 id，否则 `aria-label="对话框"` | 关闭按钮 `aria-label="关闭对话框"`，叉形 svg `aria-hidden`；焦点陷阱与焦点归还见第 4.2 节 |
| `Tabs` | `role="tablist"` / `role="tab"` / `role="tabpanel"` | `aria-label="标签页"`、`aria-orientation="horizontal"`；tab 有 `aria-selected`、`aria-controls`、roving `tabIndex`；panel 有 `aria-labelledby`、`hidden` | 用 `useId` 保证 id 关联 |
| `Popover` | 触发器 `role="button"`；面板 `role="dialog"` | `aria-haspopup="dialog"`、`aria-expanded`、`aria-controls`（打开时） | `useId` 生成 `panelId`；不使用 portal |
| `Tooltip` | 气泡 `role="tooltip"` | 根元素 `aria-describedby` 指向气泡 id | 默认 `tabIndex=0` 让纯文本触发也能键盘聚焦 |
| `Alert` | `role="alert"` | 关闭按钮 `aria-label="关闭提示"` | 图标与关闭图标 `aria-hidden` |
| `Toast` | `role="alert"`（`warning` / `critical`）或 `role="status"`（`info` / `success`） | `aria-live="assertive"` / `"polite"` | 关闭按钮 `aria-label="关闭通知"`；图标 `aria-hidden` |
| `Spinner` | `role="status"` | `aria-label`（默认「加载中」），另有仅读屏可见文本 | 旋转圆环 `aria-hidden` |
| `Skeleton` | 无 role | `aria-hidden="true"` | 外层可加 `aria-busy` |
| `Avatar` | `role="img"` | `aria-label`（含状态点可读标签） | `<img alt="">`、首字母 / 状态点 `aria-hidden` |
| `Divider` | `role="separator"` | `aria-orientation`（`horizontal` / `vertical`）；`aria-label` 取可见文字（用户显式传入优先） | 垂直方向不渲染标签 |
| `Breadcrumb` | `<nav aria-label="面包屑">` + `<ol>` | 末项 `aria-current="page"` 且不可点击；分隔符 / 省略号 `aria-hidden`；折叠项有仅读屏可见的「省略了 N 项」 | 非末项有 `href` 用 `<a>`，否则 `<button>` |
| `Pagination` | `<nav role="navigation" aria-label="分页">` | 按钮 `aria-label`（「上一页」/「下一页」/「第 N 页」）；当前页 `aria-current="page"`；省略号 `aria-hidden` | 文案可由 `locale` 定制；按钮复用 `Button` |
| `Table` | `<table>` / `<thead>` / `<tbody>` | 表头 `<th scope="col">`；空态 `<td colSpan>` | 列 `align` / `width` 为视觉配置 |
| `Badge` | `<span>` | 装饰性 marker `aria-hidden="true"` | `getBadgeVariantLabel` 提供变体中文可读标签供 tooltip / aria 使用 |
| `Card` | `div`（`interactive` 时 `role="button"`） | 无额外 ARIA；`interactive` 时 `tabIndex=0` | 用户显式 `role` 优先 |

## 4. 焦点管理与 Modal

### 4.1 焦点可见性约定

| 项 | 现状 |
|---|---|
| 统一机制 | 交互元素使用 `:focus-visible` 绘制焦点环；`outline: none` 必配替代焦点样式 |
| 隐藏原生 input | `Checkbox` / `Radio` / `Switch` / `Slider` 用相邻选择器把焦点环映射到视觉元素 |
| Roving tabindex | 仅 `Tabs` 使用（当前 tab `tabIndex=0`，其余 `-1`），配合方向键移动焦点 |
| 自定义可聚焦容器 | `Card`（interactive）、`Popover` 触发器、`Tooltip` 根元素通过 `tabIndex` 进入 Tab 序列 |
| 焦点环颜色 | 取语义 token，随 `data-theme` 切换，Light / Dark 均需可见 |

### 4.2 `Modal` 焦点管理（WAI-ARIA dialog 已闭环）

| 能力 | 是否实现 | 说明 |
|---|---|---|
| `role="dialog"` + `aria-modal="true"` + 中文可访问名称 | ✅ | 有 `title` 时 `aria-labelledby` 指向 `useId` 生成的标题 id，否则 `aria-label="对话框"`；面板 `tabIndex={-1}` — `Modal.tsx:83-84,215-227` |
| 打开时初始聚焦 | ✅ | 先记录 `document.activeElement`，再移入焦点：优先面板内首个可聚焦元素，否则聚焦面板本身（`tabIndex=-1`）— `Modal.tsx:110-122` |
| `Tab` / `Shift+Tab` 焦点陷阱循环 | ✅ | `document` 级 keydown 监听接管 `Tab`（`preventDefault()`），按 DOM 顺序在面板内可聚焦元素间循环；无可聚焦元素时保持焦点在面板；隐藏 / 禁用 / 负 tabindex 元素被排除 — `Modal.tsx:27-67,137-163` |
| 关闭 / 卸载后焦点归还 | ✅ | `useEffect` 清理时把焦点还给打开前的元素（须仍在文档中、非 `body` 且可聚焦）— `Modal.tsx:166-181` |
| `Escape` 关闭（面板与 `document` 双监听、防重复触发） | ✅ | 面板 `stopPropagation` 与 `document` 兜底共存，同一按键不重复 `onClose()`；调用方 `onKeyDown` 的 `preventDefault` 被尊重 — `Modal.tsx:126-135,191-199` |
| 关闭按钮与点击遮罩关闭 | ✅ | 关闭按钮 `aria-label="关闭对话框"`；仅 `event.target === event.currentTarget`（直接点遮罩）时 `onClose()` — `Modal.tsx:185-189,228-233` |
| 打开时锁定页面滚动，关闭 / 卸载时恢复 | ✅ | `document.body.style.overflow = 'hidden'`，`useEffect` 清理时还原原值 — `Modal.tsx:113-115,166-168` |

> **接入方结论**：`Modal` 已具备完整的 WAI-ARIA dialog 焦点管理，消费方无需自行实现焦点陷阱、初始聚焦或关闭后焦点归还；调用方仍应提供可访问的 `title`（或接受默认 `aria-label="对话框"`）并通过 `open` / `onClose` 正确受控。契约变更须同步本文与 `src/__tests__/a11y/` 下的键盘 / ARIA / 受控用例。

## 5. 对比度与暗色主题

| 项 | 事实 / 要求 |
|---|---|
| 令牌 CSS | `@alpha/tokens` 导出三个子路径：`css/base.css`（原始色板 / spacing / 圆角 / 排版，挂 `:root`）、`css/theme-light.css`（`:root, [data-theme="light"]`）、`css/theme-dark.css`（`[data-theme="dark"]`）；语义前缀 `semantic-light-` / `semantic-dark-` 在编译时被剥离 |
| 切换方式 | `<html data-theme="light">` 或 `<html data-theme="dark">`；也可用 `document.documentElement.setAttribute('data-theme', 'dark')`；默认即 light |
| 组件侧 | 只消费语义变量 `var(--button-primary-default)`，不含硬编码色值，故换肤无需改组件代码 |
| Storybook 验收 | `.storybook/preview.ts` 用 `@storybook/addon-themes` 的 `withThemeByDataAttribute` 提供 `light` / `dark` 切换器（`attributeName: 'data-theme'`、`defaultTheme: 'light'`），并同时引入三个令牌 CSS |
| 对比度验收目标 | 以 WCAG 2.1 AA 为目标：正文文本 ≥ 4.5:1、大字文本与 UI 组件边界 / 图形 ≥ 3:1；**由语义 token 的取值保证**，新增或调整语义变量必须在 light / dark 双主题下同时验证 |
| 状态不只靠颜色 | `Badge` 提供 `getBadgeVariantLabel`；`Toast` 用 `role` + `aria-live` 播报；`Progress` 用 `aria-valuenow`；`Spinner` 用 `aria-label`；`Avatar` 状态点写入 `aria-label` |
| 结论 | 组件样式（引用方）与令牌 CSS（定义方）**两者都要引入**，否则 `var(--...)` 无值，对比度与主题均失效 |

## 6. reduced-motion 与动效

| 项 | 事实 |
|---|---|
| 循环动画收敛 | `Spinner`（`spin 700ms linear infinite`）与 `Skeleton`（`pulse 1.5s ease-in-out infinite`）在 `@media (prefers-reduced-motion: reduce)` 下 `animation: none`，仅保留静态圆环 / 占位 |
| 过渡时长 | 交互态过渡以 `120ms ease` 为主（`background-color` / `color` / `box-shadow` / `transform` / `opacity`）；`Progress` 填充宽度为 `200ms ease` |
| `Tooltip` 延迟 | `delay`（默认 `200`）不引入 JS 定时器，而是作为 `--tooltip-delay` CSS 变量交给 `transition-delay`；隐藏时立即生效，避免定时器清理与竞态 |
| 贡献要求 | 新增循环动画必须提供 `prefers-reduced-motion: reduce` 分支；不得用无限动画承载唯一信息表达 |

## 7. 如何跑 a11y 测试

| 项 | 命令 / 位置 |
|---|---|
| 用例目录 | **`packages/react/src/__tests__/a11y/`**（无障碍专项用例；其余组件用例按 `form/` / `display/` 分类） |
| 全量执行 | `npm run test:run`（根脚本 → `vitest run`；CI 亦使用，见 ci.yml） |
| 仅跑该目录 | 在 `packages/react` 目录内执行 `npm run test:run -- src/__tests__/a11y`（Vitest 路径过滤） |
| watch 模式 | `npm run test` |
| 测试基础设施 | `vitest.config.ts`：`jsdom` + `globals: true` + `setupFiles: ['./src/test/setup.ts']`（注册 `@testing-library/jest-dom/vitest` 匹配器、`afterEach` 清理 DOM）；单 worker 串行、缓存重定向到项目内 |
| 断言内容 | role / `aria-*` / 可访问名称 / 键盘事件 / 焦点陷阱与焦点归还 / 受控行为；用 Testing Library 的 `getByRole`、`toHaveAttribute`、`toBeInTheDocument` 等 |
| 手动补充验收 | `npm run storybook` 后用键盘遍历组件，配合主题切换器检查 light / dark 下的焦点环与对比度；按第 8 节清单逐项确认 |

> 结论：a11y 用例随 Vitest 统一收集，`npm run test:run` 即可覆盖；契约变更（新增 role / 属性 / 键盘行为）必须同时更新本文与对应测试。

## 8. 贡献新组件时的无障碍检查清单

| # | 检查项 | 结论要求 |
|---|---|---|
| 1 | 语义元素 | 优先原生元素；确需 `div` / `span` 时补正确 `role` 与 `tabIndex` |
| 2 | 可访问名称 | 有 `<label htmlFor>` 或中文 `aria-label` / `aria-labelledby`；`useId` 保证 id 稳定关联 |
| 3 | 状态属性 | `aria-invalid` / `aria-describedby` / `aria-selected` / `aria-expanded` / `aria-controls` / `aria-current` / `aria-valuenow` / `aria-valuetext` 按契约设置 |
| 4 | 键盘 | `Tab` 可达；`Enter` / 空格 / 方向键 / `Escape` 符合第 2 节矩阵；用户 `onKeyDown` 优先且尊重 `defaultPrevented` |
| 5 | 焦点可见 | 提供 `:focus-visible` 替代样式，不裸用 `outline: none`；隐藏原生 input 时焦点环映射到视觉元素 |
| 6 | 浮层 / 对话框 | 提供 `Escape` 关闭与外部点击收敛；焦点陷阱须覆盖初始聚焦、`Tab` 循环、关闭后焦点归还与滚动锁定恢复（参照 `Modal` 实现，见第 4.2 节） |
| 7 | 装饰内容 | 图标、分隔符、省略号、骨架、视觉方框 / 轨道一律 `aria-hidden="true"`；`<img>` 装饰用 `alt=""` |
| 8 | 播报策略 | 紧急信息用 `role="alert"` / `aria-live="assertive"`，一般状态用 `role="status"` / `"polite"`；不只靠颜色与动效表达 |
| 9 | 动效 | 循环动画在 `@media (prefers-reduced-motion: reduce)` 下停止；过渡短时长 |
| 10 | 主题与对比度 | 只消费语义变量；light / dark 双主题验证焦点环与对比度（WCAG 2.1 AA 目标） |
| 11 | 测试 | 在 `packages/react/src/__tests__/a11y/` 及对应分类下新增 role / aria / 键盘断言，`npm run test:run` 通过 |
| 12 | 文档 | 更新本文契约表与矩阵、stories 中文说明，并按 [`CONTRIBUTING.md`](../CONTRIBUTING.md) 跑类型检查 / 测试 / 审计脚本后提交 |

---

**口诀：原生语义打底、名称角色状态齐；焦点可见键盘通、装饰隔离读屏净；双主题靠令牌、动效让位偏好；契约入测试、文档同更新。**
