import { forwardRef, useEffect, useId } from 'react';
import type {
  HTMLAttributes,
  KeyboardEvent as ReactKeyboardEvent,
  MouseEvent,
  ReactNode
} from 'react';
import styles from './Modal.module.css';

export type ModalSize = 'sm' | 'md' | 'lg';

export interface ModalProps
  extends Omit<
    HTMLAttributes<HTMLDivElement>,
    'title' | 'role' | 'aria-modal' | 'aria-labelledby' | 'aria-label'
  > {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  size?: ModalSize;
}

export const Modal = forwardRef<HTMLDivElement, ModalProps>(function Modal(
  {
    open,
    onClose,
    title,
    children,
    footer,
    size = 'md',
    className,
    onKeyDown,
    ...rest
  },
  ref
) {
  const baseId = useId();
  const titleId = `${baseId}-title`;

  useEffect(() => {
    if (!open) {
      return;
    }

    // 打开时锁定页面滚动，并在关闭或卸载时恢复原值。
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleDocumentKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleDocumentKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleDocumentKeyDown);
    };
  }, [open, onClose]);

  // 只有直接点击遮罩才关闭，点击面板内部不关闭。
  const handleOverlayClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (!event.defaultPrevented && event.key === 'Escape') {
      event.preventDefault();
      // 避免面板与 document 上的监听器重复触发关闭。
      event.stopPropagation();
      onClose();
    }
  };

  if (!open) {
    return null;
  }

  const classes = [styles.panel, styles[`size-${size}`], className]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={styles.overlay} onClick={handleOverlayClick}>
      <div
        {...rest}
        ref={ref}
        className={classes}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-label={title ? undefined : '对话框'}
        onKeyDown={handleKeyDown}
      >
        <header className={styles.header}>
          {title && (
            <h2 id={titleId} className={styles.title}>
              {title}
            </h2>
          )}
          <button
            type="button"
            className={styles.close}
            onClick={onClose}
            aria-label="关闭对话框"
          >
            <svg viewBox="0 0 24 24" fill="none" width="20" height="20" aria-hidden="true">
              <path
                d="M6 6l12 12M18 6L6 18"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </header>
        <div className={styles.body}>{children}</div>
        {footer && <footer className={styles.footer}>{footer}</footer>}
      </div>
    </div>
  );
});
