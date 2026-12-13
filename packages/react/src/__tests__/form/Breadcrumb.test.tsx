// Breadcrumb 组件测试：验证最后一项 aria-current、separator aria-hidden、链接渲染，
// 以及 maxItems 折叠、无 href 按钮渲染、onClick、默认参数与属性透传等分支。
import { describe, it, expect, vi } from 'vitest';
import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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

  // ─── 分支覆盖补充 ───────────────────────────────────────────────
  // 以下用例针对 Breadcrumb.tsx 中 maxItems 折叠、无 href 按钮渲染、onClick、
  // 默认参数与属性透传等其余分支（覆盖率报告中 Breadcrumb 分支曾为 46.15%，全场最低）。

  it('maxItems 溢出时保留首尾、中间折叠并标注省略项数', () => {
    const many = [
      { label: '首页', href: '/' },
      { label: '一级', href: '/a' },
      { label: '二级', href: '/b' },
      { label: '三级', href: '/c' },
      { label: '详情' }
    ];
    render(<Breadcrumb items={many} maxItems={3} />);

    expect(screen.getByText('省略了 3 项')).toBeInTheDocument();
    expect(screen.getByText('…')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByRole('link', { name: '首页' })).toHaveAttribute('href', '/');
    expect(screen.getByText('详情')).toHaveAttribute('aria-current', 'page');
    expect(screen.queryByRole('link', { name: '二级' })).not.toBeInTheDocument();
    expect(screen.queryByText('三级')).not.toBeInTheDocument();
    // 3 个显示项：首页、省略号（无分隔符）、详情（末项无分隔符）→ 仅 1 个分隔符。
    expect(screen.getAllByText('/')).toHaveLength(1);
  });

  it('maxItems=1 时只渲染最后一项且无分隔符与省略号', () => {
    render(<Breadcrumb items={items} maxItems={1} />);

    expect(screen.getByText('商品详情')).toHaveAttribute('aria-current', 'page');
    expect(screen.queryByRole('link', { name: '首页' })).not.toBeInTheDocument();
    expect(screen.queryByText('…')).not.toBeInTheDocument();
    expect(screen.queryByText('/')).not.toBeInTheDocument();
  });

  it('maxItems 未触发溢出时走全量渲染分支', () => {
    const { rerender } = render(<Breadcrumb items={items} maxItems={5} />);
    expect(screen.getAllByRole('link')).toHaveLength(2);
    expect(screen.queryByText('…')).not.toBeInTheDocument();

    // maxItems < 2 同样不折叠。
    rerender(<Breadcrumb items={items} maxItems={0} />);
    expect(screen.getAllByRole('link')).toHaveLength(2);

    // 单项列表下 maxItems=1 不进入折叠分支。
    rerender(<Breadcrumb items={[{ label: '唯一项' }]} maxItems={1} />);
    expect(screen.getByText('唯一项')).toHaveAttribute('aria-current', 'page');
    expect(screen.queryByText('…')).not.toBeInTheDocument();
  });

  it('无 href 且非末项时渲染为 button 并触发 onClick', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Breadcrumb items={[{ label: '可点击', onClick }, { label: '末尾' }]} />);

    const button = screen.getByRole('button', { name: '可点击' });
    expect(button).toHaveAttribute('type', 'button');
    await user.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('链接项携带的 onClick 在点击时触发', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Breadcrumb items={[{ label: '首页', href: '/', onClick }, { label: '详情' }]} />);

    await user.click(screen.getByRole('link', { name: '首页' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('className / forwardRef / rest 属性透传到 nav', () => {
    const ref = createRef<HTMLElement>();
    render(
      <Breadcrumb ref={ref} items={items} className="my-crumb" data-testid="crumb" title="路径导航" />
    );

    const nav = screen.getByRole('navigation', { name: '面包屑' });
    expect(nav).toHaveAttribute('data-testid', 'crumb');
    expect(nav).toHaveAttribute('title', '路径导航');
    expect(nav.className).toContain('my-crumb');
    expect(ref.current).toBe(nav);
  });

  it('ReactNode 类型的 separator 与 label 正常渲染', () => {
    render(
      <Breadcrumb
        items={[{ label: <span>首页</span>, href: '/' }, { label: <strong>详情</strong> }]}
        separator={<span aria-hidden="true">›</span>}
      />
    );

    expect(screen.getAllByText('›')).toHaveLength(1);
    expect(screen.getByText('详情').parentElement).toHaveAttribute('aria-current', 'page');
  });
});
