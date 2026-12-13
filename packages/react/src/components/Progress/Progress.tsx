import { forwardRef, useId } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import styles from './Progress.module.css';

export type ProgressVariant = 'primary' | 'success' | 'warning' | 'critical';

export type ProgressSize = 'sm' | 'md' | 'lg';

export interface ProgressProps
  extends Omit<
    HTMLAttributes<HTMLDivElement>,
    'aria-valuenow' | 'aria-valuemin' | 'aria-valuemax' | 'aria-labelledby'
  > {
  value?: number;
  max?: number;
  variant?: ProgressVariant;
  size?: ProgressSize;
  label?: ReactNode;
  showValue?: boolean;
}

export const Progress = forwardRef<HTMLDivElement, ProgressProps>(function Progress(
  {
    value = 0,
    max = 100,
    variant = 'primary',
    size = 'md',
    label,
    showValue = false,
    className,
    ...rest
  },
  ref
) {
  // 标签的可访问名称关联 id；仅在传入 label 时挂到 aria-labelledby 上。
  const labelId = useId();

  // 防止 max 为 0 或负数导致除零；数值按 [0, max] 夹紧后再换算百分比。
  const safeMax = max > 0 ? max : 100;
  const clampedValue = Math.min(Math.max(value, 0), safeMax);
  const percent = (clampedValue / safeMax) * 100;

  const classes = [styles.progress, styles[`size-${size}`], className]
    .filter(Boolean)
    .join(' ');

  const fillClasses = [styles.fill, styles[`variant-${variant}`]].filter(Boolean).join(' ');

  return (
    <div
      {...rest}
      ref={ref}
      className={classes}
      role="progressbar"
      aria-valuenow={clampedValue}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-labelledby={label != null ? labelId : undefined}
    >
      {(label != null || showValue) && (
        <div className={styles.meta}>
          {label != null && (
            <span id={labelId} className={styles.label}>
              {label}
            </span>
          )}
          {showValue && (
            <span className={styles.value} aria-hidden="true">
              {`${Math.round(percent)}%`}
            </span>
          )}
        </div>
      )}
      <div className={styles.track}>
        <div className={fillClasses} style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
});
