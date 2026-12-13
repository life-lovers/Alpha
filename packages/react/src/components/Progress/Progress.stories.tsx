import type { Meta, StoryObj } from '@storybook/react';
import { Progress } from './Progress';

const meta: Meta<typeof Progress> = {
  title: '组件/Progress',
  component: Progress,
  tags: ['autodocs'],
  args: {
    value: 60,
    max: 100,
    variant: 'primary',
    size: 'md',
    showValue: false
  },
  argTypes: {
    value: { control: { type: 'range', min: 0, max: 100, step: 1 } },
    max: { control: 'number' },
    variant: {
      control: 'select',
      options: ['primary', 'success', 'warning', 'critical']
    },
    size: { control: 'radio', options: ['sm', 'md', 'lg'] },
    label: { control: 'text' },
    showValue: { control: 'boolean' }
  },
  parameters: {
    docs: {
      description: {
        component:
          '进度条，4 种语义变体 × 3 种尺寸。轨道使用 `container-neutral-base-default`，' +
          '填充条使用 `container-primary-default` / `container-status-*-default` token。' +
          '内置 `role="progressbar"` 与完整的 `aria-value*` 属性；' +
          '传入 `label` 时通过 `useId` 建立可访问名称关联。'
      }
    }
  }
};

export default meta;
type Story = StoryObj<typeof Progress>;

/* ---------------- 默认 / 单个变体 ---------------- */

export const Default: Story = { args: { value: 60 } };

export const Primary: Story = { args: { variant: 'primary', value: 55 } };
export const Success: Story = { args: { variant: 'success', value: 80 } };
export const Warning: Story = { args: { variant: 'warning', value: 65 } };
export const Critical: Story = { args: { variant: 'critical', value: 35 } };

/* ---------------- 尺寸 ---------------- */

export const Small: Story = { args: { size: 'sm', value: 40 } };
export const Medium: Story = { args: { size: 'md', value: 60 } };
export const Large: Story = { args: { size: 'lg', value: 75 } };

/* ---------------- 标签 / 数值 / 临界值 ---------------- */

export const WithLabel: Story = {
  args: { label: '上传进度', showValue: true, value: 45 }
};

export const NearlyComplete: Story = {
  args: { label: '即将完成', showValue: true, value: 98 }
};

/* ---------------- 完整矩阵 ---------------- */

const variants = ['primary', 'success', 'warning', 'critical'] as const;
const sizes = ['sm', 'md', 'lg'] as const;

const variantLabels: Record<(typeof variants)[number], string> = {
  primary: '主要',
  success: '成功',
  warning: '注意',
  critical: '严重'
};

const sizeLabels: Record<(typeof sizes)[number], string> = {
  sm: '小',
  md: '中',
  lg: '大'
};

export const VariantsMatrix: Story = {
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        story:
          '**4 种语义变体 × 3 种尺寸**的完整矩阵，均带标签与百分比。' +
          '可在工具栏切换 light / dark 主题查看配色变化。'
      }
    }
  },
  render: () => (
    <div style={{ display: 'grid', gap: 24 }}>
      {variants.map((variant) => (
        <div key={variant} style={{ display: 'grid', gap: 10 }}>
          <strong style={{ fontSize: 14 }}>{variantLabels[variant]}</strong>
          {sizes.map((size) => (
            <Progress
              key={size}
              variant={variant}
              size={size}
              value={variant === 'critical' ? 92 : 65}
              label={`尺寸：${sizeLabels[size]}`}
              showValue
            />
          ))}
        </div>
      ))}
    </div>
  )
};
