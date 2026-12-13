import type { Meta, StoryObj } from '@storybook/react';
import { Toast } from './Toast';

// 演示 action 区域用的按钮，仅用于 Storybook 展示。
const UndoButton = (
  <button
    type="button"
    style={{
      border: '1px solid currentColor',
      background: 'transparent',
      color: 'inherit',
      borderRadius: 4,
      padding: '4px 12px',
      cursor: 'pointer',
      font: 'inherit'
    }}
  >
    撤销
  </button>
);

const meta: Meta<typeof Toast> = {
  title: '组件/Toast',
  component: Toast,
  tags: ['autodocs'],
  args: {
    variant: 'info',
    title: '提示',
    children: '这是一条用于演示的通知消息。',
    dismissible: false
  },
  argTypes: {
    variant: {
      control: 'select',
      options: ['info', 'success', 'warning', 'critical']
    },
    dismissible: { control: 'boolean' },
    onDismiss: { action: '已关闭' }
  },
  parameters: {
    docs: {
      description: {
        component:
          '通知条，用于向用户推送简短的即时反馈，提供 4 种语义变体。' +
          '配色来自 `container-status-*-tint` + `text-*` + `border-*` token，随 light/dark 主题切换。' +
          '`info` / `success` 使用 `role="status"`（`aria-live="polite"`），' +
          '`warning` / `critical` 使用 `role="alert"`（`aria-live="assertive"`）。'
      }
    }
  }
};

export default meta;
type Story = StoryObj<typeof Toast>;

/* ---------------- 单个变体 ---------------- */

export const Info: Story = {
  args: { variant: 'info', title: '说明', children: '资料已同步，可随时查看。' }
};
export const Success: Story = {
  args: { variant: 'success', title: '保存成功', children: '你的更改已经保存。' }
};
export const Warning: Story = {
  args: { variant: 'warning', title: '请注意', children: '会话即将到期，请及时保存。' }
};
export const Critical: Story = {
  args: { variant: 'critical', title: '发生错误', children: '支付未完成，请检查网络后重试。' }
};

/* ---------------- 状态 / 组合 ---------------- */

export const Dismissible: Story = {
  args: {
    variant: 'info',
    dismissible: true,
    title: '可关闭的通知',
    children: '点击右上角按钮关闭这条通知。'
  },
  parameters: {
    docs: {
      description: {
        story: '开启 `dismissible` 后显示右上角关闭按钮，点击时触发 `onDismiss` 回调。'
      }
    }
  }
};

export const WithAction: Story = {
  args: {
    variant: 'success',
    title: '文件已删除',
    children: '文件已移入回收站。',
    action: UndoButton
  },
  parameters: {
    docs: {
      description: {
        story: '通过 `action` 在通知条内放置可选操作按钮，例如“撤销”。'
      }
    }
  }
};

export const Stack: Story = {
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        story: '多条通知堆叠展示，模拟同时出现多条即时反馈的场景。'
      }
    }
  },
  render: () => (
    <div style={{ display: 'grid', gap: 12, maxWidth: 480 }}>
      <Toast variant="info" title="同步中" dismissible>
        正在同步你的最新数据。
      </Toast>
      <Toast variant="success" title="上传成功" dismissible>
        共 3 个附件已上传完成。
      </Toast>
      <Toast variant="warning" title="空间不足" dismissible>
        剩余空间不足 10%，请及时清理。
      </Toast>
      <Toast variant="critical" title="连接中断" dismissible>
        网络已断开，请检查连接后重试。
      </Toast>
    </div>
  )
};

/* ---------------- 完整矩阵 ---------------- */

const variants = ['info', 'success', 'warning', 'critical'] as const;
const variantLabels: Record<(typeof variants)[number], string> = {
  info: '信息',
  success: '成功',
  warning: '注意',
  critical: '严重'
};

export const FullMatrix: Story = {
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        story:
          '**4 种语义变体**的完整矩阵，同时展示可关闭状态与操作按钮区，' +
          '并在标题中标出各变体对应的 `role`。'
      }
    }
  },
  render: () => (
    <div style={{ display: 'grid', gap: 16 }}>
      {variants.map((variant) => (
        <div key={variant} style={{ display: 'grid', gap: 8 }}>
          <strong style={{ fontSize: 14 }}>
            {variantLabels[variant]}（role ={' '}
            {variant === 'warning' || variant === 'critical' ? 'alert' : 'status'}）
          </strong>
          <Toast variant={variant} title={`${variantLabels[variant]}通知`} dismissible action={UndoButton}>
            这是一条用于演示的描述内容，说明当前状态并提供下一步操作。
          </Toast>
        </div>
      ))}
    </div>
  )
};
