import { forwardRef, useId, useState } from 'react';
import type { CSSProperties, ChangeEvent, InputHTMLAttributes, ReactNode } from 'react';
import styles from './Slider.module.css';

export type SliderVariant = 'primary' | 'success' | 'warning' | 'critical';
export type SliderSize = 'sm' | 'md' | 'lg';

// 原生 input 的 size 是 number（字符宽度）；这里复用为衣服尺码语义，故用 Omit 去掉。
export interface SliderProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  size?: SliderSize;
  label?: ReactNode;
  showValue?: boolean;
  unit?: string;
  variant?: SliderVariant;
}

// 把原生 input 的 string | number | readonly string[] 统一换算为数值。
function toNumber(value: string | number | readonly string[] | undefined): number {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : 0;
  }
  if (typeof value === 'string') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

export const Slider = forwardRef<HTMLInputElement, SliderProps>(function Slider(
  {
    size = 'md',
    variant = 'primary',
    label,
    showValue = false,
    unit = '',
    min = 0,
    max = 100,
    value,
    defaultValue,
    onChange,
    className,
    disabled,
    id,
    ...rest
  },
  ref
) {
  // 生成稳定的 id，用于把 <label> 关联到 <input>。
  const generatedId = useId();
  const inputId = id ?? generatedId;

  // 非受控模式下用本地状态同步已填充比例，保证拖动时渐变跟随。
  const [uncontrolledValue, setUncontrolledValue] = useState<number>(() =>
    toNumber(defaultValue ?? min)
  );

  const numericMin = toNumber(min);
  const numericMax = toNumber(max) > numericMin ? toNumber(max) : numericMin + 1;
  const isControlled = value !== undefined;
  const currentValue = toNumber(isControlled ? value : uncontrolledValue);
  const clampedValue = Math.min(Math.max(currentValue, numericMin), numericMax);
  const percent = ((clampedValue - numericMin) / (numericMax - numericMin)) * 100;

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (!isControlled) {
      setUncontrolledValue(toNumber(event.currentTarget.value));
    }
    onChange?.(event);
  };

  const classes = [
    styles.slider,
    styles[`size-${size}`],
    styles[`variant-${variant}`],
    disabled && styles.disabled,
    className
  ]
    .filter(Boolean)
    .join(' ');

  // 原生 range 已自带 aria-valuenow，这里补充带单位的完整读法。
  const valueText = `${Math.round(clampedValue)}${unit}`;

  return (
    <div className={classes}>
      {(label != null || showValue) && (
        <div className={styles.meta}>
          {label != null && (
            <label className={styles.label} htmlFor={inputId}>
              {label}
            </label>
          )}
          {showValue && (
            <span id={`${inputId}-value`} className={styles.value} aria-hidden="true">
              {valueText}
            </span>
          )}
        </div>
      )}
      <input
        {...rest}
        ref={ref}
        id={inputId}
        type="range"
        min={min}
        max={max}
        value={isControlled ? value : undefined}
        defaultValue={isControlled ? undefined : defaultValue}
        disabled={disabled}
        onChange={handleChange}
        className={styles.input}
        style={{ '--slider-progress': `${percent}%` } as CSSProperties}
        aria-valuetext={valueText}
      />
    </div>
  );
});
