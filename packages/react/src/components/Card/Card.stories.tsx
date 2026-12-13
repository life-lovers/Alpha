import type { Meta, StoryObj } from '@storybook/react';
import { Card } from './Card';

const meta: Meta<typeof Card> = {
  title: '组件/Card',
  component: Card,
  tags: ['autodocs'],
  args: {
    variant: 'outlined',
    padding: 'md',
    interactive: false
  },
  argTypes: {
    variant: { control: 'select', options: ['outlined', 'elevated', 'filled'] },
    padding: { control: 'select', options: ['none', 'sm', 'md', 'lg'] },
    interactive: { control: 'boolean' },
    onClick: { action: 'clicked' }
  },
  parameters: {
    docs: {
      description: {
        component:
          '内容容器，提供 3 种变体（outlined / elevated / filled）以及 `header`/`footer` 插槽。' +
          '开启 `interactive` 后成为可点击目标，并支持键盘操作（Enter/空格）。可在工具栏切换主题。'
      }
    }
  }
};

export default meta;
type Story = StoryObj<typeof Card>;

export const Outlined: Story = {
  args: { header: '卡片标题', children: '卡片主体内容，这里是一段示例文字。' }
};
export const Elevated: Story = {
  args: { variant: 'elevated', header: 'Elevated 卡片', children: '在背景上呈现细微阴影。' }
};
export const Filled: Story = {
  args: { variant: 'filled', header: '填充卡片', children: '使用中性 container 作为填充背景。' }
};
export const WithFooter: Story = {
  args: {
    header: '账户概览',
    children: '可用余额：¥1,240.00',
    footer: '2 分钟前更新'
  }
};
export const Interactive: Story = {
  args: {
    interactive: true,
    variant: 'elevated',
    header: '点我试试',
    children: '把鼠标移上来，或按 Enter —— 体验无障碍焦点状态。'
  },
  parameters: { layout: 'padded' }
};

const variants = ['outlined', 'elevated', 'filled'] as const;

export const TodasAsVariantes: Story = {
  parameters: {
    layout: 'padded',
    docs: {
      description: { story: '**3 种变体**并排展示，均带 header/footer。可在工具栏切换主题。' }
    }
  },
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 16 }}>
      {variants.map((variant) => (
        <Card key={variant} variant={variant} header={variant} footer="页脚">
          卡片 {variant} 的内容。
        </Card>
      ))}
    </div>
  )
};
