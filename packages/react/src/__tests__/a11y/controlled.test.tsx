// 受控 / 非受控行为测试：以各组件真实 props 为准，验证值归属与 onChange 参数。
import { describe, it, expect, vi } from 'vitest';
import type { ChangeEvent } from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Input } from '../../components/Input/Input';
import { Checkbox } from '../../components/Checkbox/Checkbox';
import { Switch } from '../../components/Switch/Switch';
import { Tabs } from '../../components/Tabs/Tabs';
import { Pagination } from '../../components/Pagination/Pagination';
import { Slider } from '../../components/Slider/Slider';

const tabs = [
  { key: 'a', label: '标签一', content: '内容一' },
  { key: 'b', label: '标签二', content: '内容二' },
  { key: 'c', label: '标签三', content: '内容三' }
];

describe('受控行为 - Input', () => {
  it('非受控 defaultValue 起效，输入时 onChange 收到最终值', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Input label="用户名" defaultValue="初始" onChange={onChange} />);

    const input = screen.getByLabelText('用户名') as HTMLInputElement;
    expect(input).toHaveValue('初始');
    await user.type(input, 'abc');

    expect(input).toHaveValue('初始abc');
    expect(onChange).toHaveBeenCalledTimes(3);
    const event = onChange.mock.calls[2][0] as ChangeEvent<HTMLInputElement>;
    expect(event.target.value).toBe('初始abc');
  });

  it('受控 value 固定时输入不会内部改值，但 onChange 仍被调用', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Input label="用户名" value="固定" onChange={onChange} />);

    const input = screen.getByLabelText('用户名');
    await user.type(input, 'x');

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(input).toHaveValue('固定');
  });

  it('受控 value 仅随外部 rerender 更新', () => {
    const { rerender } = render(<Input label="用户名" value="甲" onChange={vi.fn()} />);
    expect(screen.getByLabelText('用户名')).toHaveValue('甲');

    rerender(<Input label="用户名" value="乙" onChange={vi.fn()} />);
    expect(screen.getByLabelText('用户名')).toHaveValue('乙');
  });
});

describe('受控行为 - Checkbox / Switch', () => {
  it('Checkbox 非受控 defaultChecked 起效，点击切换并把 checked 放进事件', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Checkbox label="同意协议" defaultChecked onChange={onChange} />);

    const checkbox = screen.getByRole('checkbox', { name: '同意协议' });
    expect(checkbox).toBeChecked();
    await user.click(checkbox);

    expect(checkbox).not.toBeChecked();
    const event = onChange.mock.calls[0][0] as ChangeEvent<HTMLInputElement>;
    expect(event.target.checked).toBe(false);

    await user.click(checkbox);
    expect(checkbox).toBeChecked();
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it('Checkbox 受控 checked 固定时点击不改变自身值', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Checkbox label="同意协议" checked onChange={onChange} />);

    const checkbox = screen.getByRole('checkbox', { name: '同意协议' });
    await user.click(checkbox);

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(checkbox).toBeChecked();
  });

  it('Switch 非受控 defaultChecked 起效，空格切换并回调', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Switch label="开启通知" defaultChecked onChange={onChange} />);

    const toggle = screen.getByRole('switch', { name: '开启通知' });
    expect(toggle).toBeChecked();
    await user.tab();
    await user.keyboard(' ');

    expect(toggle).not.toBeChecked();
    expect(onChange).toHaveBeenCalledTimes(1);
    const event = onChange.mock.calls[0][0] as ChangeEvent<HTMLInputElement>;
    expect(event.target.checked).toBe(false);
  });

  it('Switch 受控 checked 固定时点击不改变自身值', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Switch label="开启通知" checked={false} onChange={onChange} />);

    const toggle = screen.getByRole('switch', { name: '开启通知' });
    await user.click(toggle);

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(toggle).not.toBeChecked();
  });
});

describe('受控行为 - Tabs', () => {
  it('defaultValue 决定非受控初始项，点击后内部自行切换', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Tabs items={tabs} defaultValue="b" onChange={onChange} />);

    expect(screen.getByRole('tab', { name: '标签二' })).toHaveAttribute('aria-selected', 'true');
    await user.click(screen.getByRole('tab', { name: '标签三' }));

    expect(screen.getByRole('tab', { name: '标签三' })).toHaveAttribute('aria-selected', 'true');
    expect(onChange).toHaveBeenLastCalledWith('c');
  });

  it('受控 value 不由内部改写，onChange 收到 key，rerender 后才切换', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { rerender } = render(<Tabs items={tabs} value="a" onChange={onChange} />);

    await user.click(screen.getByRole('tab', { name: '标签二' }));
    expect(onChange).toHaveBeenCalledWith('b');
    expect(screen.getByRole('tab', { name: '标签一' })).toHaveAttribute('aria-selected', 'true');

    rerender(<Tabs items={tabs} value="b" onChange={onChange} />);
    expect(screen.getByRole('tab', { name: '标签二' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('内容二');
  });
});

describe('受控行为 - Pagination', () => {
  it('page 为必传受控值，点击页码回调目标页但当前页标记不变', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Pagination page={2} total={30} pageSize={10} onChange={onChange} />);

    expect(screen.getByRole('button', { name: '第 2 页' })).toHaveAttribute('aria-current', 'page');
    await user.click(screen.getByRole('button', { name: '第 3 页' }));

    expect(onChange).toHaveBeenCalledWith(3);
    expect(screen.getByRole('button', { name: '第 2 页' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('button', { name: '第 3 页' })).not.toHaveAttribute('aria-current');
  });

  it('受控 page 越界时夹紧到有效页，且点击当前页不回调', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Pagination page={99} total={30} pageSize={10} onChange={onChange} />);

    expect(screen.getByRole('button', { name: '第 3 页' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('button', { name: '下一页' })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: '第 3 页' }));
    expect(onChange).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: '第 1 页' }));
    expect(onChange).toHaveBeenCalledWith(1);
  });

  it('上一页/下一页按钮回调相邻页码', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Pagination page={2} total={30} pageSize={10} onChange={onChange} />);

    await user.click(screen.getByRole('button', { name: '下一页' }));
    expect(onChange).toHaveBeenLastCalledWith(3);
    await user.click(screen.getByRole('button', { name: '上一页' }));
    expect(onChange).toHaveBeenLastCalledWith(1);
  });
});

describe('受控行为 - Slider', () => {
  it('非受控 defaultValue 起效，change 时更新显示并回调事件', () => {
    const onChange = vi.fn();
    render(<Slider label="音量" defaultValue={30} unit="%" showValue onChange={onChange} />);

    const slider = screen.getByRole('slider', { name: '音量' }) as HTMLInputElement;
    expect(slider).toHaveValue('30');

    fireEvent.change(slider, { target: { value: '70' } });

    expect(onChange).toHaveBeenCalledTimes(1);
    const event = onChange.mock.calls[0][0] as ChangeEvent<HTMLInputElement>;
    expect(event.target.value).toBe('70');
    expect(slider).toHaveValue('70');
    expect(slider).toHaveAttribute('aria-valuetext', '70%');
    expect(screen.getByText('70%')).toBeInTheDocument();
  });

  it('受控 value 固定时 change 不内部改值，仅回调', () => {
    const onChange = vi.fn();
    render(<Slider label="音量" value={40} unit="%" showValue onChange={onChange} />);

    const slider = screen.getByRole('slider', { name: '音量' }) as HTMLInputElement;
    fireEvent.change(slider, { target: { value: '70' } });

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(slider).toHaveValue('40');
    expect(slider).toHaveAttribute('aria-valuetext', '40%');
    expect(screen.getByText('40%')).toBeInTheDocument();
  });

  it('受控 value 随 rerender 更新 aria-valuetext 与展示值', () => {
    const { rerender } = render(<Slider label="音量" value={10} unit="%" showValue />);
    expect(screen.getByRole('slider', { name: '音量' })).toHaveAttribute('aria-valuetext', '10%');

    rerender(<Slider label="音量" value={80} unit="%" showValue />);
    expect(screen.getByRole('slider', { name: '音量' })).toHaveAttribute('aria-valuetext', '80%');
    expect(screen.getByText('80%')).toBeInTheDocument();
  });
});
