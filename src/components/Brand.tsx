import type { CSSProperties } from 'react';
import { cx } from '../lib/utils';

interface BrandMarkProps {
  size?: number;
  className?: string;
  tone?: 'forest' | 'cream';
}

/** A small sunrise over a horizon — a quiet nod to another clear day. */
export function BrandMark({ size = 36, className, tone = 'forest' }: BrandMarkProps) {
  const bg = tone === 'forest' ? '#1C5543' : '#F6F0E3';
  const line = tone === 'forest' ? '#F8F2E6' : '#1C5543';
  const sun = '#E7B45C';
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      className={cx('brand-mark', className)}
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="12" fill={bg} />
      <path d="M9 25.5H31" stroke={line} strokeWidth="2.1" strokeLinecap="round" />
      <path d="M12.5 25.5a7.5 7.5 0 0 1 15 0" fill={sun} />
      <path d="M20 9.5V13" stroke={line} strokeWidth="2" strokeLinecap="round" />
      <path d="M10.7 13.4L13.2 15.9" stroke={line} strokeWidth="2" strokeLinecap="round" />
      <path d="M29.3 13.4L26.8 15.9" stroke={line} strokeWidth="2" strokeLinecap="round" />
      <path d="M15 30H25" stroke={sun} strokeWidth="2" strokeLinecap="round" opacity="0.75" />
    </svg>
  );
}

interface BrandLockupProps {
  className?: string;
  compact?: boolean;
  tone?: 'ink' | 'cream';
}

export function BrandLockup({ className, compact = false, tone = 'ink' }: BrandLockupProps) {
  const style = { color: tone === 'ink' ? 'var(--ink)' : 'var(--cream)' } as CSSProperties;
  return (
    <div className={cx('brand-lockup', compact && 'is-compact', className)} style={style}>
      <BrandMark size={compact ? 30 : 34} tone={tone === 'ink' ? 'forest' : 'cream'} />
      <span className="brand-word">ClearDays</span>
    </div>
  );
}
