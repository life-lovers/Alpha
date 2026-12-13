import { forwardRef } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import styles from './Divider.module.css';

export type DividerOrientation = 'horizontal' | 'vertical';
export type DividerSpacing = 'sm' | 'md' | 'lg';

export interface DividerProps extends HTMLAttributes<HTMLDivElement> {
  orientation?: DividerOrientation;
  label?: ReactNode;
  spacing?: DividerSpacing;
  dashed?: boolean;
}

export const Divider = forwardRef<HTMLDivElement, DividerProps>(function Divider(
  {
    orientation = 'horizontal',
    label,
    spacing = 'md',
    dashed = false,
    className,
    children,
    ...rest
  },
  ref
) {
  const isVertical = orientation === 'vertical';
  // 垂直方向不渲染标签；未显式传入 label 时兼容 children 写法。
  const content = label ?? children;
  const showLabel = !isVertical && content != null && content !== false;

  const classes = [
    styles.divider,
    styles[`orientation-${orientation}`],
    styles[`spacing-${spacing}`],
    dashed && styles.dashed,
    showLabel && styles.withLabel,
    className
  ]
    .filter(Boolean)
    .join(' ');

  // 有可见文字时用它作为读屏标签，用户显式传入的 aria-label 优先。
  const computedLabel =
    typeof content === 'string' && showLabel ? content : undefined;

  return (
    <div
      ref={ref}
      className={classes}
      role="separator"
      aria-orientation={orientation}
      aria-label={computedLabel}
      {...rest}
    >
      {showLabel && <span className={styles.label}>{content}</span>}
    </div>
  );
});
