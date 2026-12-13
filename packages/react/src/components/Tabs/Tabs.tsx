import { forwardRef, useId, useRef, useState } from 'react';
import type { HTMLAttributes, KeyboardEvent as ReactKeyboardEvent, ReactNode } from 'react';
import styles from './Tabs.module.css';

export type TabsVariant = 'line' | 'pill';

export interface TabsItem {
  key: string;
  label: ReactNode;
  content: ReactNode;
  disabled?: boolean;
}

export interface TabsProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'defaultValue' | 'onChange'> {
  items: TabsItem[];
  value?: string;
  defaultValue?: string;
  onChange?: (key: string) => void;
  variant?: TabsVariant;
}

export const Tabs = forwardRef<HTMLDivElement, TabsProps>(function Tabs(
  { items, value, defaultValue, onChange, variant = 'line', className, ...rest },
  ref
) {
  const baseId = useId();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  // 非受控状态：优先使用 defaultValue，否则选中第一个可用标签。
  const [internalValue, setInternalValue] = useState(() => {
    const candidate = defaultValue ?? items.find((item) => !item.disabled)?.key ?? '';
    return items.some((item) => item.key === candidate && !item.disabled)
      ? candidate
      : items.find((item) => !item.disabled)?.key ?? '';
  });

  const requestedKey = value !== undefined ? value : internalValue;
  const activeKey = items.some((item) => item.key === requestedKey && !item.disabled)
    ? requestedKey
    : items.find((item) => !item.disabled)?.key ?? '';
  const activeIndex = items.findIndex((item) => item.key === activeKey);
  const rovingIndex =
    activeIndex >= 0 ? activeIndex : items.findIndex((item) => !item.disabled);

  const classes = [styles.tabs, styles[`variant-${variant}`], className]
    .filter(Boolean)
    .join(' ');

  const selectTab = (key: string) => {
    const target = items.find((item) => item.key === key);
    if (!target || target.disabled) {
      return;
    }
    setInternalValue(key);
    onChange?.(key);
  };

  // 左右箭头在可用标签间循环切换，并把焦点移动到新标签。
  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') {
      return;
    }
    if (activeIndex < 0 || items.length === 0) {
      return;
    }

    const direction = event.key === 'ArrowRight' ? 1 : -1;
    let nextIndex = activeIndex;
    for (let step = 0; step < items.length; step += 1) {
      nextIndex = (nextIndex + direction + items.length) % items.length;
      if (!items[nextIndex].disabled) {
        event.preventDefault();
        selectTab(items[nextIndex].key);
        tabRefs.current[nextIndex]?.focus();
        return;
      }
    }
  };

  return (
    <div {...rest} ref={ref} className={classes}>
      <div
        className={styles.list}
        role="tablist"
        aria-label="标签页"
        aria-orientation="horizontal"
        onKeyDown={handleKeyDown}
      >
        {items.map((item, index) => {
          const tabId = `${baseId}-tab-${index}`;
          const panelId = `${baseId}-panel-${index}`;
          const selected = item.key === activeKey;
          return (
            <button
              key={item.key}
              ref={(node) => {
                tabRefs.current[index] = node;
              }}
              type="button"
              id={tabId}
              className={styles.tab}
              role="tab"
              aria-selected={selected}
              aria-controls={panelId}
              tabIndex={index === rovingIndex ? 0 : -1}
              disabled={item.disabled}
              onClick={() => selectTab(item.key)}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      {items.map((item, index) => {
        const panelId = `${baseId}-panel-${index}`;
        const selected = item.key === activeKey;
        return (
          <div
            key={item.key}
            id={panelId}
            className={styles.panel}
            role="tabpanel"
            aria-labelledby={`${baseId}-tab-${index}`}
            hidden={!selected}
            tabIndex={0}
          >
            {item.content}
          </div>
        );
      })}
    </div>
  );
});
