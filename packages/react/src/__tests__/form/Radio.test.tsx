// Radio 组件测试：验证同 name 分组互斥、checked 状态、label 关联与 disabled，
// 以及 helperText / error / className / id / forwardRef / rest 透传等分支。
import { describe, it, expect, vi } from 'vitest';
import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Radio } from '../../components/Radio/Radio';

describe('Radio', () => {
  it('label 与单选框正确关联', () => {
    render(<Radio label="基础版" name="plan" />);

    expect(screen.getByLabelText('基础版')).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: '基础版' })).toBeInTheDocument();
  });

  it('同 name 的两个 radio 互斥', async () => {
    const user = userEvent.setup();
    render(
      <>
        <Radio label="基础版" name="plan" value="basic" />
        <Radio label="高级版" name="plan" value="pro" />
      </>
    );

    const basic = screen.getByRole('radio', { name: '基础版' });
    const pro = screen.getByRole('radio', { name: '高级版' });

    await user.click(basic);
    expect(basic).toBeChecked();
    expect(pro).not.toBeChecked();

    await user.click(pro);
    expect(pro).toBeChecked();
    expect(basic).not.toBeChecked();
  });

  it('defaultChecked 呈现 checked 状态', () => {
    render(<Radio label="默认选中" name="plan" defaultChecked />);

    expect(screen.getByRole('radio', { name: '默认选中' })).toBeChecked();
  });

  it('disabled 时不可点击且不触发 onChange', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Radio label="不可选" name="plan" disabled onChange={onChange} />);

    const radio = screen.getByRole('radio', { name: '不可选' });
    expect(radio).toBeDisabled();

    await user.click(radio);

    expect(radio).not.toBeChecked();
    expect(onChange).not.toHaveBeenCalled();
  });

  it('helperText 渲染并与 aria-describedby 关联', () => {
    render(<Radio label="基础版" name="plan" helperText="可随时更换套餐" />);

    const radio = screen.getByRole('radio', { name: '基础版' });
    const helper = screen.getByText('可随时更换套餐');
    const describedBy = radio.getAttribute('aria-describedby');

    expect(describedBy).toBeTruthy();
    expect(helper.id).toBe(describedBy);
    expect(radio).not.toHaveAttribute('aria-invalid');
  });

  it('error 状态设置 aria-invalid 并保留 helperText 关联', () => {
    render(<Radio label="必选项" name="plan" error helperText="请先选择一项" />);

    const radio = screen.getByRole('radio', { name: '必选项' });
    const helper = screen.getByText('请先选择一项');

    expect(radio).toHaveAttribute('aria-invalid', 'true');
    expect(radio.getAttribute('aria-describedby')).toBe(helper.id);
  });

  it('className 透传到 input 元素', () => {
    render(<Radio label="自定义样式" name="plan" className="my-radio" />);

    expect(screen.getByRole('radio', { name: '自定义样式' })).toHaveClass('my-radio');
  });

  it('自定义 id、forwardRef 与 rest 属性透传', () => {
    const ref = createRef<HTMLInputElement>();
    render(
      <Radio
        ref={ref}
        id="plan-basic"
        label="基础版"
        name="plan"
        value="basic"
        data-testid="plan-basic-input"
      />
    );

    const radio = screen.getByTestId('plan-basic-input');
    expect(radio.id).toBe('plan-basic');
    expect(radio).toHaveAttribute('name', 'plan');
    expect(radio).toHaveAttribute('value', 'basic');
    expect(ref.current).toBe(radio);
    expect(screen.getByLabelText('基础版')).toBe(radio);
  });

  it('未传 id 时用 useId 生成稳定 id 并关联 label', () => {
    render(<Radio label="自动生成 id" name="plan" />);

    const radio = screen.getByRole('radio', { name: '自动生成 id' });
    expect(radio.id).toBeTruthy();
    expect(radio.closest('label')).toHaveAttribute('for', radio.id);
  });

  it('无 helperText 时沿用 rest 传入的 aria-describedby', () => {
    render(<Radio label="外部描述" name="plan" aria-describedby="external-desc" />);

    expect(screen.getByRole('radio', { name: '外部描述' })).toHaveAttribute(
      'aria-describedby',
      'external-desc'
    );
  });

  it('无 label 时可用 aria-label 提供可访问名并支持 defaultChecked', () => {
    render(<Radio aria-label="纯单选" name="plan" defaultChecked />);

    const radio = screen.getByRole('radio', { name: '纯单选' });
    expect(radio).toBeChecked();
    expect(radio.closest('label')?.textContent?.trim()).toBe('');
  });
});
