// Checkbox 组件测试：验证点击切换 checked、label 关联、disabled 状态。
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Checkbox } from '../../components/Checkbox/Checkbox';

describe('Checkbox', () => {
  it('label 与复选框正确关联（getByLabelText 可查到）', () => {
    render(<Checkbox label="接收邮件通知" />);

    expect(screen.getByLabelText('接收邮件通知')).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: '接收邮件通知' })).toBeInTheDocument();
  });

  it('点击切换 checked 状态并触发 onChange', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Checkbox label="同意协议" onChange={onChange} />);

    const checkbox = screen.getByRole('checkbox', { name: '同意协议' });
    expect(checkbox).not.toBeChecked();

    await user.click(checkbox);
    expect(checkbox).toBeChecked();
    expect(onChange).toHaveBeenCalledTimes(1);

    await user.click(checkbox);
    expect(checkbox).not.toBeChecked();
  });

  it('disabled 时不可点击且不切换 checked', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Checkbox label="不可选项" disabled onChange={onChange} />);

    const checkbox = screen.getByRole('checkbox', { name: '不可选项' });
    expect(checkbox).toBeDisabled();

    await user.click(checkbox);

    expect(checkbox).not.toBeChecked();
    expect(onChange).not.toHaveBeenCalled();
  });
});
