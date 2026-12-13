import type { Meta, StoryObj } from '@storybook/react';
import { Checkbox } from './Checkbox';

const meta: Meta<typeof Checkbox> = {
  title: '组件/Checkbox',
  component: Checkbox,
  tags: ['autodocs'],
  args: {
    label: '我已阅读并同意服务条款',
    disabled: false,
    error: false
  },
  argTypes: {
    label: { control: 'text' },
    helperText: { control: 'text' },
    error: { control: 'boolean' },
    disabled: { control: 'boolean' },
    onChange: { action: 'changed' }
  },
  parameters: {
    docs: {
      description: {
        component:
          '基于原生 `<input type="checkbox">` 的复选框：原生 input 视觉隐藏但保留可访问性与键盘操作。' +
          '自定义方框用 `input:checked + span` 兄弟选择器切换选中态。' +
          '仅使用语义 token —— 用工具栏切换 light/dark 主题。' +
          '无障碍：`label` 通过 `htmlFor` 关联，`aria-invalid` 与 `aria-describedby` 自动设置。'
      }
    }
  }
};

export default meta;
type Story = StoryObj<typeof Checkbox>;

/* ---------------- 单个状态 ---------------- */

export const Unchecked: Story = { args: { label: '未选中' } };

export const Checked: Story = { args: { label: '已选中', defaultChecked: true } };

export const WithLabel: Story = {
  args: { label: '订阅产品更新邮件', defaultChecked: true }
};

export const WithoutLabel: Story = {
  args: { label: undefined, 'aria-label': '无文字标签的复选框' }
};

export const WithHelper: Story = {
  args: { label: '接收营销邮件', helperText: '可随时在设置中取消订阅。' }
};

export const Error: Story = {
  args: { label: '同意服务条款', error: true, helperText: '此项为必填。' }
};

export const Disabled: Story = {
  args: { label: '不可勾选', disabled: true, defaultChecked: true }
};

/* ---------------- 完整矩阵 ---------------- */

export const CompleteMatrix: Story = {
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        story:
          '**完整状态矩阵**：未选中 / 已选中 / 带说明文字 / 错误 / 禁用。' +
          '在工具栏切换主题查看 light × dark 效果。'
      }
    }
  },
  render: () => (
    <div style={{ display: 'grid', gap: 16, width: 320 }}>
      <Checkbox label="未选中" />
      <Checkbox label="已选中" defaultChecked />
      <Checkbox label="接收营销邮件" helperText="可随时在设置中取消订阅。" />
      <Checkbox label="同意服务条款" error helperText="此项为必填。" />
      <Checkbox label="已禁用（未选中）" disabled />
      <Checkbox label="已禁用（已选中）" disabled defaultChecked />
      <Checkbox label="错误且已选中" error defaultChecked helperText="请检查此项。" />
    </div>
  )
};
