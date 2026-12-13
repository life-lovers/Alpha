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
    minWorkers: 1
  }
});
