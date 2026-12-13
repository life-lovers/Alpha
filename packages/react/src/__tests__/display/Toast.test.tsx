// Toast 组件测试：验证按 variant 选择 role=status/alert、title+children 渲染、dismissible 关闭按钮触发 onDismiss。
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Toast } from '../../components/Toast/Toast';

describe('Toast', () => {
  it('默认 info 使用 role=status 与 aria-live=polite，并渲染 title/children', () => {
    render(<Toast title="已保存">数据已同步</Toast>);

    const toast = screen.getByRole('status');
    expect(toast).toBeInTheDocument();
    expect(toast).toHaveAttribute('aria-live', 'polite');
    expect(screen.getByText('已保存')).toBeInTheDocument();
    expect(screen.getByText('数据已同步')).toBeInTheDocument();
  });

  it('success 使用 role=status', () => {
    render(
      <Toast variant="success" title="成功">
        操作完成
      </Toast>
    );

    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('warning / critical 使用 role=alert 与 aria-live=assertive', () => {
    const { unmount } = render(
      <Toast variant="warning" title="警告">
        注意
      </Toast>
    );
    expect(screen.getByRole('alert')).toHaveAttribute('aria-live', 'assertive');
    unmount();

    render(
      <Toast variant="critical" title="错误">
        失败
      </Toast>
    );
    expect(screen.getByRole('alert')).toHaveAttribute('aria-live', 'assertive');
  });

  it('dismissible 时显示关闭按钮并触发 onDismiss', async () => {
    const user = userEvent.setup();
    const onDismiss = vi.fn();
    render(
      <Toast dismissible onDismiss={onDismiss} title="提示">
        内容
      </Toast>
    );

    await user.click(screen.getByRole('button', { name: '关闭通知' }));

    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('渲染 action，且非 dismissible 时无关闭按钮', () => {
    render(
      <Toast title="提示" action={<button>撤销</button>}>
        内容
      </Toast>
    );

    expect(screen.getByRole('button', { name: '撤销' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '关闭通知' })).not.toBeInTheDocument();
  });
});
