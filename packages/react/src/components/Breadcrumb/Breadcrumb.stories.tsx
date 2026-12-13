import type { Meta, StoryObj } from '@storybook/react';
import { Breadcrumb } from './Breadcrumb';

// 示例数据：仅末项为当前页，其余为非末项。
const basicItems = [
  { label: '首页' },
  { label: '产品中心' },
  { label: '产品详情' }
];

const linkItems = [
  { label: '首页', href: '#' },
  { label: '产品中心', href: '#' },
  { label: '订单管理', href: '#' },
  { label: '订单详情' }
];

const longItems = [
  { label: '首页', href: '#' },
  { label: '产品中心', href: '#' },
  { label: '分类目录', href: '#' },
  { label: '子分类', href: '#' },
  { label: '品牌专区', href: '#' },
  { label: '型号列表', href: '#' },
  { label: '当前页面' }
];

const meta: Meta<typeof Breadcrumb> = {
  title: '组件/Breadcrumb',
  component: Breadcrumb,
  tags: ['autodocs'],
  args: {
    items: basicItems,
    separator: '/'
  },
  argTypes: {
    items: { control: 'object' },
    separator: { control: 'text' },
    maxItems: { control: 'number' }
  },
  parameters: {
    docs: {
      description: {
        component:
          '面包屑导航，用于展示当前页面在层级结构中的位置。' +
          '语义结构为 `<nav aria-label="面包屑">` + `<ol>`；非末项为链接（有 `href` 用 `<a>`，否则为按钮），' +
          '末项为当前页（`aria-current="page"`）且不可点击。' +
          '提供 `maxItems` 可在层级过深时保留首尾、中间以省略号折叠。'
      }
    }
  }
};

export default meta;
type Story = StoryObj<typeof Breadcrumb>;

/* ---------------- 单个变体 ---------------- */

export const Base: Story = {
  args: { items: basicItems },
  parameters: {
    docs: {
      description: {
        story: '基础形态：无 `href` 的非末项渲染为按钮样式，末项为当前页面且不可点击。'
      }
    }
  }
};

export const WithLinks: Story = {
  args: { items: linkItems },
  parameters: {
    docs: {
      description: {
        story: '带链接的面包屑：非末项使用 `href` 渲染为可跳转的链接，末项不可点击。'
      }
    }
  }
};

export const WithSeparator: Story = {
  args: { items: linkItems, separator: '›' },
  parameters: {
    docs: {
      description: {
        story: '自定义分隔符：传入 `separator` 替换默认的 `/`，分隔符对屏幕阅读器隐藏。'
      }
    }
  }
};

export const MaxItems: Story = {
  args: { items: longItems, maxItems: 4 },
  parameters: {
    docs: {
      description: {
        story:
          '限制显示数量：超出 `maxItems` 时保留首项与末项，中间折叠为一个省略号，' +
          '并向屏幕阅读器朗读被省略的项数。'
      }
    }
  }
};

/* ---------------- 完整矩阵 ---------------- */

export const FullMatrix: Story = {
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        story: '**完整矩阵**：基础形态、带链接、自定义分隔符、`maxItems` 折叠四种形态并列展示。'
      }
    }
  },
  render: () => (
    <div style={{ display: 'grid', gap: 24 }}>
      <div style={{ display: 'grid', gap: 8 }}>
        <strong style={{ fontSize: 14 }}>基础形态</strong>
        <Breadcrumb items={basicItems} />
      </div>
      <div style={{ display: 'grid', gap: 8 }}>
        <strong style={{ fontSize: 14 }}>带链接</strong>
        <Breadcrumb items={linkItems} />
      </div>
      <div style={{ display: 'grid', gap: 8 }}>
        <strong style={{ fontSize: 14 }}>自定义分隔符</strong>
        <Breadcrumb items={linkItems} separator="›" />
      </div>
      <div style={{ display: 'grid', gap: 8 }}>
        <strong style={{ fontSize: 14 }}>数量折叠（maxItems = 4）</strong>
        <Breadcrumb items={longItems} maxItems={4} />
      </div>
    </div>
  )
};
