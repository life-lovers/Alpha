import { forwardRef, useCallback, useEffect, useId, useRef } from 'react';
import type {
  HTMLAttributes,
  KeyboardEvent as ReactKeyboardEvent,
  MouseEvent,
  MutableRefObject,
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

// 对话框内可参与 Tab 顺序的元素，排除显式 tabindex="-1" 的元素。
const FOCUSABLE_SELECTOR =
  'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

// 隐藏判定：元素自身或任一祖先被 hidden / aria-hidden / display:none / visibility:hidden 隐藏。
function isHidden(element: HTMLElement): boolean {
  let current: HTMLElement | null = element;
  while (current) {
    if (current.hidden || current.getAttribute('aria-hidden') === 'true') {
      return true;
    }
    const style = window.getComputedStyle(current);
    if (
      style.display === 'none' ||
      style.visibility === 'hidden' ||
      style.visibility === 'collapse'
    ) {
      return true;
    }
    current = current.parentElement;
  }
  return false;
}

// 可聚焦判定：命中选择器、未禁用、非负 tabindex 且未被隐藏。
function isFocusable(element: HTMLElement): boolean {
  if (!element.matches(FOCUSABLE_SELECTOR)) {
    return false;
  }
  if (element.hasAttribute('disabled') || (element as HTMLButtonElement).disabled === true) {
    return false;
  }
  if (element.tabIndex < 0) {
    return false;
  }
  return !isHidden(element);
}

// 按 DOM 顺序返回面板内当前真正可聚焦的元素。
function getFocusableElements(panel: HTMLElement): HTMLElement[] {
  return Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(isFocusable);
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
  const panelRef = useRef<HTMLDivElement | null>(null);
  // 打开前的焦点元素，关闭或卸载时用于恢复。
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);
  // 用 ref 保存最新 onClose，让焦点/滚动副作用只依赖 open，回调身份变化不会打断焦点。
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // 合并 forwardRef 与内部面板引用。
  const setPanelRef = useCallback(
    (node: HTMLDivElement | null) => {
      panelRef.current = node;
      if (typeof ref === 'function') {
        ref(node);
      } else if (ref) {
        (ref as MutableRefObject<HTMLDivElement | null>).current = node;
      }
    },
    [ref]
  );

  useEffect(() => {
    if (!open) {
      return;
    }

    // 记录打开前的 document.activeElement，必须在移入焦点之前取。
    previouslyFocusedRef.current = document.activeElement as HTMLElement | null;

    // 打开时锁定页面滚动，并在关闭或卸载时恢复原值。
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // 焦点移入对话框：优先第一个可聚焦元素，否则聚焦面板本身。
    const panel = panelRef.current;
    if (panel) {
      const focusable = getFocusableElements(panel);
      (focusable[0] ?? panel).focus();
    }

    // 单一 document 监听器同时负责 Escape 与 Tab 陷阱；面板上的 Escape 会
    // stopPropagation，因此同一按键不会触发两次 onClose。
    const handleDocumentKeyDown = (event: KeyboardEvent) => {
      // 尊重调用方 onKeyDown 中的 preventDefault。
      if (event.defaultPrevented) {
        return;
      }

      if (event.key === 'Escape') {
        onCloseRef.current();
        return;
      }

      if (event.key !== 'Tab') {
        return;
      }

      const currentPanel = panelRef.current;
      if (!currentPanel) {
        return;
      }

      // 接管默认 Tab 行为，保证焦点只在面板内循环。
      event.preventDefault();
      const focusable = getFocusableElements(currentPanel);
      if (focusable.length === 0) {
        currentPanel.focus();
        return;
      }

      const activeIndex = focusable.indexOf(document.activeElement as HTMLElement);
      const nextIndex = event.shiftKey
        ? activeIndex <= 0
          ? focusable.length - 1
          : activeIndex - 1
        : activeIndex === -1 || activeIndex === focusable.length - 1
          ? 0
          : activeIndex + 1;
      focusable[nextIndex].focus();
    };
    document.addEventListener('keydown', handleDocumentKeyDown);

    return () => {
      document.removeEventListener('keydown', handleDocumentKeyDown);
      document.body.style.overflow = previousOverflow;

      const previous = previouslyFocusedRef.current;
      previouslyFocusedRef.current = null;
      // 仅在打开前的元素仍在文档中且可聚焦时恢复焦点。
      if (
        previous &&
        previous !== document.body &&
        document.contains(previous) &&
        isFocusable(previous)
      ) {
        previous.focus();
      }
    };
  }, [open]);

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
        ref={setPanelRef}
        className={classes}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-label={title ? undefined : '对话框'}
        tabIndex={-1}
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
