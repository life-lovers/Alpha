import { forwardRef, useId } from 'react';
import type { InputHTMLAttributes, ReactNode } from 'react';
import styles from './Checkbox.module.css';

// 原生 checkbox 自带 type/size 语义，这里由组件固定 type="checkbox"、尺寸由设计系统统一，故用 Omit 去掉。
export interface CheckboxProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  label?: ReactNode;
  helperText?: ReactNode;
  error?: boolean;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  {
    label,
    helperText,
    error = false,
    className,
    disabled,
    id,
    ...rest
  },
  ref
) {
  // 生成稳定的 id，用于把 <label> 和 aria-describedby 关联到 <input>。
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const helperId = `${inputId}-helper`;

  const inputClasses = [styles.input, error && styles.error, className].filter(Boolean).join(' ');
  const labelClasses = [styles.label, disabled && styles.disabled].filter(Boolean).join(' ');

  return (
    <div className={styles.field}>
      <label className={labelClasses} htmlFor={inputId}>
        <input
          {...rest}
          ref={ref}
          id={inputId}
          type="checkbox"
          disabled={disabled}
          className={inputClasses}
          aria-invalid={error || undefined}
          aria-describedby={helperText ? helperId : rest['aria-describedby']}
        />
        <span className={styles.box} aria-hidden="true" />
        {label && <span className={styles.labelText}>{label}</span>}
      </label>
      {helperText && (
        <span id={helperId} className={`${styles.helperText} ${error ? styles.helperError : ''}`}>
          {helperText}
        </span>
      )}
    </div>
  );
});
