// Slider 组件测试：验证原生 role=slider、aria-valuetext（含单位）、值变化触发 onChange。
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Slider } from '../../components/Slider/Slider';

describe('Slider', () => {
  it('渲染为原生 range 的 role=slider 并关联 label', () => {
    render(<Slider label="音量" defaultValue={30} unit="%" />);

    const slider = screen.getByRole('slider', { name: '音量' });
    expect(slider).toHaveAttribute('type', 'range');
    expect(slider).toHaveAttribute('min', '0');
    expect(slider).toHaveAttribute('max', '100');
  });

  it('aria-valuetext 带单位并展示当前值', () => {
    render(<Slider label="音量" defaultValue={30} unit="%" showValue />);

    expect(screen.getByRole('slider', { name: '音量' })).toHaveAttribute('aria-valuetext', '30%');
    expect(screen.getByText('30%')).toBeInTheDocument();
  });

  it('值变化时触发 onChange 并更新 aria-valuetext（非受控）', () => {
    const onChange = vi.fn();
    render(<Slider label="音量" defaultValue={30} unit="%" onChange={onChange} />);

    const slider = screen.getByRole('slider', { name: '音量' });
    fireEvent.change(slider, { target: { value: '70' } });

    expect(onChange).toHaveBeenCalled();
    expect(slider).toHaveAttribute('aria-valuetext', '70%');
  });
});
