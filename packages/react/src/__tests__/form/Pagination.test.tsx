// Pagination 组件测试：验证当前页 aria-current、点击页码触发 onChange、省略号、disabled。
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Pagination } from '../../components/Pagination/Pagination';

describe('Pagination', () => {
  it('当前页带 aria-current="page"', () => {
    render(<Pagination page={2} total={30} pageSize={10} onChange={vi.fn()} />);

    expect(screen.getByRole('button', { name: '第 2 页' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('button', { name: '第 1 页' })).not.toHaveAttribute('aria-current');
  });

  it('点击页码触发 onChange 并传入目标页', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Pagination page={2} total={30} pageSize={10} onChange={onChange} />);

    await user.click(screen.getByRole('button', { name: '第 3 页' }));

    expect(onChange).toHaveBeenCalledWith(3);
  });

  it('点击当前页不触发 onChange', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Pagination page={2} total={30} pageSize={10} onChange={onChange} />);

    await user.click(screen.getByRole('button', { name: '第 2 页' }));

    expect(onChange).not.toHaveBeenCalled();
  });

  it('页码较多且当前页居中时渲染省略号', () => {
    render(<Pagination page={50} total={1000} pageSize={10} onChange={vi.fn()} />);

    // 首尾常驻、当前页两侧展开，中间缺口以省略号占位（共 2 处）。
    expect(screen.getAllByText('…')).toHaveLength(2);
    expect(screen.getByRole('button', { name: '第 1 页' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '第 100 页' })).toBeInTheDocument();
  });

  it('disabled 时所有按钮不可点击且不触发 onChange', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Pagination page={1} total={30} pageSize={10} disabled onChange={onChange} />);

    const page2 = screen.getByRole('button', { name: '第 2 页' });
    expect(page2).toBeDisabled();
    expect(screen.getByRole('button', { name: '下一页' })).toBeDisabled();

    await user.click(page2);

    expect(onChange).not.toHaveBeenCalled();
  });
});
