import { forwardRef } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import styles from './Toast.module.css';

export type ToastVariant = 'info' | 'success' | 'warning' | 'critical';

export interface ToastProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  variant?: ToastVariant;
  title?: ReactNode;
  icon?: ReactNode;
  dismissible?: boolean;
  onDismiss?: () => void;
  action?: ReactNode;
}

// 每种变体的默认内联图标，均为装饰性内容（aria-hidden），不参与无障碍树。
// 生产环境可通过 icon 属性传入图标库中的组件覆盖。
const defaultIcons: Record<ToastVariant, ReactNode> = {
  info: (
    <svg viewBox="0 0 24 24" fill="none" width="100%" height="100%" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
      <path d="M12 11v5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="12" cy="7.5" r="1" fill="currentColor" />
    </svg>
  ),
  success: (
    <svg viewBox="0 0 24 24" fill="none" width="100%" height="100%" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
      <path
        d="M8 12l3 3 5-6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  ),
  warning: (
    <svg viewBox="0 0 24 24" fill="none" width="100%" height="100%" aria-hidden="true">
      <path
        d="M12 4L2.5 20h19L12 4z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M12 10v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="12" cy="17.5" r="1" fill="currentColor" />
    </svg>
  ),
  critical: (
    <svg viewBox="0 0 24 24" fill="none" width="100%" height="100%" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
      <path
        d="M9 9l6 6M15 9l-6 6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
};

// 右上角关闭按钮的内联叉形图标。
const closeIcon = (
  <svg viewBox="0 0 24 24" fill="none" width="100%" height="100%" aria-hidden="true">
    <path
      d="M6 6l12 12M18 6L6 18"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

export const Toast = forwardRef<HTMLDivElement, ToastProps>(function Toast(
  {
    variant = 'info',
    title,
    icon,
    dismissible = false,
    onDismiss,
    action,
    className,
    children,
    ...rest
  },
  ref
) {
  // 警告/危险需要立即播报，使用 alert + assertive；其余使用 status + polite。
  const isAssertive = variant === 'warning' || variant === 'critical';

  const classes = [
    styles.toast,
    styles[`variant-${variant}`],
    dismissible && styles.dismissible,
    className
  ]
    .filter(Boolean)
    .join(' ');

  const iconNode = icon ?? defaultIcons[variant];

  return (
    <div
      {...rest}
      ref={ref}
      role={isAssertive ? 'alert' : 'status'}
      aria-live={isAssertive ? 'assertive' : 'polite'}
      className={classes}
    >
      <span className={styles.icon} aria-hidden="true">
        {iconNode}
      </span>
      <div className={styles.content}>
        {title != null && <div className={styles.title}>{title}</div>}
        {children != null && <div className={styles.message}>{children}</div>}
        {action != null && <div className={styles.action}>{action}</div>}
      </div>
      {dismissible && (
        <button
          type="button"
          className={styles.dismiss}
          aria-label="关闭通知"
          onClick={onDismiss}
        >
          {closeIcon}
        </button>
      )}
    </div>
  );
});
