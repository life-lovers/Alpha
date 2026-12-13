import { forwardRef, useCallback, useEffect, useId, useRef, useState } from 'react';
import type { HTMLAttributes, KeyboardEvent as ReactKeyboardEvent, ReactNode } from 'react';
import styles from './Popover.module.css';

export type PopoverPlacement = 'top' | 'bottom' | 'left' | 'right';

// HTMLAttributes 自带 content?: string（RDFa），与这里的 ReactNode 冲突，故用 Omit 去掉。
export interface PopoverProps extends Omit<HTMLAttributes<HTMLDivElement>, 'content'> {
  trigger: ReactNode;
  content: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  placement?: PopoverPlacement;
}

export const Popover = forwardRef<HTMLDivElement, PopoverProps>(function Popover(
  {
    trigger,
    content,
    open,
    defaultOpen = false,
    onOpenChange,
    placement = 'bottom',
    className,
    ...rest
  },
  ref
) {
  const rootRef = useRef<HTMLDivElement>(null);
  const baseId = useId();
  const panelId = `${baseId}-panel`;

  // 受控 / 非受控：显式传入 open 即为受控，否则用内部状态（初值取 defaultOpen）。
  const isControlled = open !== undefined;
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const currentOpen = open !== undefined ? open : internalOpen;

  const setOpen = useCallback(
    (next: boolean) => {
      if (!isControlled) {
        setInternalOpen(next);
      }
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange]
  );

  // 点击浮层与触发元素之外的区域关闭。
  useEffect(() => {
    if (!currentOpen) {
      return;
    }

    const handleDocumentPointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (target instanceof Node && rootRef.current && !rootRef.current.contains(target)) {
        setOpen(false);
      }
    };
    document.addEventListener('pointerdown', handleDocumentPointerDown);

    return () => document.removeEventListener('pointerdown', handleDocumentPointerDown);
  }, [currentOpen, setOpen]);

  // Escape 关闭。
  useEffect(() => {
    if (!currentOpen) {
      return;
    }

    const handleDocumentKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('keydown', handleDocumentKeyDown);

    return () => document.removeEventListener('keydown', handleDocumentKeyDown);
  }, [currentOpen, setOpen]);

  const handleToggle = () => setOpen(!currentOpen);

  const handleTriggerKeyDown = (event: ReactKeyboardEvent<HTMLSpanElement>) => {
    // 仅当包裹层自身是事件目标时处理；若内部是按钮，其 Enter/空格会触发 click 冒泡，
    // 此处再处理一次会导致同一次按键开合两次。
    if (event.target !== event.currentTarget) {
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleToggle();
    }
  };

  const rootClasses = [styles.root, className].filter(Boolean).join(' ');
  const panelClasses = [styles.panel, styles[`placement-${placement}`]]
    .filter(Boolean)
    .join(' ');

  return (
    <div {...rest} ref={ref} className={rootClasses}>
      <span
        className={styles.trigger}
        role="button"
        tabIndex={0}
        aria-haspopup="dialog"
        aria-expanded={currentOpen}
        aria-controls={currentOpen ? panelId : undefined}
        onClick={handleToggle}
        onKeyDown={handleTriggerKeyDown}
      >
        {trigger}
      </span>
      {currentOpen && (
        <div id={panelId} role="dialog" className={panelClasses}>
          {content}
        </div>
      )}
    </div>
  );
});
