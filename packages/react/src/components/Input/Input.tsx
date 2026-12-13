import { forwardRef, useId } from 'react';
import type { InputHTMLAttributes, ReactNode } from 'react';
import styles from './Input.module.css';

export type InputSize = 'sm' | 'md' | 'lg';
export type InputVariant = 'default' | 'filled';

// `size` 在原生 input 是 number（字符宽度）；这里复用为 clothing size，故 Omit 掉。
export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  variant?: InputVariant;
  size?: InputSize;
  label?: ReactNode;
  helperText?: ReactNode;
  error?: boolean;
  fullWidth?: boolean;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    variant = 'default',
    size = 'md',
    label,
    helperText,
    error = false,
    fullWidth = false,
    iconLeft,
    iconRight,
    className,
    disabled,
    id,
    ...rest
  },
  ref
) {
  // id estável para associar <label> e aria-describedby ao <input>.
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const helperId = `${inputId}-helper`;

  const inputClasses = [
    styles.input,
    styles[`variant-${variant}`],
    styles[`size-${size}`],
    error && styles.error,
    iconLeft && styles.hasIconLeft,
    iconRight && styles.hasIconRight,
    disabled && styles.disabled,
    className
  ]
    .filter(Boolean)
    .join(' ');

  const fieldClasses = [styles.field, fullWidth && styles.fullWidth].filter(Boolean).join(' ');

  return (
    <div className={fieldClasses}>
      {label && (
        <label className={styles.label} htmlFor={inputId}>
          {label}
        </label>
      )}
      <div className={styles.control}>
        {iconLeft && (
          <span className={`${styles.icon} ${styles.iconLeft}`} aria-hidden="true">
            {iconLeft}
          </span>
        )}
        <input
          {...rest}
          ref={ref}
          id={inputId}
          disabled={disabled}
          className={inputClasses}
          aria-invalid={error || undefined}
          aria-describedby={helperText ? helperId : rest['aria-describedby']}
        />
        {iconRight && (
          <span className={`${styles.icon} ${styles.iconRight}`} aria-hidden="true">
            {iconRight}
          </span>
        )}
      </div>
      {helperText && (
        <span id={helperId} className={`${styles.helperText} ${error ? styles.helperError : ''}`}>
          {helperText}
        </span>
      )}
    </div>
  );
});
