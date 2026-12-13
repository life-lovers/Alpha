// Skeleton 组件测试：验证 aria-hidden、text 变体按 lines 渲染行数、variant class 与 circle 变体尺寸。
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { Skeleton } from '../../components/Skeleton/Skeleton';

describe('Skeleton', () => {
  it('根节点对辅助技术隐藏（aria-hidden=true）', () => {
    const { container } = render(<Skeleton />);

    expect(container.firstChild).toHaveAttribute('aria-hidden', 'true');
  });

  it('text 变体按 lines 渲染对应行数', () => {
    const { container } = render(<Skeleton variant="text" lines={4} />);

    expect((container.firstChild as HTMLElement).children).toHaveLength(4);
  });

  it('text 变体应用 variant-text class', () => {
    const { container } = render(<Skeleton variant="text" />);

    expect((container.firstChild as HTMLElement).className).toContain('variant-text');
  });

  it('circle 变体无子行，应用 variant-circle class 与 circleSize 尺寸', () => {
    const { container } = render(<Skeleton variant="circle" circleSize={40} />);

    const circle = container.firstChild as HTMLElement;
    expect(circle.children).toHaveLength(0);
    expect(circle.className).toContain('variant-circle');
    expect(circle).toHaveStyle({ width: '40px', height: '40px' });
  });
});
