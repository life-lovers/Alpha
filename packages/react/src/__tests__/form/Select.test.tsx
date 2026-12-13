// Select 组件测试：验证 options 渲染、选择触发 onChange、placeholder 存在且不可选。
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Select } from '../../components/Select/Select';

const options = [
  { value: 'apple', label: '苹果' },
  { value: 'banana', label: '香蕉' },
  { value: 'cherry', label: '樱桃', disabled: true }
];

describe('Select', () => {
  it('渲染全部 options（含 placeholder）', () => {
    render(<Select label="水果" options={options} placeholder="请选择水果" />);

    expect(screen.getAllByRole('option')).toHaveLength(4);
    expect(screen.getByRole('option', { name: '苹果' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: '香蕉' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: '樱桃' })).toBeDisabled();
  });

  it('placeholder 作为禁用选项存在', () => {
    render(<Select label="水果" options={options} placeholder="请选择水果" />);

    const placeholder = screen.getByRole('option', { name: '请选择水果' });
    expect(placeholder).toBeInTheDocument();
    expect(placeholder).toBeDisabled();
  });

  it('选择某项触发 onChange 并更新值', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Select label="水果" options={options} placeholder="请选择水果" onChange={onChange} />);

    const select = screen.getByLabelText('水果');
    await user.selectOptions(select, 'banana');

    expect(onChange).toHaveBeenCalled();
    expect(select).toHaveValue('banana');
  });
});
