import { forwardRef, useId } from 'react';
import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';
import styles from './Tooltip.module.css';

export type TooltipPlacement = 'top' | 'bottom' | 'left' | 'right';

// HTMLAttributes 自带 content?: string（RDFa），与这里的 ReactNode 冲突，故用 Omit 去掉。
export interface TooltipProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'content'> {
  content: ReactNode;
  placement?: TooltipPlacement;
  children: ReactNode;
  disabled?: boolean;
  delay?: number;
}

export const Tooltip = forwardRef<HTMLSpanElement, TooltipProps>(function Tooltip(
  {
    content,
    placement = 'top',
    children,
    disabled = false,
    delay = 200,
    className,
    style,
    tabIndex = 0,
    ...rest
  },
  ref
) {
  const baseId = useId();
  const tooltipId = `${baseId}-tooltip`;

  // 延迟说明：这里不引入 JS 定时器，而是把 delay 作为 CSS 变量（--tooltip-delay）
  // 传给气泡，由 transition-delay 实现同样的显示延迟；隐藏时立即生效。
  // 这样既避免了 setTimeout 的清理与竞态，又保留了按毫秒配置的 delay API。
  const mergedStyle = {
    ...style,
    '--tooltip-delay': `${delay}ms`
  } as CSSProperties;

  const rootClasses = [styles.root, className].filter(Boolean).join(' ');
  const bubbleClasses = [styles.bubble, styles[`placement-${placement}`]]
    .filter(Boolean)
    .join(' ');

  // 默认可聚焦，保证纯文本触发时键盘也能看到提示；传入 tabIndex（如 -1）可覆盖。
  return (
    <span
      {...rest}
      ref={ref}
      className={rootClasses}
      style={mergedStyle}
      tabIndex={disabled ? undefined : tabIndex}
      aria-describedby={disabled ? undefined : tooltipId}
    >
      {children}
      {!disabled && (
        <span id={tooltipId} role="tooltip" className={bubbleClasses}>
          {content}
        </span>
      )}
    </span>
  );
});
