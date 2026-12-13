import type { Meta, StoryObj } from '@storybook/react';
import { Button } from '../Button/Button';
import { Tooltip } from './Tooltip';
import type { TooltipPlacement } from './Tooltip';

const meta: Meta<typeof Tooltip> = {
  title: '组件/Tooltip',
  component: Tooltip,
  tags: ['autodocs'],
  args: {
    content: '这是一段文字提示',
    placement: 'top',
    disabled: false,
    delay: 200,
    children: '悬停或聚焦查看提示'
  },
  argTypes: {
    content: { control: 'text' },
    placement: { control: 'radio', options: ['top', 'bottom', 'left', 'right'] },
    disabled: { control: 'boolean' },
    delay: { control: 'number' },
    children: { control: 'text' }
  },
  decorators: [
    (Story) => (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '96px 48px'
        }}
      >
        <Story />
      </div>
    )
  ],
  parameters: {
    docs: {
      description: {
        component:
          '轻量文字提示。鼠标悬停或键盘聚焦触发元素时显示，四个方向可选。' +
          '通过 `useId` + `aria-describedby` 与触发元素关联，气泡带 `role="tooltip"`。' +
          '`delay` 以 CSS 变量实现显示延迟，无需 JS 定时器。'
      }
    }
  }
};

export default meta;
type Story = StoryObj<typeof Tooltip>;

/* ---------------- 单变体：四个方向 ---------------- */

export const Top: Story = {
  args: { placement: 'top', content: '上方提示' },
  parameters: { docs: { description: { story: '气泡显示在触发元素**上方**。' } } }
};

export const Bottom: Story = {
  args: { placement: 'bottom', content: '下方提示' },
  parameters: { docs: { description: { story: '气泡显示在触发元素**下方**。' } } }
};

export const Left: Story = {
  args: { placement: 'left', content: '左侧提示' },
  parameters: { docs: { description: { story: '气泡显示在触发元素**左侧**。' } } }
};

export const Right: Story = {
  args: { placement: 'right', content: '右侧提示' },
  parameters: { docs: { description: { story: '气泡显示在触发元素**右侧**。' } } }
};

/* ---------------- 组合场景 ---------------- */

export const WithButton: Story = {
  args: { content: '点击此按钮提交表单' },
  parameters: {
    docs: {
      description: {
        story: '包裹一个 `Button` 作为触发元素；悬停或 Tab 聚焦按钮均可显示提示。'
      }
    }
  },
  render: (args) => (
    <Tooltip {...args}>
      <Button>提交</Button>
    </Tooltip>
  )
};

export const Disabled: Story = {
  args: { disabled: true, content: '禁用状态不会显示此提示' },
  parameters: {
    docs: {
      description: { story: '`disabled` 时不渲染气泡，也不设置 `aria-describedby`。' }
    }
  },
  render: (args) => (
    <Tooltip {...args}>
      <Button disabled>不可用</Button>
    </Tooltip>
  )
};

/* ---------------- 完整矩阵 ---------------- */

const placements: TooltipPlacement[] = ['top', 'bottom', 'left', 'right'];
const placementLabels: Record<TooltipPlacement, string> = {
  top: '上方',
  bottom: '下方',
  left: '左侧',
  right: '右侧'
};

export const FullMatrix: Story = {
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        story:
          '**完整矩阵**：四个方向（上 / 下 / 左 / 右）× 启用与禁用状态。' +
          '悬停或用 Tab 聚焦任一按钮即可查看对应方向的气泡。'
      }
    }
  },
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, minmax(280px, 1fr))',
        gap: '96px 120px',
        padding: '48px 80px'
      }}
    >
      {placements.map((placement) => (
        <div
          key={placement}
          style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}
        >
          <strong>{placementLabels[placement]}</strong>
          <div style={{ display: 'flex', gap: 48, alignItems: 'center' }}>
            <Tooltip content={`${placementLabels[placement]}提示`} placement={placement}>
              <Button variant="secondary">悬停或聚焦</Button>
            </Tooltip>
            <Tooltip content="禁用状态不显示" placement={placement} disabled>
              <Button variant="secondary" disabled>
                禁用
              </Button>
            </Tooltip>
          </div>
        </div>
      ))}
    </div>
  )
};
