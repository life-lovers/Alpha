import type { Meta, StoryObj } from '@storybook/react';
import { Select } from './Select';

// 用内联 SVG 做的定位图标 —— 仅用于演示 iconLeft。
// 生产环境请使用图标库（如 lucide-react）或项目自带图标。
const PinIcon = (
  <svg viewBox="0 0 24 24" fill="none" width="100%" height="100%" aria-hidden="true">
    <path
      d="M12 21s-7-6.3-7-11a7 7 0 1114 0c0 4.7-7 11-7 11z"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="12" cy="10" r="2.5" stroke="currentColor" strokeWidth="2" />
  </svg>
);

const options = [
  { value: 'option-1', label: '选项一' },
  { value: 'option-2', label: '选项二' },
  { value: 'option-3', label: '选项三' },
  { value: 'option-4', label: '选项四（已禁用）', disabled: true }
];

const meta: Meta<typeof Select> = {
  title: '组件/Select',
  component: Select,
  tags: ['autodocs'],
  args: {
    label: '所在城市',
    placeholder: '请选择...',
    options,
    variant: 'default',
    size: 'md',
    disabled: false,
    fullWidth: false
  },
  argTypes: {
    variant: { control: 'select', options: ['default', 'filled'] },
    size: { control: 'radio', options: ['sm', 'md', 'lg'] },
    error: { control: 'boolean' },
    onChange: { action: 'changed' }
  },
  parameters: {
    docs: {
      description: {
        component:
          '带 `label`、`helperText`、错误状态和图标的下拉选择器。' +
          '基于原生 `<select>` 保证可访问性，右侧箭头为内联 SVG。' +
          '仅使用语义 token —— 用工具栏切换 light/dark 主题。' +
          '无障碍：`label` 通过 `htmlFor` 关联，`aria-invalid` 与 `aria-describedby` 自动设置。'
      }
    }
  }
};

export default meta;
type Story = StoryObj<typeof Select>;

/* ---------------- 单个变体 ---------------- */

export const Default: Story = {};
export const Filled: Story = { args: { variant: 'filled' } };
export const WithHelperText: Story = {
  args: { helperText: '选择你所在的城市，便于展示本地信息。' }
};
export const WithError: Story = {
  args: { error: true, helperText: '此项为必填，请选择一个选项。' }
};
export const Disabled: Story = { args: { disabled: true, defaultValue: 'option-1' } };
export const WithIcon: Story = {
  args: { label: '目的地', placeholder: '请选择目的地...', iconLeft: PinIcon }
};
export const FullWidth: Story = {
  args: { fullWidth: true, placeholder: '撑满宽度' },
  parameters: { layout: 'padded' }
};

/* ---------------- 完整矩阵 ---------------- */

const sizes = ['sm', 'md', 'lg'] as const;

export const TodasAsVariantes: Story = {
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        story: '**2 种变体 × 3 种尺寸**的矩阵，外加 error/disabled/图标状态。可在工具栏切换主题。'
      }
    }
  },
  render: () => (
    <div style={{ display: 'grid', gap: 28, width: 320 }}>
      {(['default', 'filled'] as const).map((variant) => (
        <div key={variant} style={{ display: 'grid', gap: 12 }}>
          <strong style={{ fontSize: 14, textTransform: 'capitalize' }}>{variant}</strong>
          {sizes.map((size) => (
            <Select
              key={size}
              variant={variant}
              size={size}
              label={`尺寸 ${size}`}
              placeholder={`下拉框 ${size}`}
              options={options}
            />
          ))}
          <Select variant={variant} label="错误状态" error helperText="此项为必填" options={options} />
          <Select variant={variant} label="禁用状态" disabled defaultValue="option-1" options={options} />
          <Select variant={variant} label="带图标" iconLeft={PinIcon} placeholder="请选择目的地..." options={options} />
        </div>
      ))}
    </div>
  )
};
