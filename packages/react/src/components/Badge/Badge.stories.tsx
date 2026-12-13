import type { Meta, StoryObj } from '@storybook/react';
import { Badge } from './Badge';

const meta: Meta<typeof Badge> = {
  title: '组件/Badge',
  component: Badge,
  tags: ['autodocs'],
  args: {
    variant: 'neutral',
    dot: false,
    children: '状态'
  },
  argTypes: {
    variant: {
      control: 'select',
      options: ['neutral', 'primary', 'success', 'warning', 'critical', 'info']
    },
    dot: { control: 'boolean' }
  },
  parameters: {
    docs: {
      description: {
        component:
          '短状态标签，提供 6 种语义变体。颜色来自 ' +
          '`container-status-*-tint` + `text-*` token，因此自动跟随 light/dark 主题。'
      }
    }
  }
};

export default meta;
type Story = StoryObj<typeof Badge>;

export const Neutral: Story = { args: { children: '草稿' } };
export const Primary: Story = { args: { variant: 'primary', children: '启用' } };
export const Success: Story = { args: { variant: 'success', children: '已完成' } };
export const Warning: Story = { args: { variant: 'warning', children: '待处理' } };
export const Critical: Story = { args: { variant: 'critical', children: '失败' } };
export const Info: Story = { args: { variant: 'info', children: '审核中' } };
export const WithDot: Story = { args: { variant: 'success', dot: true, children: '在线' } };

const variants = ['neutral', 'primary', 'success', 'warning', 'critical', 'info'] as const;

export const TodasAsVariantes: Story = {
  parameters: {
    layout: 'padded',
    docs: { description: { story: '**6 种**语义变体。可在工具栏切换主题。' } }
  },
  render: () => (
    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
      {variants.map((variant) => (
        <Badge key={variant} variant={variant} dot>
          {variant}
        </Badge>
      ))}
    </div>
  )
};
