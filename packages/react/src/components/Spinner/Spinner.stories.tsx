import type { Meta, StoryObj } from '@storybook/react';
import { Spinner } from './Spinner';
import { Button } from '../Button/Button';

const meta: Meta<typeof Spinner> = {
  title: '组件/Spinner',
  component: Spinner,
  tags: ['autodocs'],
  args: {
    size: 'md',
    variant: 'primary',
    label: '加载中'
  },
  argTypes: {
    size: { control: 'radio', options: ['sm', 'md', 'lg'] },
    variant: { control: 'radio', options: ['primary', 'neutral'] },
    label: { control: 'text' }
  },
  parameters: {
    docs: {
      description: {
        component:
          '加载指示器 `Spinner`。旋转圆环用 CSS border 与 `@keyframes spin` 实现，' +
          '上色部分取语义 token。通过 `role="status"`、`aria-label` 与仅屏幕阅读器可见的' +
          '中文文案播报加载状态。在偏好降低动态效果的系统设置下自动停止旋转。'
      }
    }
  }
};

export default meta;
type Story = StoryObj<typeof Spinner>;

/* ---------------- 单个变体 ---------------- */

export const Small: Story = { args: { size: 'sm' } };
export const Medium: Story = { args: { size: 'md' } };
export const Large: Story = { args: { size: 'lg' } };
export const Primary: Story = { args: { variant: 'primary' } };
export const Neutral: Story = { args: { variant: 'neutral' } };

/* ---------------- 场景 ---------------- */

export const InButton: Story = {
  parameters: {
    docs: {
      description: {
        story:
          '嵌在 `Button` 中的加载态示例：左侧为旋转指示器，右侧为文案。' +
          '蓝色按钮配中性环，描边按钮配主色环，保证对比清晰。'
      }
    }
  },
  render: () => (
    <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
      <Button variant="primary" size="md">
        <Spinner size="sm" variant="neutral" label="提交中" />
        提交中
      </Button>
      <Button variant="secondary" size="md">
        <Spinner size="sm" variant="primary" label="提交中" />
        提交中
      </Button>
    </div>
  )
};

/* ---------------- 完整矩阵 ---------------- */

const sizes = [
  { value: 'sm', label: '小' },
  { value: 'md', label: '中' },
  { value: 'lg', label: '大' }
] as const;
const variants = [
  { value: 'primary', label: '主要' },
  { value: 'neutral', label: '中性' }
] as const;

export const FullMatrix: Story = {
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        story:
          '**全部 2 种视觉层级 × 3 种尺寸**的矩阵。' +
          '在工具栏切换 light / dark 主题，查看语义 token 的自动适配。'
      }
    }
  },
  render: () => (
    <div style={{ display: 'grid', gap: 20 }}>
      {variants.map((variant) => (
        <div key={variant.value} style={{ display: 'grid', gap: 10 }}>
          <strong style={{ fontSize: 14 }}>{variant.label}</strong>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
            {sizes.map((size) => (
              <div key={size.value} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Spinner size={size.value} variant={variant.value} label={`加载中 ${size.label}`} />
                <span style={{ fontSize: 12 }}>{size.label}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
};
