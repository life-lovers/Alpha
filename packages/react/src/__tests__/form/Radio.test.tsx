// Radio 组件测试：验证同 name 分组互斥、checked 状态、label 关联与 disabled。
import { describe, it, expect, vi } from 'vitest';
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
});
