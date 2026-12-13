// @vitest-environment node
// Modal 专项：document/window 访问应全部位于 useEffect 内（见 Modal.tsx:105-182），
// 而 SSR 不执行 effect，因此 open=true 与 open=false 在纯 node 环境都不应崩溃。
import { describe, it, expect, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { Modal } from '../../index';

describe('Modal 在服务端渲染下的开合状态', () => {
  it('open=false 时输出为空且不抛异常', () => {
    let html = '未渲染';

    expect(() => {
      html = renderToString(
        <Modal open={false} onClose={vi.fn()} title="弹窗标题">
          弹窗内容
        </Modal>
      );
    }).not.toThrow();

    expect(html).toBe('');
    expect(html).not.toContain('role="dialog"');
  });

  it('open=true 时输出含 role="dialog" 与 aria-modal', () => {
    let html = '';

    expect(() => {
      html = renderToString(
        <Modal open onClose={vi.fn()} title="弹窗标题">
          弹窗内容
        </Modal>
      );
    }).not.toThrow();

    expect(html).toContain('role="dialog"');
    expect(html).toContain('aria-modal="true"');
    expect(html).toContain('aria-labelledby');
    expect(html).toContain('弹窗标题');
    expect(html).toContain('弹窗内容');
    expect(html).toContain('aria-label="关闭对话框"');
  });

  it('两种 open 状态连续渲染都不访问 DOM（effect 在 SSR 中不执行）', () => {
    expect(typeof document).toBe('undefined');
    expect(typeof window).toBe('undefined');

    const props = { onClose: vi.fn(), title: '弹窗标题', children: '弹窗内容' } as const;
    expect(() => renderToString(<Modal open {...props} />)).not.toThrow();
    expect(() => renderToString(<Modal open={false} {...props} />)).not.toThrow();

    // 若组件在渲染阶段直接访问 document / window，上面的断言会先失败；
    // 这里再次确认环境未被副作用污染。
    expect(typeof document).toBe('undefined');
    expect(typeof window).toBe('undefined');
  });
});
