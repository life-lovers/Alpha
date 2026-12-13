import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Button } from '../Button/Button';
import { Popover } from './Popover';
import type { PopoverPlacement } from './Popover';

const meta: Meta<typeof Popover> = {
  title: '组件/Popover',
  component: Popover,
  tags: ['autodocs'],
  args: {
    trigger: '打开浮层',
    content: '这是浮层内容，可放置任意 React 节点。',
    placement: 'bottom',
    defaultOpen: false
  },
  argTypes: {
    trigger: { control: 'text' },
    content: { control: 'text' },
    placement: { control: 'radio', options: ['top', 'bottom', 'left', 'right'] },
    open: { control: 'boolean' },
    defaultOpen: { control: 'boolean' },
    onOpenChange: { action: 'openChange' }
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
          '轻量浮层。默认非受控（`defaultOpen` 设初值），传入 `open` 即为受控并配合 `onOpenChange`。' +
          '点击外部或按 Escape 关闭；面板带 `role="dialog"`，触发元素通过 `aria-expanded` / ' +
          '`aria-controls` 关联。不使用 portal，颜色全部遵循语义 token 与 light/dark 主题。'
      }
    }
  }
};

export default meta;
type Story = StoryObj<typeof Popover>;

/* ---------------- 单变体：四个方向 ---------------- */

export const Top: Story = {
  args: { placement: 'top', content: '上方浮层内容' },
  parameters: { docs: { description: { story: '面板显示在触发元素**上方**。' } } },
  render: (args) => (
    <Popover {...args} trigger={<Button variant="secondary">上方浮层</Button>} />
  )
};

export const Bottom: Story = {
  args: { placement: 'bottom', content: '下方浮层内容' },
  parameters: { docs: { description: { story: '面板显示在触发元素**下方**（默认方向）。' } } },
  render: (args) => (
    <Popover {...args} trigger={<Button variant="secondary">下方浮层</Button>} />
  )
};

export const Left: Story = {
  args: { placement: 'left', content: '左侧浮层内容' },
  parameters: { docs: { description: { story: '面板显示在触发元素**左侧**。' } } },
  render: (args) => (
    <Popover {...args} trigger={<Button variant="secondary">左侧浮层</Button>} />
  )
};

export const Right: Story = {
  args: { placement: 'right', content: '右侧浮层内容' },
  parameters: { docs: { description: { story: '面板显示在触发元素**右侧**。' } } },
  render: (args) => (
    <Popover {...args} trigger={<Button variant="secondary">右侧浮层</Button>} />
  )
};

/* ---------------- 组合场景 ---------------- */

export const Controlled: Story = {
  parameters: {
    docs: {
      description: {
        story: '**受控模式**：由外部通过 `open` 与 `onOpenChange` 管理开合，也可用外部按钮切换。'
      }
    }
  },
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <Popover
          open={open}
          onOpenChange={setOpen}
          trigger={<Button>受控浮层</Button>}
          content={<div>当前状态：{open ? '打开' : '关闭'}</div>}
        />
        <Button variant="secondary" onClick={() => setOpen(!open)}>
          外部切换
        </Button>
      </div>
    );
  }
};

export const WithForm: Story = {
  parameters: {
    docs: {
      description: {
        story: '**表单浮层**：`content` 可放任意 React 节点，此处演示一个简单的输入表单。'
      }
    }
  },
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <Popover
        open={open}
        onOpenChange={setOpen}
        trigger={<Button variant="secondary">填写信息</Button>}
        content={
          <form
            style={{ display: 'grid', gap: 8 }}
            onSubmit={(event) => {
              event.preventDefault();
              setOpen(false);
            }}
          >
            <label style={{ display: 'grid', gap: 4 }}>
              用户名
              <input name="username" autoComplete="username" />
            </label>
            <Button type="submit">保存</Button>
          </form>
        }
      />
    );
  }
};

/* ---------------- 完整矩阵 ---------------- */

const placements: PopoverPlacement[] = ['top', 'bottom', 'left', 'right'];
const placementLabels: Record<PopoverPlacement, string> = {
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
          '**完整矩阵**：四个方向（上 / 下 / 左 / 右）逐一展示。' +
          '点击触发元素开合，点击外部或按 Escape 均可关闭。'
      }
    }
  },
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, minmax(240px, 1fr))',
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
          <Popover
            placement={placement}
            trigger={<Button variant="secondary">{placementLabels[placement]}浮层</Button>}
            content={`这是${placementLabels[placement]}方向的浮层内容。`}
          />
        </div>
      ))}
    </div>
  )
};
