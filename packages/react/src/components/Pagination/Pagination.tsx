import { forwardRef } from 'react';
import type { HTMLAttributes } from 'react';
import { Button } from '../Button/Button';
import styles from './Pagination.module.css';

export interface PaginationLocale {
  prev?: string;
  next?: string;
  total?: (total: number) => string;
}

// 原生 onChange 与分页回调签名冲突，用 Omit 去掉后再声明分页专用 onChange。
export interface PaginationProps extends Omit<HTMLAttributes<HTMLElement>, 'onChange'> {
  page: number;
  total: number;
  pageSize?: number;
  onChange: (page: number) => void;
  siblings?: number;
  showTotal?: boolean;
  disabled?: boolean;
  locale?: PaginationLocale;
}

// 生成页码序列：首尾页常驻，当前页两侧展开 siblings 页，缺口用省略号占位；
// 若只跳过一页则直接补上该页，避免出现「1 3」这类省略一个页码的情况。
function buildPages(current: number, count: number, siblings: number): Array<number | 'ellipsis'> {
  const keep = new Set<number>([1, count]);
  for (let i = Math.max(1, current - siblings); i <= Math.min(count, current + siblings); i++) {
    keep.add(i);
  }

  const result: Array<number | 'ellipsis'> = [];
  let prev = 0;
  for (let page = 1; page <= count; page++) {
    if (!keep.has(page)) continue;
    if (prev && page - prev > 1) {
      if (page - prev === 2) {
        result.push(prev + 1);
      } else {
        result.push('ellipsis');
      }
    }
    result.push(page);
    prev = page;
  }
  return result;
}

export const Pagination = forwardRef<HTMLElement, PaginationProps>(function Pagination(
  {
    page,
    total,
    pageSize = 10,
    onChange,
    siblings = 1,
    showTotal = false,
    disabled = false,
    locale,
    className,
    ...rest
  },
  ref
) {
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const current = Math.min(Math.max(1, page), pageCount);
  const prevLabel = locale?.prev ?? '上一页';
  const nextLabel = locale?.next ?? '下一页';
  const totalLabel = locale?.total ?? ((count: number) => `共 ${count} 条`);
  const pages = buildPages(current, pageCount, siblings);

  // 统一跳转：禁用、越界或点击当前页时不触发回调。
  const goTo = (target: number) => {
    if (disabled || target < 1 || target > pageCount || target === current) return;
    onChange(target);
  };

  const classes = [styles.pagination, className].filter(Boolean).join(' ');

  return (
    <nav
      {...rest}
      ref={ref}
      className={classes}
      role="navigation"
      aria-label="分页"
    >
      {showTotal && <span className={styles.total}>{totalLabel(total)}</span>}
      <ul className={styles.list}>
        <li>
          <Button
            variant="tertiary"
            size="sm"
            className={styles.navButton}
            aria-label={prevLabel}
            disabled={disabled || current === 1}
            onClick={() => goTo(current - 1)}
          >
            {prevLabel}
          </Button>
        </li>
        {pages.map((item, index) =>
          item === 'ellipsis' ? (
            <li key={`ellipsis-${index}`} className={styles.ellipsis} aria-hidden="true">
              …
            </li>
          ) : (
            <li key={item}>
              <Button
                variant={item === current ? 'primary' : 'tertiary'}
                size="sm"
                className={`${styles.pageButton} ${item === current ? styles.active : ''}`}
                aria-label={`第 ${item} 页`}
                aria-current={item === current ? 'page' : undefined}
                disabled={disabled}
                onClick={() => goTo(item)}
              >
                {item}
              </Button>
            </li>
          )
        )}
        <li>
          <Button
            variant="tertiary"
            size="sm"
            className={styles.navButton}
            aria-label={nextLabel}
            disabled={disabled || current === pageCount}
            onClick={() => goTo(current + 1)}
          >
            {nextLabel}
          </Button>
        </li>
      </ul>
    </nav>
  );
});
