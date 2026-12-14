# Alpha（奥法）— 后续开发路线图 + 明早统一确认清单

> 文档性质：只读核对仓库现状后形成的规划文档，基准时点为 **2026-12-13 夜间**。
> 所有数字、命令、路径均取自仓库现存配置与实际文件统计；本轮未执行发布、部署或构建动作。
> 除第 1 节的现状快照外，CI 一律表述为「CI 校验链（见 ci.yml）」；步骤数与编号以 `.github/workflows/ci.yml` 为准，不在本文档写死。

---

## 1. 现状基线（基准 2026-12-13 夜间；测试口径 2026-12-14 凌晨同步）

| 维度 | 实际状态（结论） | 真实依据 |
|---|---|---|
| 组件库 | **23 个组件 / 7 分类**，每个组件含 `X.tsx`、`X.module.css`、`X.stories.tsx` 三件套；全部 `forwardRef`、语义 token 驱动、全中文文档、支持明暗主题，由 `src/index.ts` 统一导出组件值与对应 `export type` | `README.md:38-52`、`packages/react/src/index.ts:1-68`、`scripts/verify-components.mjs:25` |
| 测试 | **28 个测试文件 / 213 个用例全部通过**；Vitest + Testing Library + jsdom，覆盖渲染、交互、可访问性（role / aria / 键盘） | `README.md:74`、`ci.yml` 的 `3/11 运行单元测试（28 文件 / 213 用例）`、实际文件统计 |
| CI | 云端 CI 徽章 **success**；现 `ci.yml` 含 11 个编号校验步骤，触发于 push / PR 到 `main`，`runs-on: ubuntu-latest`、Node `22`、`permissions: contents: read`、`concurrency` 取消同分支旧任务。**编号与步骤数见 ci.yml** | `README.md:3,89-100`、`.github/workflows/ci.yml:1-66` |
| 中文 MDX | **4 篇**：`01-Introduction`、`02-Tokens`、`03-Accessibility`、`04-Components` | `packages/react/src/docs/`、`CHANGELOG.md:16` |
| 零依赖审计脚本 | **3 个**，纯 Node.js ESM、仅内置模块、全程只读、不依赖 cwd、退出码 `0` 全通过 / `1` 有失败：`scripts/verify-package.mjs`（**12 项**：声明 / 产物 / 运行时导出 / 类型断链 / 样式子路径）、`scripts/verify-tokens.mjs`（**15 项**：6 组校验，源 / 产物 / 组件三层令牌一致）、`scripts/verify-components.mjs`（**7 项**：三件套 / 结构规范 / 导出 / stories / 测试 / 残留词 / 硬编码颜色） | `scripts/*.mjs`、`package.json:22-24`、`ci.yml` 的 `7/11`、`8/11`、`9/11` 步骤 |
| elevation 语义令牌 | **6 个**（`scrim`、`shadow-sm`、`shadow-md`、`shadow-lg`、`shadow-toast`、`shadow-tooltip`），light / dark 各一份，用于消除组件 CSS 中的硬编码色值 | `design-tokens/design-tokens.json:348-355,555-562`、`CHANGELOG.md:13` |
| 明暗主题 | 语义 token 编译为 3 份 CSS：`base.css`（`:root`）、`theme-light.css`（`:root, [data-theme="light"]`）、`theme-dark.css`（`[data-theme="dark"]`）；组件只消费语义变量 `var(--...)`，换肤只改 `data-theme`；Storybook 由 `withThemeByDataAttribute` 提供切换器 | `README.md:79-136`、`docs/PUBLISHING.md:150-162` |
| 双包 | `@alpha/tokens`（W3C DTCG 源 + Style Dictionary，`version: 0.0.0`）、`@alpha/react`（`type: module`，`version: 0.0.0`）；npm workspaces `["design-tokens", "packages/*"]`；根 `engines.node >= 20`，CI 固定 Node `22` | `design-tokens/package.json`、`packages/react/package.json`、`package.json` |
| GitHub 关联方式 | **SSH 部署密钥**：`origin = git@alpha-github:life-lovers/Alpha.git`，经 SSH 别名 `alpha-github` 走 22 端口；密钥为 `ssh-ed25519`，GitHub 侧需勾选写权限；本机 HTTPS 到 github.com 被代理阻断，故 SSH 为推送通道。远端跟踪日志已有多轮 push 记录 | `.git/config:11-15`、`.DEPLOY_KEY_SETUP.md`、`docs/PUBLISHING.md:203` |
| 包可消费性 | **工程链路已可消费，npm 侧尚不可消费**：CI 校验链（见 ci.yml）中 `2/11 令牌包入口可消费性检查` 可真实 import `@alpha/tokens`，`7/11 包可消费性验证（导出 / 声明 / 样式）` 校验 `@alpha/react` 的声明指向、`dist/index.js`（> 1KB）、`dist/style.css`、运行时导出与 `index.d.ts` 相对路径；本地 `npm run verify` 可组合校验。但 `dist/`、`storybook-static/` 为本地生成物不入库，消费方无法 `npm install @alpha/react` | `ci.yml:39-40,48-52`、`package.json:22-24`、`docs/PUBLISHING.md:33-55,100-102` |
| 版本与发布状态 | **仍为 `0.0.0`、`尚未发布 npm`**：根包、`@alpha/react`、`@alpha/tokens` 三处 `version` 均为 `0.0.0`；未登录 npm、未取得 `@alpha` scope 权限、未升版、未执行 `npm publish`、无历史发布记录。`CHANGELOG.md` 的 `[0.1.0]` 仅为「首个可用版本」的**候选内容快照**，非已发布版本 | `CHANGELOG.md:5,34`、`docs/PUBLISHING.md:20,59-67,89`、`package.json:4` |
| 部署配置 | `vercel.json` 配置齐备（`buildCommand: npm run build-storybook`、`installCommand: npm ci`、`outputDirectory: packages/react/storybook-static`、`framework: null`、字体长期缓存头），但**需在控制台导入仓库**才会自动部署；GitHub Pages 未启用 | `README.md:102-110`、`docs/PUBLISHING.md:182-203` |

> **基线结论**：内部工程链路（测试 · 类型 · 构建 · 审计 · 产物）已绿灯，可全自动推进 P1；所有对外动作（npm、文档站、发布 workflow）都卡在用户授权，**当前不能发布、不能对外安装、没有正式文档站 URL**。

---

## 2. 任务优先级矩阵

| 优先级 | 项 | 做什么 | 为什么 | 是否需确认 | 验收标准（可量化） |
|---|---|---|---|---|---|
| **P0** | npm 登录与 `@alpha` scope 发包 | 维护者完成 `npm login`，确认账号具备 `@alpha` scope 发布权限，按 `docs/PUBLISHING.md` 的发布前检查清单与示例命令执行 `npm publish --workspace @alpha/react --access public` | 唯一能让包对外安装的动作；scope 权限不足时 `--access public` 必失败 | **是（必须用户授权）** | 可查询到 `@alpha/react` 的已发布版本；`@alpha/tokens` 依赖可解析；`docs/PUBLISHING.md` 的「未发布」表述同步更新 |
| **P0** | 升版与首个发布版本决策 | 从 `0.0.0` 升到用户确认的版本（候选 `0.1.0`），同步 3 个 `package.json` 与 `CHANGELOG.md` 的候选快照 | 版本是发布的前置条件，且三处必须一致 | **是** | 三处 `version` 一致且高于 `0.0.0`；`npm run verify` 退出码 `0`；CI 校验链（见 ci.yml）success |
| **P0** | Vercel 导入仓库 | 在 Vercel 控制台导入 `life-lovers/Alpha`，Framework 选「Other / 无」，按 `vercel.json` 自动部署 | 配置文件已就绪但导入属控制台人工操作 | **是** | 公开 URL 可访问；Storybook 侧边栏可见 23 个组件；light / dark 切换可用；字体缓存头生效 |
| **P0** | GitHub Pages 启用 | 在仓库设置中启用 Pages，选定静态站点来源并承载 `storybook-static` | 需仓库设置权限，且决定正式文档站归属 | **是** | Pages URL 可访问；`packages/react/storybook-static/index.html` 存在 |
| **P1** | 覆盖率统计与阈值（**✅ 已完成**） | 接入 Vitest 覆盖率输出，设定下限并纳入 CI 校验链（见 ci.yml）；2026-12-14 补齐最低分支 | 初期仅有 28 文件 / 171 用例且无可量化覆盖数据，现已输出覆盖率报告并补齐 Button / Select / Breadcrumb / Checkbox / Radio / Input 分支 | 否，可全自动 | ✅ 已达成：lines/statements 96.76%、branches 91.47%、functions 94.23%，`Button.tsx` / `Select.tsx` / `Breadcrumb.tsx` / `Checkbox.tsx` / `Radio.tsx` / `Input.tsx` 均 100% 全覆盖；28 文件 / 213 用例全通过；CI 校验链（见 ci.yml）绿 |
| **P1** | SSR 兼容验证 | 补充服务端渲染冒烟用例，排查 `window` / `document` 顶层访问 | 消费方在服务端框架接入时的常见断链点 | 否，可全自动 | 新增用例通过；`5/11 TypeScript 类型检查` 与 CI 校验链（见 ci.yml）绿 |
| **P1** | 对比度改进 | 核查 light / dark 语义 token 的对比度并补齐不达标项 | 无障碍质量与暗色主题可用性 | 否，可全自动 | `scripts/verify-tokens.mjs` 15 项全通过（含 light / dark 集合严格相等）；组件 CSS 硬编码颜色零命中 |
| **P1** | Pages 部署自动化 | 在 P0 授权后补齐静态站点部署 workflow，push 到 `main` 自动产出文档站 | 把人工部署转为可回归的自动链路（依赖 P0 完成） | 否（但依赖 P0） | 每次 push 后 Pages 产物含 `index.html`；部署失败可见于 CI 校验链（见 ci.yml） |
| **P1** | 更多 a11y 自动化 | 扩充 role / aria / 键盘断言，把新增无障碍契约写成自动化用例 | 现有 a11y 体系靠用例守护，扩充组件时须同步 | 否，可全自动 | 用例数增加且全部通过；`scripts/verify-components.mjs` 7 项通过 |
| **P2** | 更多组件 | 按 `CONTRIBUTING.md` 流程补齐三件套、`src/index.ts` 导出、中文 stories、测试 | 扩容组件覆盖面 | 否（但需按第 3 节确认范围） | 同步 `scripts/verify-components.mjs` 的 `EXPECTED_COMPONENTS` 与测试文件数；CI 校验链（见 ci.yml）绿 |
| **P2** | changesets 版本管理 | 引入变更集流程，规范化升版与 `CHANGELOG.md` 生成 | 避免多包版本号与变更日志手工脱节 | 否 | 变更集可生成版本号与日志条目；3 处 `version` 一致 |
| **P2** | axe 自动化 | 将 axe 无障碍扫描接入测试与 CI 校验链（见 ci.yml） | 从「契约用例」升级为「规则级扫描」 | 否 | axe 违规数为 `0`；CI 校验链（见 ci.yml）绿 |
| **P2** | 组件级性能与包体优化 | 建立 `dist/index.js` / `dist/style.css` 体积基线，评估按需导出与包体回归阈值 | 长期控制消费方接入成本 | 否 | `scripts/verify-package.mjs` 12 项通过（`index.js` > 1KB、导出符号数与 `src/index.ts` 一致）；体积基线记录在案 |

> **矩阵结论**：P0 共 4 项，全部需用户授权、且是 P1 中部署自动化项的前置；P1 共 5 项可全自动推进；P2 共 4 项为中长期排期。

> **本轮进展（2026-12-14 凌晨 · 自动化小步增量）**：P1「覆盖率统计与阈值」在补齐分支测试后进一步落地——第 1 轮 `Button.tsx` 由 84.61% lines / 16.66% branches 提升至 **100% 全维度全覆盖**（新增 7 个用例覆盖图标、`variant` / `size` / `fullWidth` / `className` / `type`、`forwardRef` 与 `rest` 透传）；第 2 轮 `Select.tsx` 由 92.59% lines / 36.36% branches 提升至 **100% 全维度全覆盖**（新增 7 个用例覆盖 `error` / `helperText` 与 aria 关联、`variant` / `size` / `fullWidth` / `iconLeft` / `className`、`disabled`、自定义 `id` 与 `forwardRef`、`rest` 透传与空 `options`）；第 3 轮 `Breadcrumb.tsx` 由 72.05% lines / 46.15% branches 提升至 **100% 全维度全覆盖**（新增 7 个用例覆盖 `maxItems` 折叠与 `maxItems=1`、无 `href` 按钮渲染、链接 / 按钮 `onClick`、ReactNode separator、`className` / `forwardRef` / `rest` 透传）；第 4 轮 `Checkbox.tsx` 由 92.5% lines / 50% branches 提升至 **100% 全维度全覆盖**（新增 7 个用例覆盖 `helperText` 与 `aria-describedby` 关联、`error` 与 `aria-invalid`、`className`、自定义 `id` 与 `useId` 生成、`forwardRef` 与 `rest` 透传、无 `label` 时 `aria-label` 可访问名）；第 5 轮 `Radio.tsx` 由 92.5% lines / 50% branches 提升至 **100% 全维度全覆盖**（新增 7 个用例覆盖 `helperText` 与 `aria-describedby` 关联、`error` 与 `aria-invalid`、`className`、自定义 `id` 与 `useId` 生成、`forwardRef` 与 `rest` 透传、无 `helperText` 时 `aria-describedby` 兜底、无 `label` 时 `aria-label` 可访问名）；第 6 轮 `Input.tsx` 由 90.76% lines / 53.33% branches 提升至 **100% 全维度全覆盖**（新增 7 个用例覆盖 `iconLeft` / `iconRight` 装饰渲染与 aria 契约、`helperText` 与 `aria-describedby` 关联、`variant` / `size` / `fullWidth` / `className` / `disabled`、自定义 `id` 与 `useId` 生成、`forwardRef` 与 `rest` 透传、无 `label` 时 `aria-label` 可访问名）。全库 **28 文件 / 213 用例**，覆盖率 lines/statements **96.76%**、branches **91.47%**（分母 352）、functions **94.23%**。其余 P1 项状态不变，P0 仍待用户统一确认。

---

## 3. 明早 9:00 统一确认清单（最重要，共 9 项）

| # | 事项 | 需要用户回答什么 | 用户确认后可自动执行的下一步 | 不确认的影响 |
|---|---|---|---|---|
| 1 | npm 账号与 `@alpha` scope 是否可用 | 用哪个 npm 账号？该账号是否已具备 `@alpha` scope 的公开发布权限？是否允许本轮执行 `npm login` 与发包？ | 执行登录校验 → 跑 `docs/PUBLISHING.md` 的 8 项发布前检查 → 按第 2 项确认的版本执行发布 → 回写文档状态 | 无法执行任何发布，`@alpha/react` 在 npm 侧持续不可安装，P0 全部阻塞 |
| 2 | 首个发布版本号 | 确认 `0.1.0` 还是其它（如 `0.0.1` / `1.0.0-alpha.1`）？`CHANGELOG.md` 的 `[0.1.0]` 候选快照是否转正？ | 同步修改根包、`@alpha/react`、`@alpha/tokens` 的 `version` 与 `CHANGELOG.md`，跑 `npm run verify` 并推送触发 CI 校验链（见 ci.yml） | 三处版本保持 `0.0.0`，无法发布；`[0.1.0]` 永远只是候选快照 |
| 3 | `@alpha/tokens` 是否一并发布 | `@alpha/react` 依赖 `@alpha/tokens: "*"`，是否同时公开发布令牌包，或改走私有 registry / 调整依赖策略？ | 按结论发布令牌包或调整依赖声明，用 `2/11 令牌包入口可消费性检查` 与 `7/11 包可消费性验证（导出 / 声明 / 样式）` 复核 | 消费方安装时依赖解析断链，即使 `@alpha/react` 发布成功也无法正常使用 |
| 4 | Vercel 还是 GitHub Pages 作为正式文档站 | 二选一，或两者并行并指定谁是正式入口？公开 URL 是否要写入 `README.md`？ | 按结论导入 Vercel 仓库 / 启用 Pages，补齐部署配置与 workflow，产出公开 URL 并同步文档 | `vercel.json` 仅停留在「配置就绪」，无对外可访问的文档站 |
| 5 | 是否启用自动发布 workflow | 是否允许新增发布 workflow？触发方式（tag / push 到 `main` / 手工）？使用 npm token 还是 OIDC 凭据？ | 新增 workflow、配置所需密钥、以首个发布版本试跑并核验产物与版本号 | 每次发布都需人工执行，发布节奏无法自动化，易漏跑发布前检查清单 |
| 6 | SSH 部署密钥是否长期保留 | 是否继续用 `alpha-github` 别名 + 带写权限的 `ssh-ed25519` 部署密钥作为推送通道？是否要更换凭据？ | 维持现状或调整推送凭据，后续改动按 `CONTRIBUTING.md` 规范提交并触发 CI 校验链（见 ci.yml） | 若密钥被移除或写权限被撤销，推送链路可能中断（本机 HTTPS 到 github.com 被代理阻断），云端 CI 无法更新 |
| 7 | 是否需要补充组件 | 需要哪些新组件、优先级与期望时间？还是维持 23 个组件先做质量项？ | 按 `CONTRIBUTING.md` 补齐三件套、`src/index.ts` 导出、中文 stories、测试，同步 `EXPECTED_COMPONENTS` 与用例数并跑 3 个审计脚本 | 组件规模维持 23 个，路线图按 P1 质量项推进；若后续临时扩容，需重做组件一致性审计的常量同步 |
| 8 | 覆盖率与 a11y 阈值是否进 CI | 是否设覆盖率下限？是否让 axe 违规「失败即阻断」？阈值取多少？ | 把阈值与对应步骤加入 CI 校验链（见 ci.yml），使回归在进入主干前被拦 | 质量数据不进 CI，只能人工核查；新增能力可能绕过现有护栏 |
| 9 | 发布节奏与 `CHANGELOG.md` 归属 | 首个版本后按何种节奏升版？是否用 changesets？由谁维护 `CHANGELOG.md` 与发布记录？ | 落地版本管理流程（changesets 或手工升版清单），并同步 `docs/PUBLISHING.md` 与 `CONTRIBUTING.md` | 版本管理无规范，`CHANGELOG.md` 易与实际发布记录脱节 |

> **清单结论**：第 1、2、3 项决定「能不能发」；第 4、5、6 项决定「能不能自动对外交付」；第 7、8、9 项决定「后续投入方向」。9 项一次性确认后，P0 与 P1 可连续推进，无需再逐项打断。

---

## 4. 质量护栏

> 下列 `ci.yml` 步骤名照抄现文件，编号随文件变化，**CI 校验链以 ci.yml 为准（见 ci.yml）**；3 个审计脚本均为零依赖只读脚本，任一失败即退出码 `1` 并阻断 CI 校验链。

| 新增能力可能引入的回归 | 拦截者（真实步骤名 / 脚本） | 判定结论 |
|---|---|---|
| 令牌源 JSON 非法、light / dark 变量集合不对称、组件 `var(--...)` 引用缺失、组件 CSS 硬编码颜色、上游命名或葡语特征词残留 | `8/11 设计令牌一致性审计`（`node scripts/verify-tokens.mjs`，15 项）；前置 `1/11 编译设计令牌`（`npm run tokens`） | 15 项任一失败即阻断，明确列出缺失变量与命中位置 |
| 三件套缺失、`forwardRef` / `Props` / `className` / `...rest` 结构不规范、`src/index.ts` 导出与目录不一致、stories title 非 `组件/<组件名>`、缺对应测试、残留词与硬编码颜色 | `9/11 组件一致性审计`（`node scripts/verify-components.mjs`，7 项） | 7 项任一失败即阻断；例外白名单必须显式打印原因 |
| 令牌包入口指向不存在的文件 | `2/11 令牌包入口可消费性检查`（`node --input-type=module -e "await import('@alpha/tokens')"`） | 真实 import 失败即阻断 |
| 运行时导出缺失 / 多余、声明指向错误、`index.d.ts` 相对引用断链、`./style.css` 子路径缺失、`dist/index.js` 空产物 | `6/11 构建 @alpha/react 组件库（js + d.ts + css）`（`npm run build`）→ `7/11 包可消费性验证（导出 / 声明 / 样式）`（`node scripts/verify-package.mjs`，12 项） | 12 项任一失败即阻断；导出清单以 `src/index.ts` 为权威 |
| TypeScript 类型错误 | `5/11 TypeScript 类型检查`（`npx tsc --noEmit -p packages/react/tsconfig.json`） | 非零退出即阻断 |
| 渲染 / 交互 / 可访问性行为回归 | `3/11 运行单元测试（28 文件 / 213 用例）`（`npm run test:run`） | 用例失败即阻断；新增用例须同步步骤名中的统计口径 |
| 文档站产物缺失、MDX 无法构建 | `11/11 构建 Storybook 文档站（23 组件）`（`npm run build-storybook`）→ `校验产物存在`（`test -f packages/react/storybook-static/index.html && echo "Storybook 产物 OK"`） | 产物文件不存在即阻断 |
| 依赖与运行时不一致 | `检出代码`（`actions/checkout@v4`）、`安装 Node.js 22（与 lockfile 一致）`（`actions/setup-node@v4`，Node `22`，`cache: npm`）、`严格按 lockfile 安装依赖`（`npm ci`） | lockfile 不匹配 / Node 版本不符即阻断 |
| 本地一次性复核（推送前） | 根 `npm run verify` = `npm run verify:tokens` + `npm run verify:components` + `node scripts/verify-package.mjs`（`package.json:22-24`） | 三脚本全通过退出码 `0`；CI 校验链以 ci.yml 为准（见 ci.yml） |

> **护栏结论**：新增能力只要触及令牌、组件结构、导出、类型、行为或文档站产物，都会被 CI 校验链（见 ci.yml）+ 3 个零依赖只读审计脚本自动拦住，无需人工逐项盯守。

---

## 5. 下一步

明早 9:00 按第 3 节 9 项逐条确认；拿到 P0 授权后按第 2 节顺序执行 P0 → P1，P2 单独排期。每次改动以 `npm run verify` 退出码 `0` 与 CI 校验链（见 ci.yml）success 为完成判定，正式发布以 `docs/PUBLISHING.md` 的发布前检查清单为唯一放行口径。
