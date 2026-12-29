import type { CSSProperties, ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import type { Counter } from '../types';
import { colorVars } from '../data/colors';
import { formatDate } from '../lib/format';
import { elapsedMs, milestoneStatus, pad2, parseTime, splitDuration, formatTimeLeft } from '../lib/time';
import { cx } from '../lib/utils';
import { Glyph } from './Icons';

interface CounterCardProps {
  counter: Counter;
  now: number;
  onOpen?: () => void;
  index?: number;
  /** Render as a decorative, non-interactive card (used in previews). */
  interactive?: boolean;
}

export function CounterCard({ counter, now, onOpen, index = 0, interactive = true }: CounterCardProps) {
  const startedAtMs = parseTime(counter.startedAt);
  const elapsed = elapsedMs(counter.startedAt, now);
  const parts = splitDuration(elapsed);
  const mile = milestoneStatus(startedAtMs, now);
  const daysLabel = parts.days === 1 ? 'day' : 'days';

  const ariaLabel = `${counter.name}: ${parts.days} ${daysLabel}, ${parts.hours} hours, ${parts.minutes} minutes. ${
    mile.next ? `Next milestone ${mile.next.label}, ${formatTimeLeft(mile.remainingMs)} to go.` : 'All milestones reached.'
  } Open counter.`;

  const inner: ReactNode = (
    <>
      <span className="counter-top">
        <span className="counter-icon">
          <Glyph icon={counter.icon} size={23} strokeWidth={2} />
        </span>
        <span className="counter-heading">
          <span className="counter-name">{counter.name}</span>
          <span className="counter-status">Clear since {formatDate(counter.startedAt, 'short')}</span>
        </span>
        {interactive && (
          <span className="counter-chevron" aria-hidden="true">
            <ChevronRight size={19} strokeWidth={2.1} />
          </span>
        )}
      </span>

      <span className="counter-timer">
        <span className="ct-unit ct-days">
          <span className={cx('ct-num', parts.days >= 1000 && 'is-long')}>{parts.days}</span>
          <span className="ct-label">{daysLabel}</span>
        </span>
        <span className="ct-unit">
          <span className="ct-num">{pad2(parts.hours)}</span>
          <span className="ct-label">hrs</span>
        </span>
        <span className="ct-unit">
          <span className="ct-num">{pad2(parts.minutes)}</span>
          <span className="ct-label">min</span>
        </span>
        <span className="ct-unit">
          <span className="ct-num">{pad2(parts.seconds)}</span>
          <span className="ct-label">sec</span>
        </span>
      </span>

      <span className="counter-mile">
        <span className="mile-row">
          <span className="mile-label">
            {mile.next ? (
              <>
                Next: <strong>{mile.next.label}</strong>
              </>
            ) : (
              <>Every milestone earned</>
            )}
          </span>
          <span className="mile-left">
            {mile.next ? (
              <>
                <strong>{formatTimeLeft(mile.remainingMs)}</strong> to go
              </>
            ) : (
              'Keep going'
            )}
          </span>
        </span>
        <span className="mile-track" aria-hidden="true">
          <span className="mile-fill" style={{ width: `${Math.max(2, mile.progress * 100)}%` }} />
        </span>
      </span>
    </>
  );

  const style = { ...colorVars(counter.color), '--stagger': index } as CSSProperties;

  if (!interactive) {
    return (
      <div className="counter-card is-static" style={style} aria-hidden="true">
        {inner}
      </div>
    );
  }

  return (
    <button type="button" className="counter-card" style={style} onClick={onOpen} aria-label={ariaLabel}>
      {inner}
    </button>
  );
}
