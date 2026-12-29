import { cx } from '../lib/utils';

interface BrandMarkProps {
  size?: number;
  className?: string;
}

/** The sunrise mark in a single iOS-blue squircle. */
export function BrandMark({ size = 36, className }: BrandMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      className={cx('brand-mark', className)}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="cd-mark-blue" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4FA5FF" />
          <stop offset="0.52" stopColor="#007AFF" />
          <stop offset="1" stopColor="#005FD1" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11.5" fill="url(#cd-mark-blue)" />
      <path d="M9.5 25.6H30.5" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M12.8 25.6a7.2 7.2 0 0 1 14.4 0Z" fill="#fff" />
      <path d="M20 9.6V13" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
      <path d="M10.8 13.5 13.3 16" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
      <path d="M29.2 13.5 26.7 16" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
      <path d="M15 29.8H25" stroke="#fff" strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

interface BrandLockupProps {
  className?: string;
  compact?: boolean;
}

export function BrandLockup({ className, compact = false }: BrandLockupProps) {
  return (
    <div className={cx('brand-lockup', compact && 'is-compact', className)}>
      <BrandMark size={compact ? 28 : 34} />
      <span className="brand-word">ClearDays</span>
    </div>
  );
}
