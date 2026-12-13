import type { Meta, StoryObj } from '@storybook/react';
import { Slider } from './Slider';

const meta: Meta<typeof Slider> = {
  title: '组件/Slider',
  component: Slider,
  tags: ['autodocs'],
  args: {
    label: '音量',
    variant: 'primary',
    size: 'md',
    min: 0,
    max: 100,
    defaultValue: 40,
    showValue: true,
    unit: '%',
    disabled: false
  },
  argTypes: {
    label: { control: 'text' },
    variant: { control: 'select', options: ['primary', 'success', 'warning', 'critical'] },
    size: { control: 'radio', options: ['sm', 'md', 'lg'] },
    min: { control: 'number' },
    max: { control: 'number' },
    value: { control: 'number' },
    showValue: { control: 'boolean' },
    unit: { control: 'text' },
    disabled: { control: 'boolean' },
    onChange: { action: 'changed' }
  },
  parameters: {
    docs: {
      description: {
        component:
          '基于原生 `<input type="range">` 的滑块，保留键盘操作与原生 `aria-valuenow`。' +
          '已填充比例由组件按 `value / min / max` 计算后注入 `--slider-progress`。' +
          '仅使用语义 token —— 用工具栏切换 light/dark 主题。' +
          '无障碍：`label` 通过 `htmlFor` 关联，`aria-valuetext` 自动补充单位读法。'
      }
    }
  }
};

export default meta;
type Story = StoryObj<typeof Slider>;

/* ---------------- 单个变体 ---------------- */

export const Primary: Story = { args: { variant: 'primary' } };

export const Success: Story = { args: { variant: 'success', label: '下载进度' } };

export const Warning: Story = { args: { variant: 'warning', label: '内存占用' } };

export const Critical: Story = { args: { variant: 'critical', label: '错误阈值' } };

/* ---------------- 状态 / 尺寸 ---------------- */

export const Small: Story = { args: { size: 'sm' } };

export const Large: Story = { args: { size: 'lg' } };

export const WithoutValue: Story = {
  args: { showValue: false, label: '不显示数值' }
};

export const WithCustomRange: Story = {
  args: { label: '温度', min: 16, max: 30, defaultValue: 24, unit: '°C' }
};

export const Controlled: Story = {
  args: { label: '受控滑块', value: 65, unit: '%', showValue: true }
};

export const Disabled: Story = { args: { label: '不可调整', disabled: true, defaultValue: 30 } };

/* ---------------- 完整矩阵 ---------------- */

const variants = ['primary', 'success', 'warning', 'critical'] as const;
const sizes = ['sm', 'md', 'lg'] as const;

export const CompleteMatrix: Story = {
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        story:
          '**4 种变体 × 3 种尺寸**的完整矩阵，外加禁用状态。' +
          '在工具栏切换主题查看 light × dark 效果。'
      }
    }
  },
  render: () => (
    <div style={{ display: 'grid', gap: 28, width: 480 }}>
      {variants.map((variant) => (
        <div key={variant} style={{ display: 'grid', gap: 12 }}>
          <strong style={{ fontSize: 14, textTransform: 'capitalize' }}>{variant}</strong>
          {sizes.map((size) => (
            <Slider
              key={size}
              variant={variant}
              size={size}
              label={`尺寸 ${size}`}
              defaultValue={60}
              unit="%"
              showValue
            />
          ))}
          <Slider variant={variant} label="禁用状态" defaultValue={40} unit="%" showValue disabled />
        </div>
      ))}
    </div>
  )
};
