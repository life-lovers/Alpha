import { forwardRef, useState } from 'react';
import type { HTMLAttributes } from 'react';
import styles from './Avatar.module.css';

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type AvatarStatus = 'online' | 'offline' | 'busy' | 'away';
export type AvatarShape = 'circle' | 'square';

export interface AvatarProps extends HTMLAttributes<HTMLSpanElement> {
  src?: string;
  alt?: string;
  name?: string;
  size?: AvatarSize;
  status?: AvatarStatus;
  shape?: AvatarShape;
}

// 状态点的可读标签（用于 aria-label，便于读屏用户获知在线状态）。
const statusLabels: Record<AvatarStatus, string> = {
  online: '在线',
  offline: '离线',
  busy: '忙碌',
  away: '离开'
};

// 中文名取前两字；多个单词取首尾单词首字母；其余取首字（大写）。
function getInitials(displayName: string): string {
  const parts = displayName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '';
  if (parts.length > 1) {
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
  }
  const word = parts[0];
  return /[\u3400-\u9fff]/.test(word) ? word.slice(0, 2) : word.charAt(0).toUpperCase();
}

export const Avatar = forwardRef<HTMLSpanElement, AvatarProps>(function Avatar(
  {
    src,
    alt,
    name = '',
    size = 'md',
    status,
    shape = 'circle',
    className,
    children,
    ...rest
  },
  ref
) {
  // 记录加载失败的具体 src：src 变化时自动解除失败状态，无需额外的 effect。
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = Boolean(src) && failedSrc !== src;
  const initials = getInitials(name);

  const baseLabel = alt ?? (name ? `${name}的头像` : '用户头像');
  const computedLabel = status ? `${baseLabel}，${statusLabels[status]}` : baseLabel;

  const classes = [
    styles.avatar,
    styles[`size-${size}`],
    styles[`shape-${shape}`],
    className
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <span
      ref={ref}
      className={classes}
      role="img"
      aria-label={computedLabel}
      {...rest}
    >
      {showImage ? (
        <img
          className={styles.image}
          src={src}
          alt=""
          onError={() => setFailedSrc(src ?? null)}
        />
      ) : (
        <span className={styles.fallback} aria-hidden="true">
          {children ?? (initials || '?')}
        </span>
      )}
      {status && (
        <span
          className={[styles.status, styles[`status-${status}`]].filter(Boolean).join(' ')}
          aria-hidden="true"
          title={statusLabels[status]}
        />
      )}
    </span>
  );
});
