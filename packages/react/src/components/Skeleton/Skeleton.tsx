import { forwardRef } from 'react';
import type { HTMLAttributes } from 'react';
import styles from './Skeleton.module.css';

export type SkeletonVariant = 'text' | 'rect' | 'circle';

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  variant?: SkeletonVariant;
  width?: string | number;
  height?: string | number;
  /** variant 为 text 时的行数，默认 3。 */
  lines?: number;
  animated?: boolean;
  /** variant 为 circle 时的直径。 */
  circleSize?: string | number;
}

// 数字按 px 处理，字符串原样透传（支持 %、rem 等单位）。
function toCssLength(value: string | number | undefined): string | undefined {
  if (value == null) return undefined;
  return typeof value === 'number' ? `${value}px` : value;
}

export const Skeleton = forwardRef<HTMLDivElement, SkeletonProps>(function Skeleton(
  {
    variant = 'text',
    width,
    height,
    lines = 3,
    animated = true,
    circleSize,
    className,
    style,
    ...rest
  },
  ref
) {
  const classes = [
    styles.skeleton,
    styles[`variant-${variant}`],
    animated && styles.animated,
    className
  ]
    .filter(Boolean)
    .join(' ');

  // lines 至少为 1 行并向下取整，避免小数行数导致渲染异常。
  const safeLines = Math.max(1, Math.floor(lines));
  const cssWidth = toCssLength(width);
  const cssHeight = toCssLength(height);
  const cssCircleSize = toCssLength(circleSize);

  // 纯视觉占位，对辅助技术隐藏；外层容器可用 aria-busy 表明加载态。
  if (variant === 'circle') {
    return (
      <div
        {...rest}
        ref={ref}
        className={classes}
        style={{ width: cssCircleSize, height: cssCircleSize, ...style }}
        aria-hidden="true"
      />
    );
  }

  if (variant === 'rect') {
    return (
      <div
        {...rest}
        ref={ref}
        className={classes}
        style={{ width: cssWidth, height: cssHeight, ...style }}
        aria-hidden="true"
      />
    );
  }

  // text：循环渲染多行，最后一行宽度 60% 模拟自然段落收尾。
  return (
    <div
      {...rest}
      ref={ref}
      className={classes}
      style={{ width: cssWidth, ...style }}
      aria-hidden="true"
    >
      {Array.from({ length: safeLines }, (_, index) => (
        <div
          key={index}
          className={styles.line}
          style={{
            height: cssHeight,
            ...(index === safeLines - 1 && safeLines > 1 ? { width: '60%' } : {})
          }}
        />
      ))}
    </div>
  );
});
