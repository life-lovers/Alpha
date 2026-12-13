// Badge 组件测试：验证 children 渲染、variant class、dot 装饰标记，以及辅助函数 getBadgeVariantLabel 的返回值。
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Badge, getBadgeVariantLabel } from '../../components/Badge/Badge';

describe('Badge', () => {
  it('渲染 children 文本', () => {
    render(<Badge>新功能</Badge>);

    expect(screen.getByText('新功能')).toBeInTheDocument();
  });

  it('按 variant 应用对应 class', () => {
    render(<Badge variant="success">成功</Badge>);

    // CSS Modules 在测试环境下类名含 variant-success 片段
    expect(screen.getByText('成功').className).toContain('variant-success');
  });

  it('dot 时渲染 aria-hidden 的装饰标记', () => {
    const { container } = render(<Badge dot>未读</Badge>);

    expect(container.querySelector('[aria-hidden="true"]')).toBeInTheDocument();
    expect(screen.getByText('未读')).toBeInTheDocument();
  });

  it('getBadgeVariantLabel 返回每种变体的可读标签', () => {
    expect(getBadgeVariantLabel('neutral')).toBe('中性');
    expect(getBadgeVariantLabel('primary')).toBe('主要');
    expect(getBadgeVariantLabel('success')).toBe('成功');
    expect(getBadgeVariantLabel('warning')).toBe('注意');
    expect(getBadgeVariantLabel('critical')).toBe('严重');
    expect(getBadgeVariantLabel('info')).toBe('信息');
  });
});
