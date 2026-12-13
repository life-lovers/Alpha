// Tabs 组件测试：验证 tablist/tab 渲染、点击切换 aria-selected、受控 value、disabled tab 不可选。
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Tabs } from '../../components/Tabs/Tabs';

const items = [
  { key: 'a', label: '标签一', content: '内容一' },
  { key: 'b', label: '标签二', content: '内容二' },
  { key: 'c', label: '标签三', content: '内容三', disabled: true }
];

describe('Tabs', () => {
  it('渲染 tablist 与全部 tab', () => {
    render(<Tabs items={items} />);

    expect(screen.getByRole('tablist')).toBeInTheDocument();
    expect(screen.getAllByRole('tab')).toHaveLength(3);
    expect(screen.getByRole('tab', { name: '标签一' })).toBeInTheDocument();
  });

  it('点击 tab 切换 aria-selected 并触发 onChange', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Tabs items={items} onChange={onChange} />);

    const tabA = screen.getByRole('tab', { name: '标签一' });
    const tabB = screen.getByRole('tab', { name: '标签二' });
    expect(tabA).toHaveAttribute('aria-selected', 'true');

    await user.click(tabB);

    expect(tabB).toHaveAttribute('aria-selected', 'true');
    expect(tabA).toHaveAttribute('aria-selected', 'false');
    expect(onChange).toHaveBeenCalledWith('b');
  });

  it('受控 value 决定选中项，点击其他 tab 不改变 aria-selected', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Tabs items={items} value="a" onChange={onChange} />);

    await user.click(screen.getByRole('tab', { name: '标签二' }));

    // value 固定为 'a'，点击仅回调，选中态仍由外部 value 控制。
    expect(screen.getByRole('tab', { name: '标签一' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: '标签二' })).toHaveAttribute('aria-selected', 'false');
    expect(onChange).toHaveBeenCalledWith('b');
  });

  it('disabled tab 不可选中', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Tabs items={items} onChange={onChange} />);

    const tabC = screen.getByRole('tab', { name: '标签三' });
    expect(tabC).toBeDisabled();

    await user.click(tabC);

    expect(tabC).toHaveAttribute('aria-selected', 'false');
    expect(onChange).not.toHaveBeenCalled();
  });
});
