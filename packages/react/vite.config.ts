import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

export default defineConfig({
  plugins: [react()],
  build: {
    // 构建脚本先跑 `tsc -p tsconfig.build.json` 生成 .d.ts 到 dist/，
    // 再由 vite 产出 index.js/style.css。必须关掉默认清空，否则声明文件会被删掉。
    emptyOutDir: false,
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      formats: ['es'],
      fileName: 'index'
    },
    rollupOptions: {
      external: ['react', 'react-dom', 'react/jsx-runtime']
    }
  }
});
