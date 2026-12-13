// 无障碍 ARIA 契约测试：断言组件真实渲染出的 role / aria-* / label 关联，不臆测未实现的属性。
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Modal } from '../../components/Modal/Modal';
import { Tabs } from '../../components/Tabs/Tabs';
import { Alert } from '../../components/Alert/Alert';
import { Progress } from '../../components/Progress/Progress';
import { Toast } from '../../components/Toast/Toast';
import { Input } from '../../components/Input/Input';
import { Button } from '../../components/Button/Button';

const tabs = [
  { key: 'a', label: '标签一', content: '内容一' },
  { key: 'b', label: '标签二', content: '内容二' }
];

describe('ARIA 契约 - Modal', () => {
  it('提供 role=dialog 与 aria-modal=true，标题经 aria-labelledby 关联', () => {
    render(
      <Modal open onClose={vi.fn()} title="删除确认">
        确定删除吗？
      </Modal>
    );

    const dialog = screen.getByRole('dialog', { name: '删除确认' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    const labelledby = dialog.getAttribute('aria-labelledby') as string;
    expect(document.getElementById(labelledby)).toHaveTextContent('删除确认');
    expect(screen.getByRole('button', { name: '关闭对话框' })).toBeInTheDocument();
  });

  it('无 title 时回退到 aria-label="对话框"，且不设置 aria-labelledby', () => {
    render(
      <Modal open onClose={vi.fn()}>
        内容
      </Modal>
    );

    const dialog = screen.getByRole('dialog', { name: '对话框' });
    expect(dialog).toHaveAttribute('aria-label', '对话框');
    expect(dialog).not.toHaveAttribute('aria-labelledby');
  });
});

describe('ARIA 契约 - Tabs', () => {
  it('tablist/tab/tabpanel 齐备且 aria-selected、aria-controls、aria-labelledby 互相指向', () => {
    render(<Tabs items={tabs} />);

    const list = screen.getByRole('tablist');
    expect(list).toHaveAttribute('aria-label', '标签页');
    expect(list).toHaveAttribute('aria-orientation', 'horizontal');
    expect(screen.getAllByRole('tab')).toHaveLength(2);

    const tabA = screen.getByRole('tab', { name: '标签一' });
    const tabB = screen.getByRole('tab', { name: '标签二' });
    expect(tabA).toHaveAttribute('aria-selected', 'true');
    expect(tabB).toHaveAttribute('aria-selected', 'false');

    const panels = screen.getAllByRole('tabpanel', { hidden: true });
    expect(panels).toHaveLength(2);
    expect(tabA.getAttribute('aria-controls')).toBe(panels[0].id);
    expect(tabB.getAttribute('aria-controls')).toBe(panels[1].id);
    expect(panels[0].getAttribute('aria-labelledby')).toBe(tabA.id);
    expect(panels[0]).toHaveAttribute('tabindex', '0');
    expect(panels[0]).not.toHaveAttribute('hidden');
    expect(panels[1]).toHaveAttribute('hidden');
  });

  it('点击切换后 aria-selected 与 tabpanel 的 hidden 同步更新', async () => {
    const user = userEvent.setup();
    render(<Tabs items={tabs} />);

    await user.click(screen.getByRole('tab', { name: '标签二' }));

    expect(screen.getByRole('tab', { name: '标签二' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('内容二');
    const panels = screen.getAllByRole('tabpanel', { hidden: true });
    expect(panels[0]).toHaveAttribute('hidden');
    expect(panels[1]).not.toHaveAttribute('hidden');
    expect(screen.getByRole('tab', { name: '标签一' })).toHaveAttribute('tabindex', '-1');
    expect(screen.getByRole('tab', { name: '标签二' })).toHaveAttribute('tabindex', '0');
  });
});

describe('ARIA 契约 - 反馈类展示组件', () => {
  it('Alert 恒为 role=alert，装饰图标 aria-hidden，关闭按钮有无障碍名称', () => {
    const { container } = render(
      <Alert variant="critical" title="错误" dismissible onDismiss={vi.fn()}>
        失败
      </Alert>
    );

    expect(screen.getByRole('alert')).toHaveTextContent('错误');
    expect(screen.getByRole('button', { name: '关闭提示' })).toBeInTheDocument();
    expect(container.querySelector('[aria-hidden="true"]')).toBeInTheDocument();
  });

  it('Progress 暴露 aria-valuenow/valuemin/valuemax 并把越界值夹紧', () => {
    const { rerender } = render(<Progress value={40} max={200} />);
    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveAttribute('aria-valuenow', '40');
    expect(bar).toHaveAttribute('aria-valuemin', '0');
    expect(bar).toHaveAttribute('aria-valuemax', '200');

    rerender(<Progress value={300} max={200} />);
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '200');
  });

  it('Progress 的 label 经 aria-labelledby 成为可访问名称', () => {
    render(<Progress value={50} label="下载进度" />);

    const bar = screen.getByRole('progressbar', { name: '下载进度' });
    const labelId = bar.getAttribute('aria-labelledby') as string;
    expect(document.getElementById(labelId)).toHaveTextContent('下载进度');
  });

  it('Toast 依 variant 使用 status/polite 或 alert/assertive', () => {
    const { unmount } = render(<Toast variant="info" title="已保存" />);
    expect(screen.getByRole('status')).toHaveAttribute('aria-live', 'polite');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    unmount();

    render(<Toast variant="critical" title="失败" />);
    expect(screen.getByRole('alert')).toHaveAttribute('aria-live', 'assertive');
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('Toast 的关闭按钮具有 aria-label', () => {
    render(<Toast title="提示" dismissible onDismiss={vi.fn()} />);

    expect(screen.getByRole('button', { name: '关闭通知' })).toHaveAttribute(
      'aria-label',
      '关闭通知'
    );
  });
});

describe('ARIA 契约 - Input / Button', () => {
  it('Input 的 label 通过 htmlFor/id 关联到输入框', () => {
    render(<Input label="用户名" id="user-name" />);

    const input = screen.getByLabelText('用户名');
    expect(input).toHaveAttribute('id', 'user-name');
    expect(document.querySelector('label[for="user-name"]')).toHaveTextContent('用户名');
  });

  it('Input error 时 aria-invalid=true 且 aria-describedby 指向 helperText', () => {
    render(<Input label="邮箱" error helperText="邮箱格式不正确" />);

    const input = screen.getByLabelText('邮箱');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    const describedby = input.getAttribute('aria-describedby') as string;
    expect(document.getElementById(describedby)).toHaveTextContent('邮箱格式不正确');
  });

  it('Input 无 error/helperText 时透传自定义 aria-describedby 且不设 aria-invalid', () => {
    render(<Input label="昵称" aria-describedby="external-hint" />);

    const input = screen.getByLabelText('昵称');
    expect(input).not.toHaveAttribute('aria-invalid');
    expect(input).toHaveAttribute('aria-describedby', 'external-hint');
  });

  it('Button 默认 type=button，可显式覆盖 type，disabled 时不可点击', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const { rerender } = render(
      <Button onClick={onClick} disabled>
        提交
      </Button>
    );

    const button = screen.getByRole('button', { name: '提交' });
    expect(button).toHaveAttribute('type', 'button');
    expect(button).toBeDisabled();
    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();

    rerender(<Button type="submit">提交</Button>);
    expect(screen.getByRole('button', { name: '提交' })).toHaveAttribute('type', 'submit');
  });
});
