import { forwardRef } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import styles from './Badge.module.css';

export type BadgeVariant =
  | 'neutral'
  | 'primary'
  | 'success'
  | 'warning'
  | 'critical'
  | 'info';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  dot?: boolean;
  icon?: ReactNode;
}

const variantLabels: Record<BadgeVariant, string> = {
  neutral: '中性',
  primary: '主要',
  success: '成功',
  warning: '注意',
  critical: '严重',
  info: '信息'
};

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  { variant = 'neutral', dot = false, icon, className, children, ...rest },
  ref
) {
  const classes = [styles.badge, styles[`variant-${variant}`], className]
    .filter(Boolean)
    .join(' ');

  return (
    <span {...rest} ref={ref} className={classes}>
      {(dot || icon) && (
        <span className={styles.marker} aria-hidden="true">
          {icon ?? (dot ? <span className={styles.dot} /> : null)}
        </span>
      )}
      {children}
    </span>
  );
});

// 暴露每种变体的可读标签（便于消费方用于 tooltip/aria）。
export const getBadgeVariantLabel = (variant: BadgeVariant): string => variantLabels[variant];
