import type { Meta, StoryObj } from '@storybook/react';
import { Button } from './Button';

// 用内联 SVG 做的通用图标 —— 仅用于演示 iconLeft/iconRight/iconOnly。
// 生产环境请使用图标库（如 lucide-react）或项目自带图标。
const ArrowRightIcon = (
  <svg viewBox="0 0 24 24" fill="none" width="100%" height="100%" aria-hidden="true">
    <path
      d="M5 12h14M13 5l7 7-7 7"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const PlusIcon = (
  <svg viewBox="0 0 24 24" fill="none" width="100%" height="100%" aria-hidden="true">
    <path
      d="M12 5v14M5 12h14"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

const meta: Meta<typeof Button> = {
  title: '组件/Button',
  component: Button,
  tags: ['autodocs'],
  args: {
    children: '继续',
    variant: 'primary',
    size: 'md',
    disabled: false,
    fullWidth: false
  },
  argTypes: {
    variant: {
      control: 'select',
      options: [
        'primary',
        'secondary',
        'tertiary',
        'critical-primary',
        'critical-secondary',
        'critical-tertiary'
      ]
    },
    size: { control: 'radio', options: ['sm', 'md', 'lg'] },
    onClick: { action: 'clicked' }
  },
  parameters: {
    docs: {
      description: {
        component:
          '忠实还原 Figma 中 Alpha v4.0 的 `Button` 组件。' +
          '胶囊形状，字体 `BancoDoBrasil Titulos`（回退 Inter），6 种层级 × 3 种尺寸。' +
          '用上方工具栏切换 light/dark 主题 —— 所有颜色都遵循 `data-theme`。'
      }
    }
  }
};

export default meta;
type Story = StoryObj<typeof Button>;

/* ---------------- 单个变体 ---------------- */

export const Primary: Story = { args: { variant: 'primary' } };
export const Secondary: Story = { args: { variant: 'secondary' } };
export const Tertiary: Story = { args: { variant: 'tertiary' } };
export const CriticalPrimary: Story = {
  args: { variant: 'critical-primary', children: '删除账户' }
};
export const CriticalSecondary: Story = {
  args: { variant: 'critical-secondary', children: '删除账户' }
};
export const CriticalTertiary: Story = {
  args: { variant: 'critical-tertiary', children: '删除账户' }
};

/* ---------------- 状态 / 尺寸 ---------------- */

export const Disabled: Story = { args: { disabled: true, children: '不可用' } };

export const FullWidth: Story = {
  args: { fullWidth: true, children: '撑满宽度' },
  parameters: { layout: 'padded' }
};

export const WithIconLeft: Story = {
  args: { iconLeft: PlusIcon, children: '添加' }
};
export const WithIconRight: Story = {
  args: { iconRight: ArrowRightIcon, children: '下一步' }
};
export const IconOnly: Story = {
  args: { iconLeft: PlusIcon, children: undefined, 'aria-label': '添加' }
};

/* ---------------- 完整矩阵 ---------------- */

const variants = [
  'primary',
  'secondary',
  'tertiary',
  'critical-primary',
  'critical-secondary',
  'critical-tertiary'
] as const;
const sizes = ['sm', 'md', 'lg'] as const;

export const TodasAsVariantes: Story = {
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        story:
          '**全部 6 种层级 × 3 种尺寸**的矩阵，外加 disabled 状态。' +
          '在工具栏切换主题查看 light × dark 效果。'
      }
    }
  },
  render: () => (
    <div style={{ display: 'grid', gap: 28 }}>
      {variants.map((variant) => (
        <div key={variant} style={{ display: 'grid', gap: 10 }}>
          <strong style={{ fontSize: 14, textTransform: 'capitalize' }}>{variant}</strong>
          <div
            style={{
              display: 'flex',
              gap: 12,
              alignItems: 'center',
              flexWrap: 'wrap'
            }}
          >
            {sizes.map((size) => (
              <Button key={size} variant={variant} size={size}>
                继续
              </Button>
            ))}
            <Button variant={variant} size="md" iconLeft={PlusIcon}>
              带图标
            </Button>
            <Button variant={variant} size="md" iconLeft={PlusIcon} aria-label="Add" />
            <Button variant={variant} size="md" disabled>
              Disabled
            </Button>
          </div>
        </div>
      ))}
    </div>
  )
};
