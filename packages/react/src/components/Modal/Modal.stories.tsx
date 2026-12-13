import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Button } from '../Button/Button';
import { Modal } from './Modal';
import type { ModalSize } from './Modal';

const meta: Meta<typeof Modal> = {
  title: '组件/Modal',
  component: Modal,
  tags: ['autodocs'],
  args: {
    open: false,
    title: '对话框标题',
    children: '这里是对话框正文，用来承载说明、表单或其他内容。',
    footer: undefined,
    size: 'md'
  },
  argTypes: {
    open: { control: 'boolean' },
    onClose: { action: 'closed' },
    title: { control: 'text' },
    children: { control: 'text' },
    footer: { control: false },
    size: { control: 'radio', options: ['sm', 'md', 'lg'] }
  },
  parameters: {
    docs: {
      description: {
        component:
          '居中对话框。点击遮罩、点击右上角关闭按钮或按 Escape 都会调用 `onClose`，' +
          '打开期间会锁定页面滚动；所有颜色都遵循语义 token 与 light/dark 主题。'
      }
    }
  }
};

export default meta;
type Story = StoryObj<typeof Modal>;

/* ---------------- 单变体 ---------------- */

export const Basic: Story = {
  args: {
    title: '基础对话框',
    children: '这是一个不带底部操作区的基础对话框。'
  },
  render: (args) => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>打开基础对话框</Button>
        <Modal {...args} open={open} onClose={() => setOpen(false)} />
      </>
    );
  }
};

export const WithFooter: Story = {
  args: {
    title: '确认操作',
    children: '执行后无法撤销，请确认是否继续。'
  },
  render: (args) => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>打开带操作区对话框</Button>
        <Modal
          {...args}
          open={open}
          onClose={() => setOpen(false)}
          footer={
            <>
              <Button variant="tertiary" onClick={() => setOpen(false)}>
                取消
              </Button>
              <Button onClick={() => setOpen(false)}>确认</Button>
            </>
          }
        />
      </>
    );
  }
};

export const Small: Story = {
  args: {
    size: 'sm',
    title: '小尺寸对话框',
    children: '适用于简短提示或需要聚焦的单步操作。'
  },
  render: (args) => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button variant="secondary" onClick={() => setOpen(true)}>
          打开小尺寸
        </Button>
        <Modal {...args} open={open} onClose={() => setOpen(false)} />
      </>
    );
  }
};

export const Large: Story = {
  args: {
    size: 'lg',
    title: '大尺寸对话框',
    children: '适用于复杂内容、表格或多步骤表单。'
  },
  render: (args) => {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button variant="secondary" onClick={() => setOpen(true)}>
          打开大尺寸
        </Button>
        <Modal {...args} open={open} onClose={() => setOpen(false)} />
      </>
    );
  }
};

/* ---------------- 完整矩阵 ---------------- */

const sizes: ModalSize[] = ['sm', 'md', 'lg'];
const sizeLabels: Record<ModalSize, string> = {
  sm: '小',
  md: '中',
  lg: '大'
};

export const FullMatrix: Story = {
  args: {
    title: '尺寸矩阵',
    children: '同一段内容在三种尺寸下的排版表现。',
    size: 'md'
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        story: '**完整矩阵**：依次打开小、中、大三种尺寸；点击遮罩或按 Escape 均可关闭。'
      }
    }
  },
  render: (args) => {
    const [activeSize, setActiveSize] = useState<ModalSize | null>(null);
    return (
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        {sizes.map((size) => (
          <Button key={size} variant="secondary" onClick={() => setActiveSize(size)}>
            打开{sizeLabels[size]}尺寸
          </Button>
        ))}
        <Modal
          {...args}
          size={activeSize ?? args.size}
          open={activeSize !== null}
          onClose={() => setActiveSize(null)}
          title={`${sizeLabels[activeSize ?? 'md']}尺寸对话框`}
        />
      </div>
    );
  }
};
