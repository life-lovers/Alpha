import type { Meta, StoryObj } from '@storybook/react';
import { Avatar } from './Avatar';

// 演示用图片，来自公共占位图服务。若离线加载失败，组件会自动回退到文字首字母。
const demoImage = 'https://i.pravatar.cc/160?img=12';

const meta: Meta<typeof Avatar> = {
  title: '组件/Avatar',
  component: Avatar,
  tags: ['autodocs'],
  args: {
    name: '张伟',
    size: 'md',
    shape: 'circle'
  },
  argTypes: {
    size: { control: 'radio', options: ['xs', 'sm', 'md', 'lg', 'xl'] },
    status: { control: 'select', options: [undefined, 'online', 'offline', 'busy', 'away'] },
    shape: { control: 'radio', options: ['circle', 'square'] },
    src: { control: 'text' },
    alt: { control: 'text' },
    name: { control: 'text' }
  },
  parameters: {
    docs: {
      description: {
        component:
          '用户头像，支持图片与文字回退（中文名取前两字，英文名取首字母）。' +
          '提供 5 种尺寸、4 种在线状态与圆形/方形两种形状。' +
          '回退背景与状态点颜色均来自语义 token，可在工具栏切换 light/dark 主题。'
      }
    }
  }
};

export default meta;
type Story = StoryObj<typeof Avatar>;

/* ---------------- 单个变体 ---------------- */

export const Image: Story = {
  args: { src: demoImage, name: '李娜', alt: '李娜的头像' }
};

export const FallbackInitials: Story = {
  args: { name: '王小明' }
};

export const SizeXs: Story = { args: { size: 'xs' } };
export const SizeSm: Story = { args: { size: 'sm' } };
export const SizeMd: Story = { args: { size: 'md' } };
export const SizeLg: Story = { args: { size: 'lg' } };
export const SizeXl: Story = { args: { size: 'xl' } };

export const StatusOnline: Story = { args: { status: 'online' } };
export const StatusOffline: Story = { args: { status: 'offline' } };
export const StatusBusy: Story = { args: { status: 'busy' } };
export const StatusAway: Story = { args: { status: 'away' } };

export const Square: Story = { args: { shape: 'square', name: '陈晨' } };

/* ---------------- 完整矩阵 ---------------- */

const sizes = ['xs', 'sm', 'md', 'lg', 'xl'] as const;
const statuses = ['online', 'offline', 'busy', 'away'] as const;
const names = ['张伟', '李娜', '王强', '赵敏', '陈晨'] as const;

export const Matrix: Story = {
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        story:
          '**5 种尺寸 × 4 种在线状态**的完整矩阵，每行另附方形与图片示例。' +
          '在工具栏切换主题，查看回退背景与状态点如何随语义 token 变化。'
      }
    }
  },
  render: () => (
    <div style={{ display: 'grid', gap: 28 }}>
      {sizes.map((size, index) => (
        <div key={size} style={{ display: 'grid', gap: 10 }}>
          <strong style={{ fontSize: 14 }}>{size}</strong>
          <div style={{ display: 'flex', gap: 20, alignItems: 'center', flexWrap: 'wrap' }}>
            {statuses.map((status) => (
              <Avatar key={status} size={size} status={status} name={names[index]} />
            ))}
            <Avatar size={size} shape="square" name="周杰" />
            <Avatar size={size} src={demoImage} name="李娜" />
          </div>
        </div>
      ))}
    </div>
  )
};
