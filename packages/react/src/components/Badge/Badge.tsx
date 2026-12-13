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
  neutral: 'neutro',
  primary: 'primário',
  success: 'sucesso',
  warning: 'atenção',
  critical: 'crítico',
  info: 'informação'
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

// Expõe o rótulo legível de cada variante (útil p/ tooltip/aria em consumers).
export const getBadgeVariantLabel = (variant: BadgeVariant): string => variantLabels[variant];
