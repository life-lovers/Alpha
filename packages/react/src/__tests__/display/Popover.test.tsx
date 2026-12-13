// Popover 组件测试：验证 trigger 渲染、点击展开 dialog、aria-expanded 切换、Escape 关闭、受控 open。
// 说明：点击外部区域的 pointerdown 关闭依赖浏览器指针事件，jsdom 下不稳定，未覆盖。
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Popover } from '../../components/Popover/Popover';

describe('Popover', () => {
  it('渲染 trigger，初始 aria-expanded=false 且无 dialog', () => {
    render(
      <Popover trigger={<span>打开菜单</span>} content={<div>菜单内容</div>} />
    );

    const trigger = screen.getByRole('button', { name: '打开菜单' });
    expect(trigger).toBeInTheDocument();
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('点击 trigger 展开 dialog 并切换 aria-expanded', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <Popover
        trigger={<span>打开菜单</span>}
        content={<div>菜单内容</div>}
        onOpenChange={onOpenChange}
      />
    );

    const trigger = screen.getByRole('button', { name: '打开菜单' });
    await user.click(trigger);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('菜单内容')).toBeInTheDocument();
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(onOpenChange).toHaveBeenCalledWith(true);
  });

  it('Escape 键关闭已展开的浮层', async () => {
    const user = userEvent.setup();
    render(
      <Popover trigger={<span>打开菜单</span>} content={<div>菜单内容</div>} />
    );

    await user.click(screen.getByRole('button', { name: '打开菜单' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    // 监听器绑定在 document 上，直接在 document 派发 keydown 可稳定触发。
    fireEvent.keyDown(document, { key: 'Escape' });

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('受控 open 决定浮层显示', () => {
    render(
      <Popover trigger={<span>打开菜单</span>} content={<div>菜单内容</div>} open />
    );

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '打开菜单' })).toHaveAttribute(
      'aria-expanded',
      'true'
    );
  });
});
