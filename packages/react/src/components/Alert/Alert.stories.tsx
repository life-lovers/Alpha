import type { Meta, StoryObj } from '@storybook/react';
import { Alert } from './Alert';

// 示例用的自定义图标，用于演示 icon 属性覆盖默认图标。
const CustomIcon = (
  <svg viewBox="0 0 24 24" fill="none" width="100%" height="100%" aria-hidden="true">
    <path
      d="M12 3l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.8 6.2 20.9l1.1-6.5L2.6 9.8l6.5-.9L12 3z"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const meta: Meta<typeof Alert> = {
  title: '组件/Alert',
  component: Alert,
  tags: ['autodocs'],
  args: {
    variant: 'info',
    title: '提示标题',
    dismissible: false,
    children: '这是一条提示内容，用于说明当前状态或引导用户进行下一步操作。'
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
          '反馈类提示条，提供 4 种语义变体。' +
          '颜色来自 `container-status-*-tint` + `text-*` + `border-*` token，自动跟随 light/dark 主题。' +
          '默认带装饰性图标，可用 `icon` 覆盖；`dismissible` 为真时右上角显示关闭按钮。'
      }
    }
  }
};

export default meta;
type Story = StoryObj<typeof Alert>;

/* ---------------- 单个变体 ---------------- */

export const Info: Story = {
  args: { variant: 'info', title: '说明', children: '你的资料已保存，可随时返回修改。' }
};

export const Success: Story = {
  args: { variant: 'success', title: '操作成功', children: '文件已成功上传，共有 3 个附件。' }
};

export const Warning: Story = {
  args: { variant: 'warning', title: '请注意', children: '会话即将到期，请及时保存正在进行的操作。' }
};

export const Critical: Story = {
  args: { variant: 'critical', title: '发生错误', children: '支付未完成，请检查网络后重试。' }
};

/* ---------------- 状态 / 自定义 ---------------- */

export const Dismissible: Story = {
  args: { variant: 'info', dismissible: true, title: '可关闭的提示', children: '点击右上角按钮可关闭这条提示。' }
};

export const WithoutTitle: Story = {
  args: { title: undefined, children: '仅包含描述内容的提示条。' }
};

export const WithCustomIcon: Story = {
  args: { variant: 'success', icon: CustomIcon, title: '自定义图标', children: '使用 icon 属性替换默认图标。' }
};

/* ---------------- 完整矩阵 ---------------- */

const variants = ['info', 'success', 'warning', 'critical'] as const;

const variantLabels: Record<(typeof variants)[number], string> = {
  info: '信息',
  success: '成功',
  warning: '注意',
  critical: '严重'
};

export const VariantsMatrix: Story = {
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        story:
          '**4 种语义变体**的完整矩阵，同时展示可关闭状态。' +
          '可在工具栏切换 light / dark 主题查看配色变化。'
      }
    }
  },
  render: () => (
    <div style={{ display: 'grid', gap: 16 }}>
      {variants.map((variant) => (
        <div key={variant} style={{ display: 'grid', gap: 8 }}>
          <strong style={{ fontSize: 14 }}>{variantLabels[variant]}</strong>
          <Alert variant={variant} title={`${variantLabels[variant]}标题`} dismissible>
            这是一条用于演示的描述内容，说明当前状态并引导用户进行下一步操作。
          </Alert>
        </div>
      ))}
    </div>
  )
};
