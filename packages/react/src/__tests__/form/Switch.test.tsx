// Switch 组件测试：验证 role=switch、点击切换选中状态、disabled 状态。
// 说明：源码使用原生 checkbox + role="switch"，并未显式写 aria-checked 属性；
// 其开关状态由原生 checked 隐式表达，因此用 toBeChecked 断言而非 toHaveAttribute('aria-checked')。
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Switch } from '../../components/Switch/Switch';

describe('Switch', () => {
  it('渲染为 role=switch 并关联 label', () => {
    render(<Switch label="开启通知" />);

    expect(screen.getByRole('switch', { name: '开启通知' })).toBeInTheDocument();
  });

  it('点击切换选中状态并触发 onChange', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Switch label="开启通知" onChange={onChange} />);

    const toggle = screen.getByRole('switch', { name: '开启通知' });
    expect(toggle).not.toBeChecked();

    await user.click(toggle);
    expect(toggle).toBeChecked();
    expect(onChange).toHaveBeenCalledTimes(1);

    await user.click(toggle);
    expect(toggle).not.toBeChecked();
  });

  it('disabled 时不可点击且不切换状态', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Switch label="不可切换" disabled onChange={onChange} />);

    const toggle = screen.getByRole('switch', { name: '不可切换' });
    expect(toggle).toBeDisabled();

    await user.click(toggle);

    expect(toggle).not.toBeChecked();
    expect(onChange).not.toHaveBeenCalled();
  });
});
