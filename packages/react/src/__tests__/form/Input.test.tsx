// Input 组件测试：验证 label 关联、error 时 aria-invalid、输入触发 onChange。
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Input } from '../../components/Input/Input';

describe('Input', () => {
  it('label 与输入框正确关联（getByLabelText 可查到）', () => {
    render(<Input label="用户名" placeholder="请输入用户名" />);

    const input = screen.getByLabelText('用户名');
    expect(input).toBeInTheDocument();
    expect(input).toHaveAttribute('placeholder', '请输入用户名');
  });

  it('error 时设置 aria-invalid 并展示 helperText', () => {
    render(<Input label="邮箱" error helperText="邮箱格式不正确" />);

    expect(screen.getByLabelText('邮箱')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText('邮箱格式不正确')).toBeInTheDocument();
  });

  it('非 error 时不设置 aria-invalid', () => {
    render(<Input label="昵称" />);

    expect(screen.getByLabelText('昵称')).not.toHaveAttribute('aria-invalid');
  });

  it('输入内容触发 onChange 并更新值', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Input label="用户名" onChange={onChange} />);

    const input = screen.getByLabelText('用户名') as HTMLInputElement;
    await user.type(input, 'alpha');

    expect(onChange).toHaveBeenCalled();
    expect(input).toHaveValue('alpha');
  });
});
