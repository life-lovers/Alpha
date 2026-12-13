import type { Meta, StoryObj } from '@storybook/react';
import { Input } from './Input';

const SearchIcon = (
  <svg viewBox="0 0 24 24" fill="none" width="100%" height="100%" aria-hidden="true">
    <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
    <path d="M20 20l-4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const meta: Meta<typeof Input> = {
  title: '组件/Input',
  component: Input,
  tags: ['autodocs'],
  args: {
    label: '邮箱',
    placeholder: 'name@example.com',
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
          '带 `label`、`helperText`、错误状态和图标的文本输入框。' +
          '仅使用语义 token —— 用工具栏切换 light/dark 主题。' +
          '无障碍：`label` 通过 `htmlFor` 关联，`aria-invalid` 与 `aria-describedby` 自动设置。'
      }
    }
  }
};

export default meta;
type Story = StoryObj<typeof Input>;

export const Default: Story = {};
export const Filled: Story = { args: { variant: 'filled' } };
export const WithHelperText: Story = {
  args: { helperText: '你的邮箱仅用于联系，不会公开。' }
};
export const WithError: Story = {
  args: { error: true, helperText: '请输入有效的邮箱地址。', defaultValue: 'invalid-email' }
};
export const Disabled: Story = { args: { disabled: true, defaultValue: 'locked@example.com' } };
export const WithIcon: Story = {
  args: { label: '搜索', placeholder: '请输入关键词...', iconLeft: SearchIcon }
};
export const FullWidth: Story = {
  args: { fullWidth: true, placeholder: '撑满宽度' },
  parameters: { layout: 'padded' }
};

const sizes = ['sm', 'md', 'lg'] as const;

export const TodasAsVariantes: Story = {
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        story: '**2 种变体 × 3 种尺寸**的矩阵，外加 error/disabled 状态。可在工具栏切换主题。'
      }
    }
  },
  render: () => (
    <div style={{ display: 'grid', gap: 28, width: 320 }}>
      {(['default', 'filled'] as const).map((variant) => (
        <div key={variant} style={{ display: 'grid', gap: 12 }}>
          <strong style={{ fontSize: 14, textTransform: 'capitalize' }}>{variant}</strong>
          {sizes.map((size) => (
            <Input key={size} variant={variant} size={size} label={`尺寸 ${size}`} placeholder={`输入框 ${size}`} />
          ))}
          <Input variant={variant} label="错误状态" error helperText="此项为必填" />
          <Input variant={variant} label="禁用状态" disabled defaultValue="不可编辑" />
          <Input variant={variant} label="搜索" iconLeft={SearchIcon} placeholder="请输入关键词..." />
        </div>
      ))}
    </div>
  )
};
