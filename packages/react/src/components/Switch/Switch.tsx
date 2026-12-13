import { forwardRef, useId } from 'react';
import type { ChangeEventHandler, InputHTMLAttributes, ReactNode } from 'react';
import styles from './Switch.module.css';

// 原生 checkbox 自带 type/size 语义，这里由组件固定 type="checkbox"、尺寸由设计系统统一，故用 Omit 去掉。
// checked / defaultChecked / onChange / disabled 沿用原生同名属性，此处显式声明以明确组件 API。
export interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: ChangeEventHandler<HTMLInputElement>;
  label?: ReactNode;
  helperText?: ReactNode;
  size?: 'sm' | 'md';
  disabled?: boolean;
}

export const Switch = forwardRef<HTMLInputElement, SwitchProps>(function Switch(
  {
    label,
    helperText,
    size = 'md',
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

  const inputClasses = [styles.input, className].filter(Boolean).join(' ');
  const trackClasses = [styles.track, styles[`size-${size}`]].filter(Boolean).join(' ');
  const labelClasses = [styles.label, disabled && styles.disabled].filter(Boolean).join(' ');

  return (
    <div className={styles.field}>
      <label className={labelClasses} htmlFor={inputId}>
        <input
          {...rest}
          ref={ref}
          id={inputId}
          type="checkbox"
          role="switch"
          disabled={disabled}
          className={inputClasses}
          aria-describedby={helperText ? helperId : rest['aria-describedby']}
        />
        <span className={trackClasses} aria-hidden="true">
          <span className={styles.thumb} />
        </span>
        {label && <span className={styles.labelText}>{label}</span>}
      </label>
      {helperText && (
        <span id={helperId} className={styles.helperText}>
          {helperText}
        </span>
      )}
    </div>
  );
});
