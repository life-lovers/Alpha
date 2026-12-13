// Checkbox 组件测试：验证点击切换 checked、label 关联、disabled 状态，
// 以及 helperText / error / className / id / forwardRef / rest 透传等分支。
import { describe, it, expect, vi } from 'vitest';
import { createRef } from 'react';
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

  it('helperText 渲染并与 aria-describedby 关联', () => {
    render(<Checkbox label="订阅周报" helperText="可随时取消订阅" />);

    const checkbox = screen.getByRole('checkbox', { name: '订阅周报' });
    const helper = screen.getByText('可随时取消订阅');
    const describedBy = checkbox.getAttribute('aria-describedby');

    expect(describedBy).toBeTruthy();
    expect(helper.id).toBe(describedBy);
    expect(checkbox).not.toHaveAttribute('aria-invalid');
  });

  it('error 状态设置 aria-invalid 并保留 helperText 关联', () => {
    render(<Checkbox label="必选项" error helperText="请先勾选" />);

    const checkbox = screen.getByRole('checkbox', { name: '必选项' });
    const helper = screen.getByText('请先勾选');

    expect(checkbox).toHaveAttribute('aria-invalid', 'true');
    expect(checkbox.getAttribute('aria-describedby')).toBe(helper.id);
  });

  it('className 透传到 input 元素', () => {
    render(<Checkbox label="自定义样式" className="my-checkbox" />);

    expect(screen.getByRole('checkbox', { name: '自定义样式' })).toHaveClass('my-checkbox');
  });

  it('自定义 id、forwardRef 与 rest 属性透传', () => {
    const ref = createRef<HTMLInputElement>();
    render(
      <Checkbox
        ref={ref}
        id="agree"
        label="同意协议"
        name="agreement"
        data-testid="agree-input"
      />
    );

    const checkbox = screen.getByTestId('agree-input');
    expect(checkbox.id).toBe('agree');
    expect(checkbox).toHaveAttribute('name', 'agreement');
    expect(ref.current).toBe(checkbox);
    expect(screen.getByLabelText('同意协议')).toBe(checkbox);
  });

  it('未传 id 时用 useId 生成稳定 id 并关联 label', () => {
    render(<Checkbox label="自动生成 id" />);

    const checkbox = screen.getByRole('checkbox', { name: '自动生成 id' });
    expect(checkbox.id).toBeTruthy();
    expect(checkbox.closest('label')).toHaveAttribute('for', checkbox.id);
  });

  it('无 helperText 时沿用 rest 传入的 aria-describedby', () => {
    render(<Checkbox label="外部描述" aria-describedby="external-desc" />);

    expect(screen.getByRole('checkbox', { name: '外部描述' })).toHaveAttribute(
      'aria-describedby',
      'external-desc'
    );
  });

  it('无 label 时可用 aria-label 提供可访问名并支持 defaultChecked', () => {
    render(<Checkbox aria-label="纯勾选" defaultChecked />);

    const checkbox = screen.getByRole('checkbox', { name: '纯勾选' });
    expect(checkbox).toBeChecked();
    expect(checkbox.closest('label')?.textContent?.trim()).toBe('');
  });
});
