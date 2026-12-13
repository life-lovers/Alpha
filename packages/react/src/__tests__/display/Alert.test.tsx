// Alert 组件测试：验证 role=alert、title+children 渲染、dismissible 关闭按钮触发 onDismiss、variant class。
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Alert } from '../../components/Alert/Alert';

describe('Alert', () => {
  it('渲染 role=alert、title 与 children', () => {
    render(<Alert title="注意">这里有风险</Alert>);

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText('注意')).toBeInTheDocument();
    expect(screen.getByText('这里有风险')).toBeInTheDocument();
  });

  it('dismissible 时显示关闭按钮并触发 onDismiss', async () => {
    const user = userEvent.setup();
    const onDismiss = vi.fn();
    render(
      <Alert dismissible onDismiss={onDismiss} title="提示">
        内容
      </Alert>
    );

    await user.click(screen.getByRole('button', { name: '关闭提示' }));

    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('非 dismissible 时无关闭按钮', () => {
    render(<Alert title="提示">内容</Alert>);

    expect(screen.queryByRole('button', { name: '关闭提示' })).not.toBeInTheDocument();
  });

  it('variant 应用对应 class，且 role 始终为 alert', () => {
    render(
      <Alert variant="critical" title="错误">
        失败
      </Alert>
    );

    expect(screen.getByRole('alert').className).toContain('variant-critical');
  });
});
