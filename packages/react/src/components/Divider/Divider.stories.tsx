import type { Meta, StoryObj } from '@storybook/react';
import { Divider } from './Divider';

const meta: Meta<typeof Divider> = {
  title: '组件/Divider',
  component: Divider,
  tags: ['autodocs'],
  args: {
    orientation: 'horizontal',
    spacing: 'md',
    dashed: false
  },
  argTypes: {
    orientation: { control: 'radio', options: ['horizontal', 'vertical'] },
    spacing: { control: 'radio', options: ['sm', 'md', 'lg'] },
    dashed: { control: 'boolean' },
    label: { control: 'text' }
  },
  parameters: {
    docs: {
      description: {
        component:
          '分割线，支持水平/垂直两个方向、文字标签（线在文字两侧）、' +
          '3 档间距与虚线样式。线色与文字颜色均取自语义 token，' +
          '可在工具栏切换 light/dark 主题。垂直方向请通过 style 设置高度。'
      }
    }
  }
};

export default meta;
type Story = StoryObj<typeof Divider>;

/* ---------------- 单个变体 ---------------- */

export const Horizontal: Story = {};

export const WithLabel: Story = {
  args: { label: '或者' }
};

export const Vertical: Story = {
  args: { orientation: 'vertical' },
  render: (args) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
      <span>张伟</span>
      <Divider {...args} style={{ height: 48 }} />
      <span>李娜</span>
    </div>
  )
};

export const Dashed: Story = {
  args: { dashed: true, label: '虚线分隔' }
};

/* ---------------- 完整矩阵 ---------------- */

const spacings = ['sm', 'md', 'lg'] as const;

export const Matrix: Story = {
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        story:
          '**2 种方向 × 3 种间距 × 实线/虚线**的完整矩阵，' +
          '并展示带文字标签的水平分割线。切换主题查看颜色如何随语义 token 变化。'
      }
    }
  },
  render: () => (
    <div style={{ display: 'grid', gap: 32 }}>
      <section style={{ display: 'grid', gap: 12 }}>
        <strong style={{ fontSize: 14 }}>水平 · 带标签 · 各间距</strong>
        {spacings.map((spacing) => (
          <div key={spacing}>
            <span style={{ fontSize: 12 }}>{spacing}</span>
            <Divider spacing={spacing} label="分割" />
          </div>
        ))}
        <Divider dashed label="虚线分割" />
      </section>

      <section style={{ display: 'grid', gap: 12 }}>
        <strong style={{ fontSize: 14 }}>垂直 · 各间距（需设置高度）</strong>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {spacings.map((spacing) => (
            <div key={spacing} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 12 }}>{spacing}</span>
              <Divider orientation="vertical" spacing={spacing} style={{ height: 48 }} />
              <span style={{ fontSize: 12 }}>文本</span>
            </div>
          ))}
          <Divider orientation="vertical" dashed style={{ height: 48 }} />
        </div>
      </section>
    </div>
  )
};
