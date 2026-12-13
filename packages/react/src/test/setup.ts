// 全局测试初始化：注册 jest-dom 的 DOM 匹配器（toBeInTheDocument / toBeChecked 等）。
import '@testing-library/jest-dom/vitest';

import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

// 说明：在 globals: true 下，@testing-library/react 会自动注册 afterEach(cleanup) 清理 DOM；
// 这里再显式清理一次，确保测试之间 DOM 完全隔离（重复 cleanup 无副作用）。
afterEach(() => {
  cleanup();
});
