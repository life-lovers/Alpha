import type { Meta, StoryObj } from '@storybook/react';
import { Switch } from './Switch';

const meta: Meta<typeof Switch> = {
  title: '组件/Switch',
  component: Switch,
  tags: ['autodocs'],
  args: {
    label: '开启消息通知',
    size: 'md',
    disabled: false
  },
  argTypes: {
    label: { control: 'text' },
    helperText: { control: 'text' },
    size: { control: 'radio', options: ['sm', 'md'] },
    checked: { control: 'boolean' },
    disabled: { control: 'boolean' },
    onChange: { action: 'changed' }
  },
  parameters: {
    docs: {
      description: {
        component:
          '基于原生 `<input type="checkbox" role="switch">` 的开关：原生 input 视觉隐藏但保留可访问性与键盘操作。' +
          '自定义轨道与滑块用 `input:checked + span` 兄弟选择器切换选中态。' +
          '仅使用语义 token —— 用工具栏切换 light/dark 主题。' +
          '无障碍：`label` 通过 `htmlFor` 关联，`aria-describedby` 自动设置。'
      }
    }
  }
};

export default meta;
type Story = StoryObj<typeof Switch>;

/* ---------------- 单个状态 ---------------- */

export const Off: Story = { args: { label: '关闭状态' } };

export const On: Story = { args: { label: '开启状态', defaultChecked: true } };

export const Small: Story = { args: { label: '小尺寸', size: 'sm', defaultChecked: true } };

export const WithHelper: Story = {
  args: { label: '接收营销邮件', helperText: '可随时在设置中取消订阅。' }
};

export const WithoutLabel: Story = {
  args: { label: undefined, 'aria-label': '无文字标签的开关' }
};

export const Disabled: Story = {
  args: { label: '不可切换', disabled: true, defaultChecked: true }
};

/* ---------------- 完整矩阵 ---------------- */

export const CompleteMatrix: Story = {
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        story:
          '**完整状态矩阵**：2 种尺寸（sm / md）× 开 / 关，外加说明文字与禁用状态。' +
          '在工具栏切换主题查看 light × dark 效果。'
      }
    }
  },
  render: () => (
    <div style={{ display: 'grid', gap: 20, width: 320 }}>
      {(['sm', 'md'] as const).map((size) => (
        <div key={size} style={{ display: 'grid', gap: 12 }}>
          <strong style={{ fontSize: 14, textTransform: 'capitalize' }}>{size}</strong>
          <Switch size={size} label="关闭状态" />
          <Switch size={size} label="开启状态" defaultChecked />
          <Switch size={size} label="接收营销邮件" helperText="可随时在设置中取消订阅。" />
          <Switch size={size} label="已禁用（关闭）" disabled />
          <Switch size={size} label="已禁用（开启）" disabled defaultChecked />
        </div>
      ))}
    </div>
  )
};
