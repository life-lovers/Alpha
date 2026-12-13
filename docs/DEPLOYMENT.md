# Alpha（奥法）— 部署指南（GitHub Pages / Vercel）

> 面向维护者。本文所有字段、命令、路径均取自仓库现存配置，**不宣称已完成任何部署**。
> 两条链路部署的都是同一个 Storybook 静态站产物，互为备选、互不影响：
> `.github/workflows/deploy-pages.yml`（GitHub Pages，全自动）与 `vercel.json` + `.vercelignore`（Vercel，需人工导入仓库）。

## 0. 产物速查

| 项目 | 实际值 | 来源 |
|---|---|---|
| 构建命令 | `npm run build-storybook` | `vercel.json` 的 `buildCommand`；`deploy-pages.yml` 的构建步骤 |
| 构建命令展开 | `npm run tokens && npm run build-storybook --workspace @alpha/react` | 根 `package.json` 的 `scripts.build-storybook` |
| 安装命令 | `npm ci`（严格按 lockfile） | `vercel.json` 的 `installCommand`；两个 workflow 一致 |
| Node 版本 | `22`（根 `engines.node >= 20`） | `ci.yml` / `deploy-pages.yml` 的 `setup-node@v4` |
| 产物目录 | `packages/react/storybook-static/` | `vercel.json` 的 `outputDirectory`；`upload-pages-artifact@v3` 的 `path` |
| 入口文件 | `packages/react/storybook-static/index.html` | `ci.yml` 末步 `test -f ...` 校验对象 |
| 产物入库状态 | `dist/`、`storybook-static/` 被 `.gitignore` 忽略，属本地/CI 生成物 | `docs/PUBLISHING.md` 1.2 节 |

> `npm run build-storybook` 自身会先编译设计令牌（`npm run tokens`），因此部署链路无需额外的令牌编译步骤。

## 1. 两条部署路径对比

| 对比项 | GitHub Pages（全自动备选） | Vercel（原有路径） |
|---|---|---|
| 配置文件 | `.github/workflows/deploy-pages.yml` | `vercel.json` + `.vercelignore` |
| workflow / 名称 | `Deploy Pages` | 无 workflow，平台侧构建 |
| 触发方式 | `push` 到 `main` + `workflow_dispatch` 手动 | Vercel 侧监听仓库推送（需先导入仓库） |
| 是否需人工启用 | **仅一次性**：Settings → Pages → Source 选 `GitHub Actions` | **必须**：Vercel 网页控制台导入仓库（Framework 选「Other / 无」） |
| 构建命令 | `npm run build-storybook` | `npm run build-storybook`（`buildCommand`） |
| 安装命令 | `npm ci` | `npm ci`（`installCommand`） |
| 产物目录 | `packages/react/storybook-static` | `packages/react/storybook-static`（`outputDirectory`） |
| 权限 | `contents: read`、`pages: write`、`id-token: write`（OIDC） | Vercel 平台自身授权 |
| environment | `github-pages`，URL 为 `${{ steps.deployment.outputs.page_url }}` | Vercel 分配域名 |
| concurrency | `group: pages`，`cancel-in-progress: false`（排队不取消） | 由 Vercel 管理 |
| 字体长期缓存 | 无额外配置（沿用产物内资源） | `vercel.json` 的 `headers` 给字体设 `Cache-Control: public, max-age=31536000, immutable` |
| `cleanUrls` | 无 | `true` |
| `framework` | 不适用 | `null`（Other / 无） |
| 与 CI 的关系 | 与 `CI` 并行独立，不做门禁串联 | 与 `CI` 无关 |
| 当前状态 | 配置已就绪，**Pages Source 需人工选择** | 配置已就绪，**导入动作未执行** |

## 2. GitHub Pages 全自动链路

### 2.1 `deploy-pages.yml` 配置速查

| 字段 | 值 |
|---|---|
| `name` | `Deploy Pages` |
| `on` | `push.branches: [main]`；`workflow_dispatch` |
| `permissions` | `contents: read`、`pages: write`、`id-token: write` |
| `concurrency` | `group: pages`；`cancel-in-progress: false` |
| `jobs.deploy.runs-on` | `ubuntu-latest` |
| `environment.name` | `github-pages` |
| `environment.url` | `${{ steps.deployment.outputs.page_url }}` |

### 2.2 触发方式决策：为什么不用 `workflow_run`

CI 的 `name` 为 `CI`，`deploy-pages.yml` **未**配置 `workflow_run` 监听 `CI` 成功，理由是：

| 顾虑 | 说明 |
|---|---|
| 防循环 / 防重复 | 若同时保留 `push` 与 `workflow_run`（`workflows: ["CI"]`、`types: [completed]`、`conclusion == 'success'`），同一次提交会先由 `push` 部署一次、CI 完成后再部署一次，构成自我重复触发并在 `group: pages` 上排队；要改成门禁就必须移除 `push` 触发 |
| 代码版本一致性 | `workflow_run` 以默认分支最新代码为上下文运行，可能部署与 CI 验证通过的 commit 不同的版本 |
| 触发面 / 安全 | `CI` 在 PR 时也会运行，`workflow_run` 会让 PR 事件间接触及持有 `pages: write`、`id-token: write` 的部署链路 |
| 补发需求 | `workflow_dispatch` 已覆盖「CI 绿灯后手动补发一次」 |

**结论**：`push(main)` + `workflow_dispatch` 是最稳妥的组合；代价是部署不以 CI 绿灯为门禁（见第 5 节）。

### 2.3 启用步骤

| # | 动作 | 位置 | 是否人工 |
|---|---|---|---|
| 1 | 将 `.github/workflows/deploy-pages.yml` 合并/推送到 `main` | 仓库 | 需提交（本次仅写文件，未执行 git 操作） |
| 2 | **Settings → Pages → Build and deployment → Source 选择 `GitHub Actions`** | 仓库 Settings | ✅ 一次性人工确认，配置文件无法代替 |
| 3 | 推送任意提交到 `main`，或在 Actions → `Deploy Pages` → `Run workflow` 手动触发 | Actions 页 | 自动 / 可选人工 |
| 4 | 在 `github-pages` environment 中读取部署 URL 并验收 | Actions / Environments | 人工验收 |

### 2.4 步骤清单（7 步，不重复 CI 的测试）

| # | 步骤名 | 动作 / 命令 |
|---|---|---|
| 1 | 检出代码 | `actions/checkout@v4` |
| 2 | 安装 Node.js 22（与 lockfile 一致） | `actions/setup-node@v4`，`node-version: '22'`、`cache: npm` |
| 3 | 严格按 lockfile 安装依赖 | `npm ci` |
| 4 | 构建 Storybook 静态站 | `npm run build-storybook` |
| 5 | 配置 GitHub Pages | `actions/configure-pages@v5` |
| 6 | 上传 Pages 产物 | `actions/upload-pages-artifact@v3`，`path: packages/react/storybook-static` |
| 7 | 部署到 GitHub Pages | `actions/deploy-pages@v4`，`id: deployment` |

> 该链路不含 `npm run test:run`、`npx tsc --noEmit`、审计脚本等 CI 已有的校验，只做构建与发布。

### 2.5 验证方式

| 检查项 | 期望 |
|---|---|
| Actions 中 `Deploy Pages` run | 7 步全绿，`部署到 GitHub Pages` 步骤成功 |
| `github-pages` environment | 显示由 `steps.deployment.outputs.page_url` 给出的 URL |
| 打开站点 | Storybook 侧边栏「组件」下 23 个组件可见；Light / Dark 切换器可用；字体正常加载 |
| 手动触发 | Actions → `Deploy Pages` → `Run workflow` 能再次产生一次成功部署 |
| 并发行为 | 连续推送时 `group: pages` 排队执行，旧部署不被取消 |

## 3. Vercel 链路

### 3.1 `vercel.json` 速查

| 字段 | 值 |
|---|---|
| `$schema` | `https://openapi.vercel.sh/vercel.json` |
| `buildCommand` | `npm run build-storybook` |
| `installCommand` | `npm ci` |
| `outputDirectory` | `packages/react/storybook-static` |
| `framework` | `null` |
| `cleanUrls` | `true` |
| `headers` | `/(.*)\.(woff2\|woff\|ttf\|otf)` → `Cache-Control: public, max-age=31536000, immutable` |

### 3.2 `.vercelignore` 关键点

| 规则 | 作用 / 注意 |
|---|---|
| `.git`、`.gitignore`、`.DEPLOY_KEY_SETUP.md` | 排除版本控制与本地配置 |
| `node_modules`、`design-tokens/dist`、`**/storybook-static`、`**/.vitest-cache`、`**/.vitest-tmp` | 排除依赖与中间产物；Vercel 会自行 `npm ci` 并重建 Storybook 产物 |
| `**/__tests__`、`**/*.test.tsx`、`packages/react/src/test` | 只排除测试代码 |
| **未排除 `*.stories.tsx`** | stories 是 Storybook 的构建源，文件中已有注释明确提示「不能排除」 |
| `.env`、`.env.*`、`*.local` | 排除本地环境文件 |

> `.vercelignore` 只作用于 Vercel；GitHub Actions 用 `actions/checkout@v4` 全量检出，**不读取** `.vercelignore`，因此它不会导致 Pages 产物缺失。

### 3.3 启用步骤与验证

| # | 动作 | 是否人工 |
|---|---|---|
| 1 | 在 Vercel 网页控制台导入本仓库，Framework 选「Other / 无」 | ✅ 人工，配置文件已就绪但导入动作未执行 |
| 2 | 由 `vercel.json` 读取 `installCommand` / `buildCommand` / `outputDirectory` 自动构建 | 自动 |
| 3 | 在 Vercel Deployments 页确认构建成功，打开分配域名验收 23 组件、Light / Dark 切换 | 人工验收 |
| 4 | 抽查字体资源响应头含 `public, max-age=31536000, immutable` | 人工验收 |

> `docs/PUBLISHING.md` 4.2 节另记载存在 `packages/react/vercel.json`；根目录 `vercel.json` 为本文所述部署配置的依据。

## 4. 仍需用户人工确认的事项（明确清单）

| # | 事项 | 位置 | 现状 | 不做的后果 |
|---|---|---|---|---|
| 1 | **仓库 Settings → Pages → Build and deployment → Source 选择 `GitHub Actions`** | GitHub 仓库网页 | ❌ 需人工，无法由 workflow 文件代替 | `actions/deploy-pages@v4` 报 Pages 站点不存在 / 404，链路无法发布 |
| 2 | 确认 `deploy-pages.yml` 已推送到 `main` 且仓库 Actions 未被禁用；若组织策略限制 `GITHUB_TOKEN`，在 Actions → General → Workflow permissions 放行（workflow 内已显式声明 `pages: write`、`id-token: write`） | GitHub 仓库网页 | ❌ 需人工确认 | workflow 不触发，或 OIDC 取令牌失败 |
| 3 | **Vercel 网页导入本仓库**（Framework 选「Other / 无」） | Vercel 控制台 | ❌ 需人工，`docs/PUBLISHING.md` 4.3 节同样标注为未执行 | 只有 Pages 一条部署链路生效 |
| 4 | 首次部署后核对 `github-pages` environment 输出的站点 URL 与页面内容 | Actions / Environments | ❌ 需人工验收 | 无法确认站点实际可用 |

> 本次交付仅新建 `.github/workflows/deploy-pages.yml` 与 `docs/DEPLOYMENT.md`；未执行 git、npm install、任何构建命令，也未修改 `ci.yml`、`vercel.json`、`.vercelignore`、`README.md` 或任何 `package.json`。

## 5. CI 与部署的关系

| 项目 | `CI`（`.github/workflows/ci.yml`） | `Deploy Pages`（`.github/workflows/deploy-pages.yml`） |
|---|---|---|
| `name` | `CI` | `Deploy Pages` |
| 触发 | `push` / `pull_request` 到 `main` | `push` 到 `main` + `workflow_dispatch`（**未用** `workflow_run` 监听 `CI`） |
| `permissions` | `contents: read` | `contents: read`、`pages: write`、`id-token: write` |
| `concurrency` | `ci-${{ github.ref }}`，`cancel-in-progress: true` | `pages`，`cancel-in-progress: false` |
| 职责 | 11 步校验：令牌编译、入口可消费性、206 用例、类型检查、构建 `@alpha/react`、验包、两项审计、构建 Storybook、校验产物 | 7 步：安装 → 构建 Storybook → 配置 / 上传 / 部署 Pages |
| `npm run build-storybook` | 第 11/11 步（并校验 `index.html` 存在） | 第 4 步 |
| 关系 | 两条链路**并行独立**运行，互不调用、互不阻断，也不共享产物（各自重新安装依赖并各自构建一次） | 同左 |

**取舍说明**：由于未使用 `workflow_run` 作为门禁，理论上存在「CI 校验失败但 Pages 仍部署」的可能；换取的是无重复触发、无循环、版本与触发提交严格一致。若日后需要「CI 绿灯才部署」，应把触发改为 `workflow_run`（`workflows: ["CI"]`、`types: [completed]`、`if: github.event.workflow_run.conclusion == 'success'`）并**同时移除 `push` 触发**，否则会重复部署。`workflow_dispatch` 可保留作补发入口。

## 6. 常见失败排查

| 现象 | 常见原因 | 处理 |
|---|---|---|
| `actions/deploy-pages@v4` 报 Pages 站点不存在 / 404、`Get Pages site failed` | **Pages source 未设为 `GitHub Actions`**（仍在 `Deploy from a branch`）或 Pages 未启用 | 仓库 Settings → Pages → Source 改选 `GitHub Actions`，再手动 `Run workflow` |
| `Resource not accessible by integration` / OIDC 取令牌失败 | 缺 `pages: write` 或 `id-token: write`；仓库/组织策略限制了 `GITHUB_TOKEN` | 核对 workflow 顶层 `permissions`；检查 Actions → General → Workflow permissions；`environment` 是否为 `github-pages` |
| `upload-pages-artifact@v3` 报找不到文件 / 产物为空 | `path` 与真实产物目录不符，或 `npm run build-storybook` 失败 | 确认产物为 `packages/react/storybook-static/index.html`；本地核对构建日志（CI 末步有同样的 `test -f` 校验） |
| `npm ci` 失败 | lockfile 与 `package.json` 不一致、Node 版本不符 | 用 Node `22` 与仓库 lockfile；deploy 链路与 CI 一致使用 `setup-node@v4` + `cache: npm` |
| 连续推送时部署排队但未被取消 | 正常行为 | `concurrency.group: pages` + `cancel-in-progress: false` 的设计即为此；CI 侧则是 `cancel-in-progress: true` |
| Vercel 构建成功但 Storybook 无组件 / 报找不到 stories | **`.vercelignore` 误排除 `*.stories.tsx` 或 stories 目录** | 检查 `.vercelignore` 是否新增了 stories 相关排除规则；当前文件只排除 `**/__tests__`、`**/*.test.tsx`、`packages/react/src/test`，并注释说明不能排除 stories |
| 误以为 `.vercelignore` 的 `**/storybook-static` 会让 Vercel 没有产物 | 该规则排除的是仓库内旧产物，Vercel 按 `buildCommand` 自行重建 | 不要删除该规则；`outputDirectory` 仍指向 `packages/react/storybook-static` |
| Vercel 字体缓存头未生效 | `vercel.json` 的 `headers` 正则只匹配 `woff2 / woff / ttf / otf` | 核对 `/(.*)\.(woff2\|woff\|ttf\|otf)` 与 `Cache-Control: public, max-age=31536000, immutable` |
| 改动 `.vercelignore` 后 Pages 站点异常 | 误判：`.vercelignore` **不影响** GitHub Actions | Pages 侧排查 `deploy-pages.yml` 的 `path` 与构建步骤即可 |
| Actions 页看不到 `Deploy Pages` | workflow 文件尚未进入默认分支，或 Actions 被禁用 | 确认文件位于 `.github/workflows/deploy-pages.yml` 且已在 `main` |

---

**相关文档**：CI 校验链与 Vercel 字段见 [`docs/PUBLISHING.md`](PUBLISHING.md) 第 4 节；README 的「CI / 部署」章节见根目录 `README.md`。
