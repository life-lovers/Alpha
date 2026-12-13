import { forwardRef } from 'react';
import type { HTMLAttributes, KeyboardEvent, MouseEvent, ReactNode } from 'react';
import styles from './Card.module.css';

export type CardVariant = 'elevated' | 'outlined' | 'filled';
export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  padding?: CardPadding;
  interactive?: boolean;
  header?: ReactNode;
  footer?: ReactNode;
}

export const Card = forwardRef<HTMLDivElement, CardProps>(function Card(
  {
    variant = 'outlined',
    padding = 'md',
    interactive = false,
    header,
    footer,
    className,
    children,
    onClick,
    onKeyDown,
    tabIndex,
    ...rest
  },
  ref
) {
  const classes = [
    styles.card,
    styles[`variant-${variant}`],
    styles[`padding-${padding}`],
    interactive && styles.interactive,
    className
  ]
    .filter(Boolean)
    .join(' ');

  // Se interativo, expõe affordance de teclado (Enter/Espaço disparam onClick).
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (interactive && !event.defaultPrevented && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      onClick?.(event as unknown as MouseEvent<HTMLDivElement>);
    }
  };

  return (
    <div
      {...rest}
      ref={ref}
      className={classes}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      tabIndex={interactive ? (tabIndex ?? 0) : tabIndex}
      role={interactive && !rest.role ? 'button' : rest.role}
    >
      {header && <div className={styles.header}>{header}</div>}
      {children && <div className={styles.body}>{children}</div>}
      {footer && <div className={styles.footer}>{footer}</div>}
    </div>
  );
});
