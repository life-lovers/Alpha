// Tooltip 组件测试：验证 children 渲染、role=tooltip 静态存在、aria-describedby 关联、disabled 时不渲染。
// 说明：气泡显隐由 CSS transition-delay 控制，源码无 JS hover 逻辑；jsdom 不验证视觉显隐，故只覆盖静态渲染与无障碍关联。
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Tooltip } from '../../components/Tooltip/Tooltip';

describe('Tooltip', () => {
  it('渲染触发元素 children', () => {
    render(
      <Tooltip content="提示内容">
        <button>触发按钮</button>
      </Tooltip>
    );

    expect(screen.getByRole('button', { name: '触发按钮' })).toBeInTheDocument();
  });

  it('静态渲染 role=tooltip 的气泡及内容', () => {
    render(
      <Tooltip content="提示内容">
        <button>触发按钮</button>
      </Tooltip>
    );

    expect(screen.getByRole('tooltip')).toBeInTheDocument();
    expect(screen.getByText('提示内容')).toBeInTheDocument();
  });

  it('根元素通过 aria-describedby 关联 tooltip', () => {
    render(
      <Tooltip content="提示内容">
        <button>触发按钮</button>
      </Tooltip>
    );

    const tooltip = screen.getByRole('tooltip');
    expect(tooltip.parentElement).toHaveAttribute('aria-describedby', tooltip.id);
  });

  it('disabled 时不渲染 tooltip 且根元素无 aria-describedby', () => {
    render(
      <Tooltip content="提示内容" disabled>
        <button>触发按钮</button>
      </Tooltip>
    );

    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: '触发按钮' }).parentElement).not.toHaveAttribute(
      'aria-describedby'
    );
  });
});
