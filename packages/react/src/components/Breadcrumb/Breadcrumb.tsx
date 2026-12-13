import { forwardRef } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import styles from './Breadcrumb.module.css';

export interface BreadcrumbItem {
  label: ReactNode;
  href?: string;
  onClick?: () => void;
}

export interface BreadcrumbProps extends HTMLAttributes<HTMLElement> {
  items: BreadcrumbItem[];
  separator?: ReactNode;
  maxItems?: number;
}

// maxItems 溢出时用于占位的中间折叠项，与真实项区分。
type DisplayEntry = { kind: 'item'; item: BreadcrumbItem } | { kind: 'ellipsis' };

export const Breadcrumb = forwardRef<HTMLElement, BreadcrumbProps>(function Breadcrumb(
  {
    items,
    separator = '/',
    maxItems,
    className,
    ...rest
  },
  ref
) {
  // 超出 maxItems 时保留首尾、中间折叠为一个省略号。
  let displayEntries: DisplayEntry[];
  let omittedCount = 0;

  if (maxItems != null && maxItems >= 2 && items.length > maxItems) {
    const tailCount = maxItems - 2;
    omittedCount = items.length - 1 - tailCount;
    displayEntries = [
      { kind: 'item', item: items[0] },
      { kind: 'ellipsis' },
      ...items.slice(items.length - tailCount).map((item) => ({ kind: 'item' as const, item }))
    ];
  } else if (maxItems === 1 && items.length > 1) {
    omittedCount = items.length - 1;
    displayEntries = [{ kind: 'item', item: items[items.length - 1] }];
  } else {
    displayEntries = items.map((item) => ({ kind: 'item', item }));
  }

  const classes = [styles.breadcrumb, className].filter(Boolean).join(' ');

  return (
    <nav
      {...rest}
      ref={ref}
      aria-label="面包屑"
      className={classes}
    >
      <ol className={styles.list}>
        {displayEntries.map((entry, index) => {
          const isLast = index === displayEntries.length - 1;

          if (entry.kind === 'ellipsis') {
            return (
              <li key="ellipsis" className={styles.item}>
                <span className={styles.ellipsis} aria-hidden="true">
                  …
                </span>
                <span className={styles.srOnly}>省略了 {omittedCount} 项</span>
              </li>
            );
          }

          const { item } = entry;
          return (
            <li key={index} className={styles.item}>
              {isLast ? (
                <span className={styles.current} aria-current="page">
                  {item.label}
                </span>
              ) : item.href ? (
                <a className={styles.link} href={item.href} onClick={item.onClick}>
                  {item.label}
                </a>
              ) : (
                <button type="button" className={styles.link} onClick={item.onClick}>
                  {item.label}
                </button>
              )}
              {!isLast && (
                <span className={styles.separator} aria-hidden="true">
                  {separator}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
});
