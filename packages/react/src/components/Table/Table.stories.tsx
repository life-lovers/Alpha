import type { Meta, StoryObj } from '@storybook/react';
import { Table } from './Table';
import type { TableColumn } from './Table';

// 示例数据类型使用 type 别名，以满足 Record<string, unknown> 约束。
type Row = Record<string, unknown>;

// 示例数据全部使用中文。
const columns: Array<TableColumn<Row>> = [
  { key: 'name', title: '姓名', width: '22%' },
  { key: 'department', title: '部门' },
  { key: 'age', title: '年龄', align: 'right' },
  { key: 'status', title: '状态', align: 'center' }
];

const data: Row[] = [
  { name: '张伟', department: '研发部', age: 28, status: '在职' },
  { name: '李娜', department: '设计部', age: 32, status: '在职' },
  { name: '王强', department: '市场部', age: 26, status: '休假' },
  { name: '赵敏', department: '财务部', age: 35, status: '在职' }
];

// 自定义单元格渲染：根据状态值使用语义 token 着色。
const renderColumns: Array<TableColumn<Row>> = [
  ...columns.slice(0, 3),
  {
    key: 'status',
    title: '状态',
    align: 'center',
    render: (value) => (
      <span
        style={{
          color: value === '在职' ? 'var(--text-success)' : 'var(--text-warning)',
          fontWeight: 'var(--typography-font-weight-bold)'
        }}
      >
        {String(value)}
      </span>
    )
  }
];

const meta: Meta<typeof Table> = {
  title: '组件/Table',
  component: Table,
  tags: ['autodocs'],
  args: {
    columns,
    data,
    size: 'md',
    striped: false,
    bordered: false,
    hoverable: false,
    emptyText: '暂无数据'
  },
  argTypes: {
    columns: { control: false },
    data: { control: false },
    size: { control: 'radio', options: ['sm', 'md', 'lg'] },
    striped: { control: 'boolean' },
    bordered: { control: 'boolean' },
    hoverable: { control: 'boolean' },
    emptyText: { control: 'text' },
    rowKey: { control: false }
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          '表格用于展示结构化数据，基于语义化 table 元素构建。' +
          '支持三种尺寸、斑马纹、边框、悬停高亮与自定义单元格渲染；' +
          '空数据时展示可配置的中文占位文案。在工具栏切换主题可查看 light/dark 效果。'
      }
    }
  }
};

export default meta;
type Story = StoryObj<typeof Table>;

/* ---------------- 单变体 ---------------- */

export const Base: Story = {
  args: {
    columns,
    data,
    size: 'md'
  },
  parameters: {
    docs: { description: { story: '基础表格：默认中等尺寸，无边框、无斑马纹。' } }
  }
};

export const Striped: Story = {
  args: {
    columns,
    data,
    striped: true
  },
  parameters: {
    docs: { description: { story: '斑马纹：偶数行使用浅中性容器色交替显示。' } }
  }
};

export const Bordered: Story = {
  args: {
    columns,
    data,
    bordered: true
  },
  parameters: {
    docs: { description: { story: '边框：整表与单元格显示语义色边框。' } }
  }
};

export const SizeSmall: Story = {
  args: {
    columns,
    data,
    size: 'sm'
  },
  parameters: {
    docs: { description: { story: '小尺寸：更紧凑的内边距与字号，适合高密度数据。' } }
  }
};

export const SizeMedium: Story = {
  args: {
    columns,
    data,
    size: 'md'
  },
  parameters: {
    docs: { description: { story: '中尺寸：默认尺寸，适用于大多数场景。' } }
  }
};

export const SizeLarge: Story = {
  args: {
    columns,
    data,
    size: 'lg'
  },
  parameters: {
    docs: { description: { story: '大尺寸：更大的内边距与字号，适合宽松阅读。' } }
  }
};

export const WithRender: Story = {
  args: {
    columns: renderColumns,
    data
  },
  parameters: {
    docs: {
      description: {
        story: '自定义单元格：通过列的 render 回调，根据状态值渲染不同语义色的文本。'
      }
    }
  }
};

export const Empty: Story = {
  args: {
    columns,
    data: [],
    emptyText: '暂无数据'
  },
  parameters: {
    docs: { description: { story: '空状态：无数据时跨列展示可配置的占位文案。' } }
  }
};

/* ---------------- 完整矩阵 ---------------- */

export const FullMatrix: Story = {
  args: {
    columns,
    data,
    size: 'md'
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        story:
          '**完整矩阵**：三种尺寸 × 斑马纹/边框/悬停高亮等状态，' +
          '另附自定义渲染与空数据示例。切换主题可查看 light × dark 效果。'
      }
    }
  },
  render: (args) => (
    <div style={{ display: 'grid', gap: 28 }}>
      <div style={{ display: 'grid', gap: 8 }}>
        <strong style={{ fontSize: 14 }}>小尺寸 · 斑马纹</strong>
        <Table {...args} size="sm" striped />
      </div>
      <div style={{ display: 'grid', gap: 8 }}>
        <strong style={{ fontSize: 14 }}>中尺寸 · 边框 + 悬停</strong>
        <Table {...args} size="md" bordered hoverable />
      </div>
      <div style={{ display: 'grid', gap: 8 }}>
        <strong style={{ fontSize: 14 }}>大尺寸 · 斑马纹 + 边框 + 悬停</strong>
        <Table {...args} size="lg" striped bordered hoverable />
      </div>
      <div style={{ display: 'grid', gap: 8 }}>
        <strong style={{ fontSize: 14 }}>自定义单元格渲染</strong>
        <Table {...args} columns={renderColumns} />
      </div>
      <div style={{ display: 'grid', gap: 8 }}>
        <strong style={{ fontSize: 14 }}>空数据</strong>
        <Table {...args} data={[]} />
      </div>
    </div>
  )
};
