// Button 组件测试：渲染结构、交互、属性透传与分支覆盖。
// 原有 3 个用例仅走「全默认属性 + 纯文本」一条路径；本轮补齐
// iconLeft / iconRight / isIconOnly / variant / size / fullWidth / className /
// type / ref / rest 的未覆盖分支（覆盖率报告中 Button 分支曾为 16.66%）。
import { describe, it, expect, vi } from 'vitest';
import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from '../../components/Button/Button';

describe('Button', () => {
  it('渲染 children 文本', () => {
    render(<Button>保存</Button>);

    expect(screen.getByRole('button', { name: '保存' })).toBeInTheDocument();
    expect(screen.getByText('保存')).toBeInTheDocument();
  });

  it('点击时触发 onClick', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Button onClick={onClick}>提交</Button>);

    await user.click(screen.getByRole('button', { name: '提交' }));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('disabled 时不可点击且不触发 onClick', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        提交
      </Button>
    );

    const button = screen.getByRole('button', { name: '提交' });
    expect(button).toBeDisabled();

    await user.click(button);

    expect(onClick).not.toHaveBeenCalled();
  });

  // ─── 分支覆盖补充 ───────────────────────────────────────────────
  // 以下用例针对 Button.tsx 中默认参数、短路渲染与属性透传的其余分支。

  it('显式 variant / size / fullWidth / className 合并到根元素 class', () => {
    render(
      <Button variant="critical-secondary" size="lg" fullWidth className="my-cta">
        删除
      </Button>
    );

    const button = screen.getByRole('button', { name: '删除' });
    expect(button.className).toContain('variant-critical-secondary');
    expect(button.className).toContain('size-lg');
    expect(button.className).toContain('fullWidth');
    expect(button.className).toContain('my-cta');
  });

  it('自定义 type 与 rest 属性透传到原生 button', () => {
    render(
      <Button type="submit" name="save" data-testid="cta" aria-label="保存表单">
        保存
      </Button>
    );

    const button = screen.getByRole('button', { name: '保存表单' });
    expect(button).toHaveAttribute('type', 'submit');
    expect(button).toHaveAttribute('name', 'save');
    expect(button).toHaveAttribute('data-testid', 'cta');
  });

  it('默认 type 为 button 且 forwardRef 指向原生 button 元素', () => {
    const ref = createRef<HTMLButtonElement>();
    render(<Button ref={ref}>保存</Button>);

    expect(screen.getByRole('button', { name: '保存' })).toHaveAttribute('type', 'button');
    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
    expect(ref.current?.tagName).toBe('BUTTON');
  });

  it('仅 iconLeft 且无 children 时渲染为图标按钮', () => {
    render(<Button iconLeft={<svg data-testid="icon-left" />} aria-label="添加" />);

    const button = screen.getByRole('button', { name: '添加' });
    expect(screen.getByTestId('icon-left')).toBeInTheDocument();
    expect(button.querySelector('[aria-hidden="true"]')).toBeInTheDocument();
    // 只有图标包裹层一个 span，不渲染 label
    expect(button.querySelectorAll('span')).toHaveLength(1);
  });

  it('仅 iconRight 且无 children 时渲染右侧图标', () => {
    render(<Button iconRight={<svg data-testid="icon-right" />} aria-label="下一步" />);

    const button = screen.getByRole('button', { name: '下一步' });
    expect(screen.getByTestId('icon-right')).toBeInTheDocument();
    expect(button.querySelector('[aria-hidden="true"]')).toBeInTheDocument();
    expect(button.querySelectorAll('span')).toHaveLength(1);
  });

  it('children 与左右图标共存时渲染 label 且不加 iconOnly', () => {
    render(
      <Button
        iconLeft={<svg data-testid="icon-left" />}
        iconRight={<svg data-testid="icon-right" />}
      >
        下载
      </Button>
    );

    const button = screen.getByRole('button', { name: '下载' });
    expect(screen.getByText('下载')).toBeInTheDocument();
    expect(screen.getByTestId('icon-left')).toBeInTheDocument();
    expect(screen.getByTestId('icon-right')).toBeInTheDocument();
    // 左图标包裹层 + label + 右图标包裹层
    expect(button.querySelectorAll('span')).toHaveLength(3);
    expect(button.className).not.toContain('iconOnly');
  });

  it('无 children 且无图标时不渲染任何内层 span', () => {
    render(<Button aria-label="空按钮" />);

    const button = screen.getByRole('button', { name: '空按钮' });
    expect(button.querySelectorAll('span')).toHaveLength(0);
    expect(button.className).not.toContain('iconOnly');
  });
});
