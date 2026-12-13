import { defineConfig } from 'vitest/config';
import { resolve } from 'node:path';
import { mkdirSync } from 'node:fs';

// 沙箱环境下系统临时目录不可写：vite-node 会把转译缓存写进 TEMP/TMP，
// 导致 EPERM 使 worker 崩溃、测试文件漏收集。在配置加载最早期重定向到项目内。
const localTmp = resolve(process.cwd(), 'node_modules/.vitest-tmp');
mkdirSync(localTmp, { recursive: true });
process.env.TEMP = localTmp;
process.env.TMP = localTmp;
process.env.TMPDIR = localTmp;

// Vitest 测试基础设施：jsdom 环境 + jest-dom 匹配器初始化。
// CSS Modules 由 Vite/vitest 默认处理，无需额外配置。
// 组件之间使用相对导入，故不强制配置 `@` 别名。
export default defineConfig({
  // 将依赖预构建缓存指向项目内，避免沙箱环境下写系统临时目录触发 EPERM。
  cacheDir: './node_modules/.vitest-cache',
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    globals: true,
    // 单 worker 串行：避免多 worker 并发写同一 vite-node 缓存文件触发 EPERM 文件锁。
    fileParallelism: false,
    maxWorkers: 1,
    minWorkers: 1,

    // ─── 覆盖率（Vitest 2.x · v8 provider）───
    // 沙箱下顶部已把 TEMP/TMP/TMPDIR 重定向到项目内；此处再把报告目录显式指向
    // 项目内 packages/react/coverage，确保 html 报告不落到系统临时目录。
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json-summary', 'html'],
      // 与顶部 localTmp 采用同一 cwd 约定（vitest 从 packages/react 运行），
      // 用绝对路径消解 Vite root 差异，稳定落到 packages/react/coverage。
      reportsDirectory: resolve(process.cwd(), 'coverage'),
      // 仅统计组件源码：配合 all:true 可避免配置/构建产物等非源码计入覆盖率分母。
      include: ['src/**/*.{js,jsx,ts,tsx}'],
      // 在 include 范围内进一步排除非业务源码；下列目录同时显式列出审计要求项，
      // 即便将来调整 root/include 仍能兜底。
      exclude: [
        '**/__tests__/**',
        '**/*.{test,spec}.{js,jsx,ts,tsx,mjs,cjs,mts,cts}',
        '**/stories/**',
        '**/*.stories.{js,jsx,ts,tsx,mjs,cjs,mts,cts}',
        '**/*.d.ts',
        'src/test/**',
        'test/setup.ts',
        '.storybook/**',
        'storybook-static/**',
        'dist/**',
        'coverage/**',
        'node_modules/**'
      ],
      // 阈值依据首次实测：lines/statements 93.98%、functions 94.23%、branches 81.15%
      // （28 测试文件 / 206 用例覆盖 23 个组件）。取低于实测约 6~9 个百分点的护栏值，
      // 既能拦截覆盖率回归，又给后续小幅重构留缓冲。
      thresholds: {
        lines: 85,
        statements: 85,
        functions: 85,
        branches: 75
      }
    }
  }
});
