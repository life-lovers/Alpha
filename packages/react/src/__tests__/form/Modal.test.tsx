// Modal 组件测试：验证 open 控制渲染、dialog + title、Escape 关闭、点击遮罩关闭、
// 以及 WAI-ARIA dialog 焦点管理（初始焦点、Tab 陷阱、焦点恢复、滚动锁定）。
import { createRef } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Modal } from '../../components/Modal/Modal';

// 受控打开弹窗：始终保留一个背景触发器，便于验证焦点移入与恢复。
function renderControlled(onClose = vi.fn()) {
  const content = (open: boolean) => (
    <>
      <button type="button">打开弹窗</button>
      <Modal
        open={open}
        onClose={onClose}
        title="弹窗标题"
        footer={<button type="button">确认</button>}
      >
        <input aria-label="姓名" />
      </Modal>
    </>
  );

  const { rerender } = render(content(false));
  const trigger = screen.getByRole('button', { name: '打开弹窗' });
  trigger.focus();

  return {
    trigger,
    openModal: () => rerender(content(true)),
    closeModal: () => rerender(content(false))
  };
}

describe('Modal', () => {
  it('open=false 时不渲染任何内容', () => {
    render(
      <Modal open={false} onClose={vi.fn()} title="弹窗标题">
        弹窗内容
      </Modal>
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByText('弹窗内容')).not.toBeInTheDocument();
  });

  it('open=true 时渲染 dialog、标题与内容', () => {
    render(
      <Modal open onClose={vi.fn()} title="删除确认">
        确定删除吗？
      </Modal>
    );

    expect(screen.getByRole('dialog')).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByRole('heading', { name: '删除确认' })).toBeInTheDocument();
    expect(screen.getByText('确定删除吗？')).toBeInTheDocument();
  });

  it('按下 Escape 触发 onClose', () => {
    const onClose = vi.fn();
    render(
      <Modal open onClose={onClose} title="弹窗标题">
        内容
      </Modal>
    );

    // 监听器绑定在 document 上，直接在 document 派发 keydown 可稳定触发。
    fireEvent.keyDown(document, { key: 'Escape' });

    expect(onClose).toHaveBeenCalled();
  });

  it('点击遮罩关闭，点击面板内部不关闭', () => {
    const onClose = vi.fn();
    render(
      <Modal open onClose={onClose} title="弹窗标题">
        内容
      </Modal>
    );

    const dialog = screen.getByRole('dialog');

    // 点击面板内部：target !== currentTarget，不应关闭。
    fireEvent.click(dialog);
    expect(onClose).not.toHaveBeenCalled();

    // 点击遮罩本身：target === currentTarget，触发关闭。
    fireEvent.click(dialog.parentElement as HTMLElement);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('打开时焦点移入首个可聚焦元素，面板保留 tabindex=-1', () => {
    const { trigger, openModal } = renderControlled();
    expect(trigger).toHaveFocus();

    openModal();

    expect(screen.getByRole('button', { name: '关闭对话框' })).toHaveFocus();
    expect(trigger).not.toHaveFocus();
    expect(screen.getByRole('dialog')).toHaveAttribute('tabindex', '-1');
  });

  it('面板本身可聚焦，从面板按 Tab 进入首个可聚焦元素', async () => {
    const user = userEvent.setup();
    renderControlled().openModal();

    const dialog = screen.getByRole('dialog');
    dialog.focus();
    expect(dialog).toHaveFocus();

    await user.tab();

    expect(screen.getByRole('button', { name: '关闭对话框' })).toHaveFocus();
  });

  it('Tab 在面板内循环，不逃逸到背景元素且忽略禁用与隐藏元素', async () => {
    const user = userEvent.setup();
    render(
      <>
        <button type="button">背景按钮一</button>
        <Modal
          open
          onClose={vi.fn()}
          title="弹窗标题"
          footer={<button type="button">确认</button>}
        >
          <input aria-label="姓名" />
          <button type="button" disabled>
            禁用按钮
          </button>
          <div hidden>
            <button type="button">隐藏按钮</button>
          </div>
          <button type="button">内部按钮</button>
        </Modal>
        <button type="button">背景按钮二</button>
      </>
    );

    const dialog = screen.getByRole('dialog');
    const close = screen.getByRole('button', { name: '关闭对话框' });
    const input = screen.getByLabelText('姓名');
    const inner = screen.getByRole('button', { name: '内部按钮' });
    const confirm = screen.getByRole('button', { name: '确认' });
    const backgroundBefore = screen.getByRole('button', { name: '背景按钮一' });
    const backgroundAfter = screen.getByRole('button', { name: '背景按钮二' });

    expect(close).toHaveFocus();

    // 关闭按钮 → 输入框 → 内部按钮 → 确认 → 回到关闭按钮。
    for (const element of [input, inner, confirm, close]) {
      await user.tab();
      expect(element).toHaveFocus();
      expect(dialog).toContainElement(document.activeElement as HTMLElement);
    }

    expect(backgroundBefore).not.toHaveFocus();
    expect(backgroundAfter).not.toHaveFocus();
    expect(screen.getByRole('button', { name: '禁用按钮' })).not.toHaveFocus();
  });

  it('Shift+Tab 从首个元素回绕到最后一个，并跳过禁用与隐藏元素', async () => {
    const user = userEvent.setup();
    render(
      <Modal
        open
        onClose={vi.fn()}
        title="弹窗标题"
        footer={<button type="button">确认</button>}
      >
        <input aria-label="姓名" />
        <button type="button" disabled>
          禁用按钮
        </button>
        <div hidden>
          <button type="button">隐藏按钮</button>
        </div>
        <button type="button">内部按钮</button>
      </Modal>
    );

    const close = screen.getByRole('button', { name: '关闭对话框' });
    const input = screen.getByLabelText('姓名');
    const inner = screen.getByRole('button', { name: '内部按钮' });
    const confirm = screen.getByRole('button', { name: '确认' });
    expect(close).toHaveFocus();

    await user.tab({ shift: true });
    expect(confirm).toHaveFocus();

    for (const element of [inner, input, close]) {
      await user.tab({ shift: true });
      expect(element).toHaveFocus();
    }
  });

  it('焦点意外落在面板外时，Tab 与 Shift+Tab 都会把焦点拉回面板', async () => {
    const user = userEvent.setup();
    const { trigger, openModal } = renderControlled();
    openModal();

    trigger.focus();
    expect(trigger).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: '关闭对话框' })).toHaveFocus();

    trigger.focus();
    await user.tab({ shift: true });
    expect(screen.getByRole('button', { name: '确认' })).toHaveFocus();
  });

  it('open 从 true 变为 false 时不再渲染，并恢复打开前焦点', () => {
    const { trigger, openModal, closeModal } = renderControlled();
    openModal();
    expect(screen.getByRole('button', { name: '关闭对话框' })).toHaveFocus();

    closeModal();

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('卸载弹窗时恢复打开前焦点', () => {
    const trigger = document.createElement('button');
    trigger.textContent = '打开弹窗';
    document.body.appendChild(trigger);
    trigger.focus();

    const { unmount } = render(
      <Modal open onClose={vi.fn()} title="弹窗标题">
        内容
      </Modal>
    );
    expect(screen.getByRole('button', { name: '关闭对话框' })).toHaveFocus();

    unmount();

    expect(trigger).toHaveFocus();
    trigger.remove();
  });

  it('打开前元素已被移除时不恢复焦点且关闭不报错', () => {
    const trigger = document.createElement('button');
    trigger.textContent = '打开弹窗';
    document.body.appendChild(trigger);
    trigger.focus();

    const onClose = vi.fn();
    const props = { onClose, title: '弹窗标题', children: '内容' };
    const { rerender } = render(<Modal open {...props} />);
    expect(screen.getByRole('button', { name: '关闭对话框' })).toHaveFocus();

    trigger.remove();
    expect(() => rerender(<Modal open={false} {...props} />)).not.toThrow();

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).not.toHaveFocus();
  });

  it('Escape 只调用一次 onClose（面板内按键与 document 派发均不重复）', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <Modal open onClose={onClose} title="弹窗标题">
        内容
      </Modal>
    );
    expect(screen.getByRole('button', { name: '关闭对话框' })).toHaveFocus();

    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);

    onClose.mockClear();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('点击遮罩关闭一次，点击面板内部与内容均不关闭', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <Modal open onClose={onClose} title="弹窗标题">
        内容
      </Modal>
    );

    const dialog = screen.getByRole('dialog');

    await user.click(screen.getByText('内容'));
    await user.click(dialog);
    expect(onClose).not.toHaveBeenCalled();

    await user.click(dialog.parentElement as HTMLElement);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('打开时锁定 body 滚动，关闭与卸载后恢复原值', () => {
    const original = document.body.style.overflow;
    document.body.style.overflow = 'scroll';

    try {
      const onClose = vi.fn();
      const props = { onClose, title: '弹窗标题', children: '内容' };
      const { rerender, unmount } = render(<Modal open={false} {...props} />);
      expect(document.body.style.overflow).toBe('scroll');

      rerender(<Modal open {...props} />);
      expect(document.body.style.overflow).toBe('hidden');

      rerender(<Modal open={false} {...props} />);
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(document.body.style.overflow).toBe('scroll');

      rerender(<Modal open {...props} />);
      expect(document.body.style.overflow).toBe('hidden');

      unmount();
      expect(document.body.style.overflow).toBe('scroll');
    } finally {
      document.body.style.overflow = original;
    }
  });

  it('父组件重渲染更换 onClose 不会重置焦点或滚动锁定', () => {
    const { rerender } = render(
      <Modal open onClose={vi.fn()} title="弹窗标题">
        内容
      </Modal>
    );
    const close = screen.getByRole('button', { name: '关闭对话框' });
    expect(close).toHaveFocus();

    rerender(
      <Modal open onClose={vi.fn()} title="弹窗标题">
        内容
      </Modal>
    );

    expect(close).toHaveFocus();
    expect(document.body.style.overflow).toBe('hidden');
  });

  it('保持 forwardRef、className 合并与 rest 透传', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <Modal
        ref={ref}
        open
        onClose={vi.fn()}
        title="弹窗标题"
        className="自定义类名"
        data-testid="面板"
      >
        内容
      </Modal>
    );

    const dialog = screen.getByRole('dialog');
    expect(ref.current).toBe(dialog);
    expect(dialog).toHaveClass('自定义类名');
    expect(dialog).toHaveAttribute('data-testid', '面板');
  });
});
