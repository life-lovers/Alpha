import { forwardRef } from 'react';
import type { HTMLAttributes } from 'react';
import styles from './Spinner.module.css';

export type SpinnerSize = 'sm' | 'md' | 'lg';

export type SpinnerVariant = 'primary' | 'neutral';

export interface SpinnerProps extends HTMLAttributes<HTMLSpanElement> {
  size?: SpinnerSize;
  variant?: SpinnerVariant;
  /** 供屏幕阅读器与 aria-label 使用的中文文案，默认「加载中」。 */
  label?: string;
}

export const Spinner = forwardRef<HTMLSpanElement, SpinnerProps>(function Spinner(
  {
    size = 'md',
    variant = 'primary',
    label = '加载中',
    className,
    ...rest
  },
  ref
) {
  const classes = [
    styles.spinner,
    styles[`size-${size}`],
    styles[`variant-${variant}`],
    className
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <span ref={ref} className={classes} role="status" aria-label={label} {...rest}>
      <span className={styles.ring} aria-hidden="true" />
      <span className={styles.srOnly}>{label}</span>
    </span>
  );
});
