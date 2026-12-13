// 无障碍键盘交互测试：基于组件真实 DOM 实现，覆盖 Tabs/Modal/Checkbox/Switch/Select/Pagination/Radio/Slider。
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Tabs } from '../../components/Tabs/Tabs';
import type { TabsItem } from '../../components/Tabs/Tabs';
import { Modal } from '../../components/Modal/Modal';
import { Checkbox } from '../../components/Checkbox/Checkbox';
import { Switch } from '../../components/Switch/Switch';
import { Select } from '../../components/Select/Select';
import { Pagination } from '../../components/Pagination/Pagination';
import { Radio } from '../../components/Radio/Radio';
import { Slider } from '../../components/Slider/Slider';

const tabs: TabsItem[] = [
  { key: 'a', label: '标签一', content: '内容一' },
  { key: 'b', label: '标签二', content: '内容二' },
  { key: 'c', label: '标签三', content: '内容三' }
];

describe('键盘交互 - Tabs', () => {
  it('右箭头切换到下一个标签并把焦点移过去', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Tabs items={tabs} onChange={onChange} />);

    const tabA = screen.getByRole('tab', { name: '标签一' });
    const tabB = screen.getByRole('tab', { name: '标签二' });
    await user.click(tabA);
    await user.keyboard('{ArrowRight}');

    expect(tabB).toHaveAttribute('aria-selected', 'true');
    expect(tabA).toHaveAttribute('aria-selected', 'false');
    expect(tabB).toHaveFocus();
    expect(tabA).toHaveAttribute('tabindex', '-1');
    expect(tabB).toHaveAttribute('tabindex', '0');
    expect(onChange).toHaveBeenCalledWith('b');
  });

  it('左箭头从首个标签循环到最后一个标签', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Tabs items={tabs} onChange={onChange} />);

    const tabA = screen.getByRole('tab', { name: '标签一' });
    await user.click(tabA);
    await user.keyboard('{ArrowLeft}');

    const tabC = screen.getByRole('tab', { name: '标签三' });
    expect(tabC).toHaveAttribute('aria-selected', 'true');
    expect(tabC).toHaveFocus();
    expect(onChange).toHaveBeenCalledWith('c');
  });

  it('箭头键循环时跳过 disabled 标签', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const withDisabled: TabsItem[] = [
      { key: 'a', label: '标签一', content: '内容一' },
      { key: 'b', label: '标签二', content: '内容二', disabled: true },
      { key: 'c', label: '标签三', content: '内容三' }
    ];
    render(<Tabs items={withDisabled} onChange={onChange} />);

    await user.click(screen.getByRole('tab', { name: '标签一' }));
    await user.keyboard('{ArrowRight}');

    const tabC = screen.getByRole('tab', { name: '标签三' });
    expect(tabC).toHaveAttribute('aria-selected', 'true');
    expect(tabC).toHaveFocus();
    expect(onChange).toHaveBeenCalledWith('c');

    // 从最后一个再向右，越过禁用项回到首个标签。
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: '标签一' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: '标签一' })).toHaveFocus();
    expect(onChange).toHaveBeenLastCalledWith('a');
  });

  it('受控 value 下箭头只回调并移焦，选中态仍由外部决定', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Tabs items={tabs} value="a" onChange={onChange} />);

    await user.click(screen.getByRole('tab', { name: '标签一' }));
    await user.keyboard('{ArrowRight}');

    expect(onChange).toHaveBeenCalledWith('b');
    expect(screen.getByRole('tab', { name: '标签二' })).toHaveFocus();
    expect(screen.getByRole('tab', { name: '标签一' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: '标签二' })).toHaveAttribute('aria-selected', 'false');
  });

  it('Tab 键只把焦点送到 roving tabIndex 为 0 的标签', async () => {
    const user = userEvent.setup();
    render(<Tabs items={tabs} defaultValue="b" />);

    await user.tab();

    expect(screen.getByRole('tab', { name: '标签二' })).toHaveFocus();
    expect(screen.getByRole('tab', { name: '标签一' })).toHaveAttribute('tabindex', '-1');
  });
});

describe('键盘交互 - Modal', () => {
  it('页面任意位置按 Escape 触发 onClose 一次', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <Modal open onClose={onClose} title="弹窗">
        内容
      </Modal>
    );

    // 焦点在 body，Escape 由 document 上的监听器处理。
    await user.keyboard('{Escape}');

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('焦点在对话框内部按 Escape 也不重复触发 onClose', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <Modal open onClose={onClose} title="弹窗">
        内容
      </Modal>
    );

    await user.tab();
    expect(screen.getByRole('button', { name: '关闭对话框' })).toHaveFocus();

    await user.keyboard('{Escape}');

    // 面板上的 keydown 处理调用 stopPropagation，避免与 document 监听器重复关闭。
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('关闭按钮可用 Enter 触发关闭', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <Modal open onClose={onClose} title="弹窗">
        内容
      </Modal>
    );

    await user.tab();
    await user.keyboard('{Enter}');

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe('键盘交互 - 表单控件与导航', () => {
  it('Checkbox 空格切换并触发 onChange', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Checkbox label="接收邮件" onChange={onChange} />);

    const checkbox = screen.getByRole('checkbox', { name: '接收邮件' });
    await user.tab();
    expect(checkbox).toHaveFocus();

    await user.keyboard(' ');
    expect(checkbox).toBeChecked();
    expect(onChange).toHaveBeenCalledTimes(1);

    await user.keyboard(' ');
    expect(checkbox).not.toBeChecked();
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it('Switch 空格切换并触发 onChange', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Switch label="开启通知" onChange={onChange} />);

    const toggle = screen.getByRole('switch', { name: '开启通知' });
    await user.tab();
    expect(toggle).toHaveFocus();

    await user.keyboard(' ');
    expect(toggle).toBeChecked();
    expect(onChange).toHaveBeenCalledTimes(1);

    await user.keyboard(' ');
    expect(toggle).not.toBeChecked();
  });

  it('Select 可通过 Tab 聚焦，方向键在 jsdom 中不改写原生 select 的值', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Select
        label="水果"
        options={[
          { value: 'apple', label: '苹果' },
          { value: 'banana', label: '香蕉' }
        ]}
        placeholder="请选择水果"
        onChange={onChange}
      />
    );

    const select = screen.getByRole('combobox', { name: '水果' }) as HTMLSelectElement;
    await user.tab();
    expect(select).toHaveFocus();

    // placeholder 是 disabled option，原生 select 默认落在首个可用 option（apple）。
    // jsdom 未实现原生下拉的键盘展开/选项切换，方向键不改写值。
    expect(select).toHaveValue('apple');
    await user.keyboard('{ArrowDown}');
    expect(select).toHaveValue('apple');
    expect(onChange).not.toHaveBeenCalled();

    // 组件本身是原生 select，可通过 selectOptions 正常选值。
    await user.selectOptions(select, 'banana');
    expect(select).toHaveValue('banana');
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('Pagination 的页码按钮可用 Tab/Enter 到达并回调目标页', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Pagination page={1} total={30} pageSize={10} onChange={onChange} />);

    // 首页时「上一页」disabled 会被跳过，第一个可聚焦元素是「第 1 页」。
    await user.tab();
    expect(screen.getByRole('button', { name: '第 1 页' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(onChange).not.toHaveBeenCalled();

    await user.tab();
    expect(screen.getByRole('button', { name: '第 2 页' })).toHaveFocus();
    await user.keyboard(' ');
    expect(onChange).toHaveBeenCalledWith(2);
  });

  it('Radio 方向键在同 name 分组内移动焦点并选中（user-event 模拟原生行为）', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <>
        <Radio label="基础版" name="plan" value="basic" onChange={onChange} />
        <Radio label="高级版" name="plan" value="pro" onChange={onChange} />
      </>
    );

    const basic = screen.getByRole('radio', { name: '基础版' });
    const pro = screen.getByRole('radio', { name: '高级版' });
    await user.tab();
    expect(basic).toHaveFocus();

    await user.keyboard('{ArrowRight}');
    expect(pro).toHaveFocus();
    expect(pro).toBeChecked();
    expect(onChange).toHaveBeenCalledTimes(1);

    await user.keyboard('{ArrowLeft}');
    expect(basic).toHaveFocus();
    expect(basic).toBeChecked();
    expect(pro).not.toBeChecked();
  });

  it('Slider 可通过 Tab 聚焦，但方向键在 jsdom 中不产生步进', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Slider label="音量" defaultValue={30} unit="%" onChange={onChange} />);

    const slider = screen.getByRole('slider', { name: '音量' }) as HTMLInputElement;
    await user.tab();
    expect(slider).toHaveFocus();

    // jsdom + user-event 没有为 input[type=range] 实现方向键步进，组件也无自定义 keydown。
    await user.keyboard('{ArrowRight}');
    expect(slider).toHaveValue('30');
    expect(slider).toHaveAttribute('aria-valuetext', '30%');
    expect(onChange).not.toHaveBeenCalled();
  });
});
