// Button 组件测试：验证 children 渲染、点击触发 onClick、disabled 时不可点击。
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from '../../components/Button/Button';

describe('Button', () => {
  it('渲染 children 文本', () => {
    render(<Button>保存</Button>);

    expect(screen.getByRole('button', { name: '保存' })).toBeInTheDocument();
    expect(screen.getByText('保存')).toBeInTheDocument();
  });

  it('点击时触发 onClick', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Button onClick={onClick}>提交</Button>);

    await user.click(screen.getByRole('button', { name: '提交' }));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('disabled 时不可点击且不触发 onClick', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        提交
      </Button>
    );

    const button = screen.getByRole('button', { name: '提交' });
    expect(button).toBeDisabled();

    await user.click(button);

    expect(onClick).not.toHaveBeenCalled();
  });
});
