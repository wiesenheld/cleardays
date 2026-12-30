import type { ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import type { Counter } from '../types';
import { formatDate } from '../lib/format';
import { elapsedMs, milestoneStatus, pad2, parseTime, splitDuration, formatTimeLeft } from '../lib/time';
import { cx } from '../lib/utils';
import { t, tn } from '../i18n';
import { displayCounterName } from '../data/substances';
import { milestoneText } from '../data/milestones';
import { Glyph } from './Icons';

interface CounterCardProps {
  counter: Counter;
  now: number;
  onOpen?: () => void;
  /** Render as a decorative, non-interactive card (used in previews). */
  interactive?: boolean;
}

export function CounterCard({ counter, now, onOpen, interactive = true }: CounterCardProps) {
  const startedAtMs = parseTime(counter.startedAt);
  const elapsed = elapsedMs(counter.startedAt, now);
  const parts = splitDuration(elapsed);
  const mile = milestoneStatus(startedAtMs, now);
  const name = displayCounterName(counter);
  const daysLabel = tn('counter.dayOne', 'counter.dayOther', parts.days);
  const nextText = mile.next ? milestoneText(mile.next) : null;
  const nextPhrase = nextText
    ? t('counter.ariaNext', { milestone: nextText.label, time: formatTimeLeft(mile.remainingMs) })
    : t('counter.ariaAllReached');

  const ariaLabel = t('counter.aria', {
    name,
    days: parts.days,
    dayWord: daysLabel,
    hours: parts.hours,
    minutes: parts.minutes,
    nextPhrase,
  });

  const inner: ReactNode = (
    <>
      <span className="counter-top">
        <span className="counter-icon">
          <Glyph icon={counter.icon} size={23} strokeWidth={2} />
        </span>
        <span className="counter-heading">
          <span className="counter-name">{name}</span>
          <span className="counter-status">
            {t('counter.clearSince', { date: formatDate(counter.startedAt, 'short') })}
          </span>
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
          <span className="ct-label">{t('counter.hrs')}</span>
        </span>
        <span className="ct-unit">
          <span className="ct-num">{pad2(parts.minutes)}</span>
          <span className="ct-label">{t('counter.min')}</span>
        </span>
        <span className="ct-unit">
          <span className="ct-num">{pad2(parts.seconds)}</span>
          <span className="ct-label">{t('counter.sec')}</span>
        </span>
      </span>

      <span className="counter-mile">
        <span className="mile-row">
          <span className="mile-label">
            {nextText ? (
              <>
                {t('counter.next')} <strong>{nextText.label}</strong>
              </>
            ) : (
              <>{t('counter.allEarned')}</>
            )}
          </span>
          <span className="mile-left">
            {nextText ? (
              <>
                {t('counter.toGoPrefix')}
                <strong>{formatTimeLeft(mile.remainingMs)}</strong>
                {t('counter.toGoSuffix')}
              </>
            ) : (
              t('counter.keepGoing')
            )}
          </span>
        </span>
        <span className="mile-track" aria-hidden="true">
          <span className="mile-fill" style={{ width: `${Math.max(2, mile.progress * 100)}%` }} />
        </span>
      </span>
    </>
  );

  if (!interactive) {
    return (
      <div className="counter-card is-static" aria-hidden="true">
        {inner}
      </div>
    );
  }

  return (
    <button type="button" className="counter-card" onClick={onOpen} aria-label={ariaLabel}>
      {inner}
    </button>
  );
}
