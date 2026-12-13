// Table 组件测试：验证表头/行数、emptyText、自定义 render 单元格。
import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { Table } from '../../components/Table/Table';

type Row = {
  name: string;
  age: number;
};

const columns = [
  { key: 'name', title: '姓名' },
  { key: 'age', title: '年龄' }
];

const data: Row[] = [
  { name: '张三', age: 18 },
  { name: '李四', age: 20 }
];

describe('Table', () => {
  it('渲染表头与数据行', () => {
    render(<Table columns={columns} data={data} />);

    expect(screen.getAllByRole('columnheader')).toHaveLength(2);
    expect(screen.getByRole('columnheader', { name: '姓名' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: '年龄' })).toBeInTheDocument();

    // 行数 = 1 行表头 + 2 行数据。
    const rows = within(screen.getByRole('table')).getAllByRole('row');
    expect(rows).toHaveLength(3);
    expect(screen.getByText('张三')).toBeInTheDocument();
    expect(screen.getByText('20')).toBeInTheDocument();
  });

  it('data 为空时展示 emptyText', () => {
    render(<Table columns={columns} data={[]} emptyText="暂无记录" />);

    expect(screen.getByText('暂无记录')).toBeInTheDocument();
    expect(screen.queryByText('张三')).not.toBeInTheDocument();
  });

  it('使用默认 emptyText', () => {
    render(<Table columns={columns} data={[]} />);

    expect(screen.getByText('暂无数据')).toBeInTheDocument();
  });

  it('调用自定义 render 渲染单元格内容', () => {
    const columnsWithRender = [
      { key: 'name', title: '姓名' },
      {
        key: 'age',
        title: '年龄',
        render: (value: unknown) => `${value} 岁`
      }
    ];
    render(<Table columns={columnsWithRender} data={data} />);

    expect(screen.getByText('18 岁')).toBeInTheDocument();
    expect(screen.getByText('20 岁')).toBeInTheDocument();
  });
});
