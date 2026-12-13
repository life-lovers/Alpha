// Select 组件测试：验证 options 渲染、选择触发 onChange、placeholder 存在且不可选，
// 以及默认参数、短路渲染、aria 关联与属性透传等分支。
import { describe, it, expect, vi } from 'vitest';
import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Select } from '../../components/Select/Select';

const options = [
  { value: 'apple', label: '苹果' },
  { value: 'banana', label: '香蕉' },
  { value: 'cherry', label: '樱桃', disabled: true }
];

describe('Select', () => {
  it('渲染全部 options（含 placeholder）', () => {
    render(<Select label="水果" options={options} placeholder="请选择水果" />);

    expect(screen.getAllByRole('option')).toHaveLength(4);
    expect(screen.getByRole('option', { name: '苹果' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: '香蕉' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: '樱桃' })).toBeDisabled();
  });

  it('placeholder 作为禁用选项存在', () => {
    render(<Select label="水果" options={options} placeholder="请选择水果" />);

    const placeholder = screen.getByRole('option', { name: '请选择水果' });
    expect(placeholder).toBeInTheDocument();
    expect(placeholder).toBeDisabled();
  });

  it('选择某项触发 onChange 并更新值', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Select label="水果" options={options} placeholder="请选择水果" onChange={onChange} />);

    const select = screen.getByLabelText('水果');
    await user.selectOptions(select, 'banana');

    expect(onChange).toHaveBeenCalled();
    expect(select).toHaveValue('banana');
  });

  // ─── 分支覆盖补充 ───────────────────────────────────────────────
  // 以下用例针对 Select.tsx 中默认参数、短路渲染、三元与属性透传的其余分支
  // （覆盖率报告中 Select 分支曾为 36.36%，全场最低）。

  it('error 与 helperText 关联到 aria-invalid / aria-describedby', () => {
    render(<Select label="水果" options={options} error helperText="请选择有效的水果" />);

    const select = screen.getByLabelText('水果');
    const helper = screen.getByText('请选择有效的水果');
    expect(select).toHaveAttribute('aria-invalid', 'true');
    expect(select).toHaveAttribute('aria-describedby', helper.id);
    expect(helper.className).toContain('helperError');
  });

  it('显式 variant / size / fullWidth / className 与 iconLeft 生效', () => {
    const { container } = render(
      <Select
        label="水果"
        options={options}
        variant="filled"
        size="lg"
        fullWidth
        className="my-select"
        iconLeft={<svg data-testid="icon-left" />}
      />
    );

    const select = screen.getByLabelText('水果');
    expect(select.className).toContain('variant-filled');
    expect(select.className).toContain('size-lg');
    expect(select.className).toContain('hasIconLeft');
    expect(select.className).toContain('my-select');
    expect((container.firstChild as HTMLElement).className).toContain('fullWidth');
    expect(screen.getByTestId('icon-left')).toBeInTheDocument();
    expect(select.parentElement?.querySelector('[aria-hidden="true"]')).toBeInTheDocument();
  });

  it('disabled、无 label、无 placeholder 时只渲染 options 且 select 被禁用', () => {
    const { container } = render(<Select options={options} disabled />);

    const select = container.querySelector('select') as HTMLSelectElement;
    expect(select).toBeDisabled();
    expect(container.querySelector('label')).toBeNull();
    expect(screen.getAllByRole('option')).toHaveLength(3);
    expect(select).not.toHaveAttribute('aria-invalid');
    expect(select).not.toHaveAttribute('aria-describedby');
  });

  it('自定义 id 与 forwardRef 指向原生 select', () => {
    const ref = createRef<HTMLSelectElement>();
    render(<Select id="fruit-select" ref={ref} label="水果" options={options} />);

    const select = screen.getByLabelText('水果');
    expect(select).toHaveAttribute('id', 'fruit-select');
    expect(ref.current).toBeInstanceOf(HTMLSelectElement);
    expect(ref.current?.tagName).toBe('SELECT');
  });

  it('无 helperText 时透传 rest 的 aria-describedby 与其余原生属性', () => {
    render(
      <Select
        label="水果"
        options={options}
        name="fruit"
        aria-describedby="external-hint"
        data-testid="sel"
      />
    );

    const select = screen.getByLabelText('水果');
    expect(select).toHaveAttribute('name', 'fruit');
    expect(select).toHaveAttribute('data-testid', 'sel');
    expect(select).toHaveAttribute('aria-describedby', 'external-hint');
    expect(select).not.toHaveAttribute('aria-invalid');
  });

  it('无 error 时 helperText 不带错误样式且 aria-invalid 缺失', () => {
    render(<Select label="水果" options={options} helperText="可多选" />);

    const select = screen.getByLabelText('水果');
    const helper = screen.getByText('可多选');
    expect(select).toHaveAttribute('aria-describedby', helper.id);
    expect(helper.className).not.toContain('helperError');
    expect(select).not.toHaveAttribute('aria-invalid');
  });

  it('options 为空且不设 placeholder 时不渲染 option', () => {
    const { container } = render(<Select label="水果" options={[]} />);

    const select = screen.getByLabelText('水果');
    expect(screen.queryAllByRole('option')).toHaveLength(0);
    expect(container.querySelectorAll('option')).toHaveLength(0);
    expect((select as HTMLSelectElement).value).toBe('');
  });
});
