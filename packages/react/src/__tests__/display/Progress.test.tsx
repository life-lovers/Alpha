// Progress 组件测试：验证 role=progressbar、aria 数值属性、label 经 aria-labelledby 关联、showValue 百分比显示。
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Progress } from '../../components/Progress/Progress';

describe('Progress', () => {
  it('渲染 progressbar 及 aria-valuenow/valuemin/valuemax', () => {
    render(<Progress value={40} max={200} />);

    const bar = screen.getByRole('progressbar');
    expect(bar).toBeInTheDocument();
    expect(bar).toHaveAttribute('aria-valuenow', '40');
    expect(bar).toHaveAttribute('aria-valuemin', '0');
    expect(bar).toHaveAttribute('aria-valuemax', '200');
  });

  it('label 经 aria-labelledby 关联为可访问名称', () => {
    render(<Progress value={50} label="下载进度" />);

    expect(screen.getByRole('progressbar', { name: '下载进度' })).toBeInTheDocument();
    expect(screen.getByText('下载进度')).toBeInTheDocument();
  });

  it('showValue 时显示百分比文案', () => {
    render(<Progress value={25} showValue />);

    expect(screen.getByText('25%')).toBeInTheDocument();
  });

  it('value 超出范围时夹紧到 [0, max]', () => {
    render(<Progress value={150} max={100} showValue />);

    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100');
    expect(screen.getByText('100%')).toBeInTheDocument();
  });
});
