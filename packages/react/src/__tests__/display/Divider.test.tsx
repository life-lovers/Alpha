// Divider 组件测试：验证 role=separator、aria-orientation、label 显示并作为可访问名称、垂直方向不渲染 label。
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Divider } from '../../components/Divider/Divider';

describe('Divider', () => {
  it('默认渲染水平 separator', () => {
    render(<Divider />);

    expect(screen.getByRole('separator')).toHaveAttribute('aria-orientation', 'horizontal');
  });

  it('label 显示为文本并作为可访问名称', () => {
    render(<Divider label="或" />);

    expect(screen.getByText('或')).toBeInTheDocument();
    expect(screen.getByRole('separator', { name: '或' })).toBeInTheDocument();
  });

  it('vertical 时 aria-orientation=vertical 且不渲染 label', () => {
    render(
      <Divider orientation="vertical" label="或">
        或
      </Divider>
    );

    expect(screen.getByRole('separator')).toHaveAttribute('aria-orientation', 'vertical');
    expect(screen.queryByText('或')).not.toBeInTheDocument();
  });
});
