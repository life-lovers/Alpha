import type { Meta, StoryObj } from '@storybook/react';
import { Radio } from './Radio';

const meta: Meta<typeof Radio> = {
  title: '组件/Radio',
  component: Radio,
  tags: ['autodocs'],
  args: {
    label: '选项一',
    name: 'demo-radio',
    disabled: false,
    error: false
  },
  argTypes: {
    label: { control: 'text' },
    name: { control: 'text' },
    helperText: { control: 'text' },
    error: { control: 'boolean' },
    disabled: { control: 'boolean' },
    onChange: { action: 'changed' }
  },
  parameters: {
    docs: {
      description: {
        component:
          '基于原生 `<input type="radio">` 的单选按钮：原生 input 视觉隐藏但保留可访问性与键盘操作。' +
          '自定义圆形用 `input:checked + span` 兄弟选择器切换选中态，分组互斥由原生 `name` 属性实现。' +
          '仅使用语义 token —— 用工具栏切换 light/dark 主题。' +
          '无障碍：`label` 通过 `htmlFor` 关联，`aria-invalid` 与 `aria-describedby` 自动设置。'
      }
    }
  }
};

export default meta;
type Story = StoryObj<typeof Radio>;

/* ---------------- 单个状态 ---------------- */

export const Unchecked: Story = { args: { label: '未选中' } };

export const Checked: Story = { args: { label: '已选中', defaultChecked: true } };

export const WithLabel: Story = {
  args: { label: '标准配送（3–5 个工作日）', defaultChecked: true }
};

export const WithoutLabel: Story = {
  args: { label: undefined, 'aria-label': '无文字标签的单选按钮' }
};

export const WithHelper: Story = {
  args: { label: '加急配送', helperText: '预计 1 个工作日送达，费用另计。' }
};

export const Error: Story = {
  args: { label: '选择配送方式', error: true, helperText: '请选择一个配送方式。' }
};

export const Disabled: Story = {
  args: { label: '不可选择', disabled: true, defaultChecked: true }
};

/* ---------------- 互斥分组 ---------------- */

export const Group: Story = {
  parameters: {
    docs: {
      description: {
        story: '**互斥分组**：三个单选项共用同一个 `name`，浏览器原生保证同一时间只有一个被选中。'
      }
    }
  },
  render: () => (
    <div style={{ display: 'grid', gap: 12, width: 320 }}>
      <Radio name="plan" label="基础版" defaultChecked />
      <Radio name="plan" label="专业版" />
      <Radio name="plan" label="企业版" disabled />
    </div>
  )
};

/* ---------------- 完整矩阵 ---------------- */

export const CompleteMatrix: Story = {
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        story:
          '**完整状态矩阵**：未选中 / 已选中 / 带说明文字 / 错误 / 禁用 / 互斥分组。' +
          '在工具栏切换主题查看 light × dark 效果。'
      }
    }
  },
  render: () => (
    <div style={{ display: 'grid', gap: 28, width: 320 }}>
      <div style={{ display: 'grid', gap: 8 }}>
        <strong style={{ fontSize: 14 }}>单个状态</strong>
        <Radio name="matrix-state" label="未选中" />
        <Radio name="matrix-checked" label="已选中" defaultChecked />
        <Radio name="matrix-helper" label="加急配送" helperText="预计 1 个工作日送达。" />
        <Radio name="matrix-error" label="选择配送方式" error helperText="请选择一个配送方式。" />
        <Radio name="matrix-disabled" label="已禁用（未选中）" disabled />
        <Radio name="matrix-disabled-checked" label="已禁用（已选中）" disabled defaultChecked />
        <Radio name="matrix-error-checked" label="错误且已选中" error defaultChecked helperText="请检查此项。" />
      </div>
      <div style={{ display: 'grid', gap: 8 }}>
        <strong style={{ fontSize: 14 }}>互斥分组（共用 name）</strong>
        <Radio name="matrix-group" label="基础版" defaultChecked />
        <Radio name="matrix-group" label="专业版" />
        <Radio name="matrix-group" label="企业版" />
      </div>
    </div>
  )
};
