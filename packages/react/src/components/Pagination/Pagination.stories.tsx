import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Pagination } from './Pagination';
import type { PaginationProps } from './Pagination';

// 可交互演示：本地维护当前页，点击后同步更新并展示。
function PaginationDemo(args: PaginationProps) {
  const [page, setPage] = useState(args.page);
  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <span style={{ fontSize: 14 }}>当前第 {page} 页</span>
      <Pagination {...args} page={page} onChange={setPage} />
    </div>
  );
}

const meta: Meta<typeof Pagination> = {
  title: '组件/Pagination',
  component: Pagination,
  tags: ['autodocs'],
  args: {
    page: 1,
    total: 100,
    pageSize: 10,
    siblings: 1,
    showTotal: false,
    disabled: false
  },
  argTypes: {
    page: { control: { type: 'number', min: 1 } },
    total: { control: { type: 'number', min: 0 } },
    pageSize: { control: { type: 'number', min: 1 } },
    siblings: { control: { type: 'number', min: 0 } },
    showTotal: { control: 'boolean' },
    disabled: { control: 'boolean' },
    locale: { control: false },
    onChange: { action: '分页变化' }
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          '分页用于大数据集翻页：页码从 1 开始，按总条数与每页条数计算总页数。' +
          '首尾页常驻，当前页两侧展开指定页数，缺口以省略号折叠。' +
          '提供中文可访问性标签与 aria-current 标记，按钮复用 Button 组件。'
      }
    }
  }
};

export default meta;
type Story = StoryObj<typeof Pagination>;

/* ---------------- 单变体 ---------------- */

export const Default: Story = {
  args: {
    page: 1,
    total: 100,
    pageSize: 10
  },
  parameters: {
    docs: { description: { story: '默认分页：共 10 页，首页与末页常驻，首尾可通过按钮切换。' } }
  },
  render: (args) => <PaginationDemo {...args} />
};

export const WithTotal: Story = {
  args: {
    page: 3,
    total: 128,
    pageSize: 10,
    showTotal: true
  },
  parameters: {
    docs: { description: { story: '显示总条数：左侧展示「共 128 条」，可通过 locale.total 自定义文案。' } }
  },
  render: (args) => <PaginationDemo {...args} />
};

export const ManyPages: Story = {
  args: {
    page: 10,
    total: 200,
    pageSize: 10,
    siblings: 1
  },
  parameters: {
    docs: {
      description: {
        story: '多页折叠：共 20 页、当前第 10 页，两侧各保留 1 页，缺口用省略号「…」占位。'
      }
    }
  },
  render: (args) => <PaginationDemo {...args} />
};

export const Disabled: Story = {
  args: {
    page: 2,
    total: 50,
    pageSize: 10,
    disabled: true
  },
  parameters: {
    docs: { description: { story: '禁用态：所有按钮不可点击，用于数据加载中或无权翻页的场景。' } }
  }
};

/* ---------------- 完整矩阵 ---------------- */

export const FullMatrix: Story = {
  args: {
    total: 200,
    pageSize: 10
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        story:
          '**完整矩阵**：默认 / 显示总数 / 多页省略号 / 禁用 / 自定义文案 / 两侧展开 2 页，' +
          '演示各配置组合。切换主题可查看 light × dark 效果。'
      }
    }
  },
  render: () => (
    <div style={{ display: 'grid', gap: 28 }}>
      <div style={{ display: 'grid', gap: 8 }}>
        <strong style={{ fontSize: 14 }}>默认</strong>
        <PaginationDemo page={1} total={100} onChange={() => {}} />
      </div>
      <div style={{ display: 'grid', gap: 8 }}>
        <strong style={{ fontSize: 14 }}>显示总数</strong>
        <PaginationDemo page={3} total={128} showTotal onChange={() => {}} />
      </div>
      <div style={{ display: 'grid', gap: 8 }}>
        <strong style={{ fontSize: 14 }}>多页省略号</strong>
        <PaginationDemo page={10} total={200} onChange={() => {}} />
      </div>
      <div style={{ display: 'grid', gap: 8 }}>
        <strong style={{ fontSize: 14 }}>禁用态</strong>
        <Pagination page={2} total={50} disabled onChange={() => {}} />
      </div>
      <div style={{ display: 'grid', gap: 8 }}>
        <strong style={{ fontSize: 14 }}>自定义中文文案</strong>
        <Pagination
          page={2}
          total={60}
          showTotal
          onChange={() => {}}
          locale={{ prev: '向前', next: '向后', total: (count) => `总计 ${count} 条记录` }}
        />
      </div>
      <div style={{ display: 'grid', gap: 8 }}>
        <strong style={{ fontSize: 14 }}>两侧各展开 2 页</strong>
        <PaginationDemo page={10} total={200} siblings={2} onChange={() => {}} />
      </div>
    </div>
  )
};
