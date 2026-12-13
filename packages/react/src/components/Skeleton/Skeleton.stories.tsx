import type { Meta, StoryObj } from '@storybook/react';
import { Skeleton } from './Skeleton';

const meta: Meta<typeof Skeleton> = {
  title: '组件/Skeleton',
  component: Skeleton,
  tags: ['autodocs'],
  args: {
    variant: 'text',
    width: 320,
    lines: 3,
    animated: true
  },
  argTypes: {
    variant: { control: 'radio', options: ['text', 'rect', 'circle'] },
    width: { control: 'text' },
    height: { control: 'text' },
    lines: { control: { type: 'number', min: 1, max: 10, step: 1 } },
    animated: { control: 'boolean' },
    circleSize: { control: 'text' }
  },
  parameters: {
    docs: {
      description: {
        component:
          '骨架屏 `Skeleton`，用于内容加载期间的视觉占位。' +
          '提供 text / rect / circle 三种形态，text 支持多行且末行收窄到 60%。' +
          '纯视觉元素通过 `aria-hidden="true"` 对辅助技术隐藏；' +
          '外层容器可加 `aria-busy="true"` 表明区域正在加载。' +
          '偏好降低动态效果时自动停止脉冲动画。'
      }
    }
  }
};

export default meta;
type Story = StoryObj<typeof Skeleton>;

/* ---------------- 单个变体 ---------------- */

export const Text: Story = {
  args: { variant: 'text' },
  parameters: {
    docs: { description: { story: '文本骨架，默认 3 行，末行收窄模拟自然段落。' } }
  }
};

export const Rect: Story = {
  args: { variant: 'rect', width: 240, height: 80 },
  parameters: {
    docs: { description: { story: '矩形骨架，适合图片、卡片等块级占位。' } }
  }
};

export const Circle: Story = {
  args: { variant: 'circle', circleSize: 48 },
  parameters: {
    docs: { description: { story: '圆形骨架，适合头像等圆形占位，直径由 circleSize 指定。' } }
  }
};

export const MultiLines: Story = {
  args: { variant: 'text', lines: 5, width: 360 },
  parameters: {
    docs: { description: { story: '文本多行示例，通过 lines 指定 5 行。' } }
  }
};

export const NoAnimation: Story = {
  args: { variant: 'text', animated: false },
  parameters: {
    docs: { description: { story: '关闭脉冲动画的静态占位，适合对动画敏感的场景。' } }
  }
};

/* ---------------- 完整矩阵 ---------------- */

const variants = [
  { value: 'text', label: '文本' },
  { value: 'rect', label: '矩形' },
  { value: 'circle', label: '圆形' }
] as const;

export const FullMatrix: Story = {
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        story:
          '**全部 3 种形态 × 动画/静态**的矩阵，并演示外层 `aria-busy` 容器的用法。' +
          '切换主题查看语义 token 的自动适配。'
      }
    }
  },
  render: () => (
    <div style={{ display: 'grid', gap: 24 }}>
      <div style={{ display: 'grid', gap: 8 }}>
        <strong style={{ fontSize: 14 }}>加载中的用户信息卡片（aria-busy）</strong>
        <div
          aria-busy="true"
          style={{
            display: 'flex',
            gap: 12,
            alignItems: 'center',
            padding: 16,
            border: '1px solid var(--border-default)',
            borderRadius: 8
          }}
        >
          <Skeleton variant="circle" circleSize={48} />
          <div style={{ display: 'grid', gap: 8, flex: 1 }}>
            <Skeleton variant="text" lines={2} />
          </div>
        </div>
      </div>
      {variants.map((variant) => (
        <div key={variant.value} style={{ display: 'grid', gap: 10 }}>
          <strong style={{ fontSize: 14 }}>{variant.label}</strong>
          <div style={{ display: 'flex', gap: 20, alignItems: 'center', flexWrap: 'wrap' }}>
            <Skeleton variant={variant.value} animated />
            <Skeleton variant={variant.value} animated={false} />
          </div>
        </div>
      ))}
    </div>
  )
};
