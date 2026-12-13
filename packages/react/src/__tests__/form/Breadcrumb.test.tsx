// Breadcrumb 组件测试：验证最后一项 aria-current、separator aria-hidden、链接渲染。
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Breadcrumb } from '../../components/Breadcrumb/Breadcrumb';

const items = [
  { label: '首页', href: '/' },
  { label: '商品列表', href: '/products' },
  { label: '商品详情' }
];

describe('Breadcrumb', () => {
  it('最后一项带 aria-current="page"', () => {
    render(<Breadcrumb items={items} />);

    expect(screen.getByText('商品详情')).toHaveAttribute('aria-current', 'page');
  });

  it('非最后一项渲染为链接并带 href', () => {
    render(<Breadcrumb items={items} />);

    const home = screen.getByRole('link', { name: '首页' });
    expect(home).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: '商品列表' })).toHaveAttribute('href', '/products');
    // 最后一项是 span，不应是链接。
    expect(screen.queryByRole('link', { name: '商品详情' })).not.toBeInTheDocument();
  });

  it('分隔符 aria-hidden="true"', () => {
    render(<Breadcrumb items={items} />);

    const separators = screen.getAllByText('/');
    expect(separators).toHaveLength(2);
    separators.forEach((separator) => {
      expect(separator).toHaveAttribute('aria-hidden', 'true');
    });
  });

  it('自定义 separator 同样 aria-hidden', () => {
    render(<Breadcrumb items={items} separator=">" />);

    const separators = screen.getAllByText('>');
    expect(separators).toHaveLength(2);
    expect(separators[0]).toHaveAttribute('aria-hidden', 'true');
  });
});
