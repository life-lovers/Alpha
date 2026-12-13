import { forwardRef, useId } from 'react';
import type { ReactNode, SelectHTMLAttributes } from 'react';
import styles from './Select.module.css';

export type SelectSize = 'sm' | 'md' | 'lg';
export type SelectVariant = 'default' | 'filled';

export interface SelectOption {
  value: string;
  label: ReactNode;
  disabled?: boolean;
}

// 原生 select 的 size 是 number（可见行数）；这里复用为衣服尺码语义，故用 Omit 去掉。
export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  variant?: SelectVariant;
  size?: SelectSize;
  label?: ReactNode;
  helperText?: ReactNode;
  error?: boolean;
  fullWidth?: boolean;
  options: SelectOption[];
  placeholder?: string;
  iconLeft?: ReactNode;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  {
    variant = 'default',
    size = 'md',
    label,
    helperText,
    error = false,
    fullWidth = false,
    options,
    placeholder,
    iconLeft,
    className,
    disabled,
    id,
    ...rest
  },
  ref
) {
  // 生成稳定的 id，用于把 <label> 和 aria-describedby 关联到 <select>。
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const helperId = `${selectId}-helper`;

  const selectClasses = [
    styles.select,
    styles[`variant-${variant}`],
    styles[`size-${size}`],
    error && styles.error,
    iconLeft && styles.hasIconLeft,
    disabled && styles.disabled,
    className
  ]
    .filter(Boolean)
    .join(' ');

  const fieldClasses = [styles.field, fullWidth && styles.fullWidth].filter(Boolean).join(' ');

  return (
    <div className={fieldClasses}>
      {label && (
        <label className={styles.label} htmlFor={selectId}>
          {label}
        </label>
      )}
      <div className={styles.control}>
        {iconLeft && (
          <span className={`${styles.icon} ${styles.iconLeft}`} aria-hidden="true">
            {iconLeft}
          </span>
        )}
        <select
          {...rest}
          ref={ref}
          id={selectId}
          disabled={disabled}
          className={selectClasses}
          aria-invalid={error || undefined}
          aria-describedby={helperText ? helperId : rest['aria-describedby']}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((option) => (
            <option key={option.value} value={option.value} disabled={option.disabled}>
              {option.label}
            </option>
          ))}
        </select>
        <span className={`${styles.icon} ${styles.arrow}`} aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" width="100%" height="100%" aria-hidden="true">
            <path
              d="M6 9l6 6 6-6"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </div>
      {helperText && (
        <span id={helperId} className={`${styles.helperText} ${error ? styles.helperError : ''}`}>
          {helperText}
        </span>
      )}
    </div>
  );
});
