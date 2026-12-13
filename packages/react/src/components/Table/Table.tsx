import { forwardRef } from 'react';
import type { ForwardedRef, ReactElement, ReactNode, Ref, TableHTMLAttributes } from 'react';
import styles from './Table.module.css';

export type TableSize = 'sm' | 'md' | 'lg';
export type TableAlign = 'left' | 'center' | 'right';

// 列定义：render 接收单元格原始值、当前行数据与行下标。
export interface TableColumn<T> {
  key: string;
  title: ReactNode;
  align?: TableAlign;
  width?: string;
  render?: (value: unknown, row: T, index: number) => ReactNode;
}

export interface TableProps<T extends Record<string, unknown>>
  extends Omit<TableHTMLAttributes<HTMLTableElement>, 'children'> {
  columns: Array<TableColumn<T>>;
  data: T[];
  size?: TableSize;
  striped?: boolean;
  bordered?: boolean;
  hoverable?: boolean;
  emptyText?: ReactNode;
  rowKey?: (row: T, index: number) => string;
}

// 泛型 forwardRef：先定义泛型函数，再断言为泛型组件签名，以保留调用侧的泛型推断。
function TableInner<T extends Record<string, unknown>>(
  {
    columns,
    data,
    size = 'md',
    striped = false,
    bordered = false,
    hoverable = false,
    emptyText = '暂无数据',
    rowKey = (_row, index) => String(index),
    className,
    ...rest
  }: TableProps<T>,
  ref: ForwardedRef<HTMLTableElement>
) {
  const classes = [
    styles.table,
    styles[`size-${size}`],
    striped && styles.striped,
    bordered && styles.bordered,
    hoverable && styles.hoverable,
    className
  ]
    .filter(Boolean)
    .join(' ');

  // 单元格类名：对齐方式由列配置决定。
  const cellClasses = (align?: TableAlign) =>
    [styles.cell, align ? styles[`align-${align}`] : ''].filter(Boolean).join(' ');

  return (
    <table ref={ref} className={classes} {...rest}>
      <thead className={styles.head}>
        <tr>
          {columns.map((column) => (
            <th
              key={column.key}
              scope="col"
              className={cellClasses(column.align)}
              style={column.width ? { width: column.width } : undefined}
            >
              {column.title}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className={styles.body}>
        {data.length === 0 ? (
          <tr>
            <td className={styles.empty} colSpan={columns.length}>
              {emptyText}
            </td>
          </tr>
        ) : (
          data.map((row, index) => (
            <tr key={rowKey(row, index)} className={styles.row}>
              {columns.map((column) => (
                <td key={column.key} className={cellClasses(column.align)}>
                  {column.render
                    ? column.render(row[column.key], row, index)
                    : (row[column.key] as ReactNode)}
                </td>
              ))}
            </tr>
          ))
        )}
      </tbody>
    </table>
  );
}

export const Table = forwardRef(TableInner) as <T extends Record<string, unknown>>(
  props: TableProps<T> & { ref?: Ref<HTMLTableElement> }
) => ReactElement | null;
