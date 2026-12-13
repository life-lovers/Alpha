// Modal 组件测试：验证 open 控制渲染、dialog + title、Escape 关闭、点击遮罩关闭。
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Modal } from '../../components/Modal/Modal';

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
});
