// Spinner 组件测试：验证 role=status、aria-label、sr-only 文案与自定义 label。
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Spinner } from '../../components/Spinner/Spinner';

describe('Spinner', () => {
  it('渲染 role=status 且默认可访问名称为「加载中」', () => {
    render(<Spinner />);

    const status = screen.getByRole('status', { name: '加载中' });
    expect(status).toBeInTheDocument();
    expect(status).toHaveAttribute('aria-label', '加载中');
  });

  it('渲染 sr-only 文案，与 aria-label 一致', () => {
    render(<Spinner label="正在提交" />);

    expect(screen.getByRole('status', { name: '正在提交' })).toBeInTheDocument();
    expect(screen.getByText('正在提交')).toBeInTheDocument();
  });
});
