import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Tabs } from './Tabs';
import type { TabsItem } from './Tabs';

const basicItems: TabsItem[] = [
  { key: 'overview', label: '概览', content: '这里是概览内容，展示基础信息。' },
  { key: 'details', label: '详情', content: '这里是详情内容，展示更完整的说明。' },
  { key: 'settings', label: '设置', content: '这里是设置内容，可放置表单或开关。' }
];

const itemsWithDisabled: TabsItem[] = [
  { key: 'overview', label: '概览', content: '概览标签可用。' },
  { key: 'details', label: '详情', content: '详情标签可用。' },
  { key: 'history', label: '历史记录', content: '历史记录暂不可用。', disabled: true },
  { key: 'settings', label: '设置', content: '设置标签可用。' }
];

const meta: Meta<typeof Tabs> = {
  title: '组件/Tabs',
  component: Tabs,
  tags: ['autodocs'],
  args: {
    items: basicItems,
    value: undefined,
    defaultValue: 'overview',
    variant: 'line'
  },
  argTypes: {
    items: { control: false },
    value: { control: 'text' },
    defaultValue: { control: 'text' },
    variant: { control: 'radio', options: ['line', 'pill'] },
    onChange: { action: 'changed' }
  },
  parameters: {
    docs: {
      description: {
        component:
          '标签页支持线形与胶囊两种外观，可受控或非受控使用；' +
          '提供完整的标签语义，并支持左右箭头键在可用标签间切换。'
      }
    }
  }
};

export default meta;
type Story = StoryObj<typeof Tabs>;

/* ---------------- 单变体 ---------------- */

export const Default: Story = {
  args: {
    items: basicItems,
    defaultValue: 'overview',
    variant: 'line'
  }
};

export const Pill: Story = {
  args: {
    items: basicItems,
    defaultValue: 'details',
    variant: 'pill'
  }
};

export const WithDisabled: Story = {
  args: {
    items: itemsWithDisabled,
    defaultValue: 'overview',
    variant: 'line'
  }
};

export const Controlled: Story = {
  args: {
    items: basicItems,
    variant: 'pill'
  },
  render: (args) => {
    const [activeKey, setActiveKey] = useState('overview');
    const currentLabel = basicItems.find((item) => item.key === activeKey)?.label;
    return (
      <div style={{ display: 'grid', gap: 12 }}>
        <strong>当前选中：{currentLabel}</strong>
        <Tabs {...args} value={activeKey} onChange={setActiveKey} />
      </div>
    );
  }
};

/* ---------------- 完整矩阵 ---------------- */

export const FullMatrix: Story = {
  args: {
    items: basicItems,
    defaultValue: 'overview',
    variant: 'line'
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        story: '**完整矩阵**：线形/胶囊 × 普通/含禁用项，并附上受控用法示例。'
      }
    }
  },
  render: (args) => {
    const [controlledKey, setControlledKey] = useState('details');
    return (
      <div style={{ display: 'grid', gap: 28 }}>
        <div style={{ display: 'grid', gap: 8 }}>
          <strong style={{ fontSize: 14 }}>线形 · 普通</strong>
          <Tabs {...args} variant="line" items={basicItems} defaultValue="overview" />
        </div>
        <div style={{ display: 'grid', gap: 8 }}>
          <strong style={{ fontSize: 14 }}>线形 · 含禁用项</strong>
          <Tabs {...args} variant="line" items={itemsWithDisabled} defaultValue="overview" />
        </div>
        <div style={{ display: 'grid', gap: 8 }}>
          <strong style={{ fontSize: 14 }}>胶囊 · 普通</strong>
          <Tabs {...args} variant="pill" items={basicItems} defaultValue="details" />
        </div>
        <div style={{ display: 'grid', gap: 8 }}>
          <strong style={{ fontSize: 14 }}>胶囊 · 受控</strong>
          <Tabs
            {...args}
            variant="pill"
            items={itemsWithDisabled}
            value={controlledKey}
            onChange={setControlledKey}
          />
        </div>
      </div>
    );
  }
};
