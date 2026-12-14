// Input 组件测试：验证 label 关联、error 时 aria-invalid、输入触发 onChange，
// 以及 iconLeft / iconRight / helperText / variant / size / id / forwardRef / rest 透传等分支。
import { describe, it, expect, vi } from 'vitest';
import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Input } from '../../components/Input/Input';

describe('Input', () => {
  it('label 与输入框正确关联（getByLabelText 可查到）', () => {
    render(<Input label="用户名" placeholder="请输入用户名" />);

    const input = screen.getByLabelText('用户名');
    expect(input).toBeInTheDocument();
    expect(input).toHaveAttribute('placeholder', '请输入用户名');
  });

  it('error 时设置 aria-invalid 并展示 helperText', () => {
    render(<Input label="邮箱" error helperText="邮箱格式不正确" />);

    expect(screen.getByLabelText('邮箱')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText('邮箱格式不正确')).toBeInTheDocument();
  });

  it('非 error 时不设置 aria-invalid', () => {
    render(<Input label="昵称" />);

    expect(screen.getByLabelText('昵称')).not.toHaveAttribute('aria-invalid');
  });

  it('输入内容触发 onChange 并更新值', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Input label="用户名" onChange={onChange} />);

    const input = screen.getByLabelText('用户名') as HTMLInputElement;
    await user.type(input, 'alpha');

    expect(onChange).toHaveBeenCalled();
    expect(input).toHaveValue('alpha');
  });

  // ─── 分支覆盖补充 ───────────────────────────────────────────────
  // 以下用例针对 Input.tsx 中图标短路渲染、默认参数、三元与属性透传的其余分支
  // （覆盖率报告中 Input 分支曾为 53.33%，全场最低）。

  it('helperText 与 aria-describedby 关联，非 error 时无错误样式', () => {
    render(<Input label="手机号" helperText="用于接收验证码" />);

    const input = screen.getByLabelText('手机号');
    const helper = screen.getByText('用于接收验证码');
    expect(input).toHaveAttribute('aria-describedby', helper.id);
    expect(helper.className).not.toContain('helperError');
    expect(input).not.toHaveAttribute('aria-invalid');
  });

  it('iconLeft 与 iconRight 渲染为 aria-hidden 装饰并带定位类名', () => {
    render(
      <Input
        label="搜索"
        iconLeft={<svg data-testid="icon-left" />}
        iconRight={<svg data-testid="icon-right" />}
      />
    );

    const input = screen.getByLabelText('搜索');
    expect(input.className).toContain('hasIconLeft');
    expect(input.className).toContain('hasIconRight');
    expect(screen.getByTestId('icon-left').parentElement).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByTestId('icon-right').parentElement).toHaveAttribute('aria-hidden', 'true');
  });

  it('显式 variant / size / fullWidth / className 与 disabled 生效', () => {
    const { container } = render(
      <Input label="自定义" variant="filled" size="lg" fullWidth className="my-input" disabled />
    );

    const input = screen.getByLabelText('自定义');
    expect(input.className).toContain('variant-filled');
    expect(input.className).toContain('size-lg');
    expect(input.className).toContain('disabled');
    expect(input.className).toContain('my-input');
    expect(input).toBeDisabled();
    expect((container.firstChild as HTMLElement).className).toContain('fullWidth');
  });

  it('自定义 id、forwardRef 与 rest 原生属性透传', () => {
    const ref = createRef<HTMLInputElement>();
    render(
      <Input
        ref={ref}
        id="user-name"
        label="用户名"
        name="username"
        maxLength={20}
        data-testid="name-input"
      />
    );

    const input = screen.getByTestId('name-input');
    expect(input.id).toBe('user-name');
    expect(input).toHaveAttribute('name', 'username');
    expect(input).toHaveAttribute('maxlength', '20');
    expect(ref.current).toBe(input);
    expect(screen.getByLabelText('用户名')).toBe(input);
  });

  it('未传 id 时用 useId 生成稳定 id 并关联 label', () => {
    render(<Input label="自动生成 id" />);

    const input = screen.getByLabelText('自动生成 id');
    expect(input.id).toBeTruthy();
    expect(screen.getByText('自动生成 id')).toHaveAttribute('for', input.id);
  });

  it('无 helperText 时沿用 rest 传入的 aria-describedby', () => {
    render(<Input label="外部描述" aria-describedby="external-hint" />);

    expect(screen.getByLabelText('外部描述')).toHaveAttribute('aria-describedby', 'external-hint');
  });

  it('无 label 时可用 aria-label 提供可访问名并支持 defaultValue', () => {
    const { container } = render(<Input aria-label="纯输入框" defaultValue="alpha" />);

    const input = screen.getByRole('textbox', { name: '纯输入框' });
    expect(input).toHaveValue('alpha');
    expect(container.querySelector('label')).toBeNull();
  });
});
