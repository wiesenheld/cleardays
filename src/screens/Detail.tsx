import { useState, type ReactNode } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Flame,
  Pencil,
  PiggyBank,
  Plus,
  Quote,
  RotateCcw,
  Trash2,
  Waves,
} from 'lucide-react';
import type { Counter } from '../types';
import { MILESTONES, milestoneText } from '../data/milestones';
import { displayCounterName } from '../data/substances';
import { navigate } from '../hooks/useRoute';
import { useNow } from '../hooks/useNow';
import { formatShortSpan, savedAmount } from '../lib/format';
import { longestStreakMs } from '../lib/state';
import {
  DAY_MS,
  elapsedMs,
  formatTimeLeft,
  milestoneStatus,
  pad2,
  parseTime,
  splitDuration,
} from '../lib/time';
import { cx } from '../lib/utils';
import { getLocale, t, tn } from '../i18n';
import { Glyph } from '../components/Icons';
import { ConfirmSheet } from '../sheets/ConfirmSheet';
import { EditCounterSheet } from '../sheets/EditCounterSheet';
import { ResetSheet } from '../sheets/ResetSheet';
import { UrgeSheet } from '../sheets/UrgeSheet';

interface DetailProps {
  counter?: Counter;
  currency: string;
  onSave: (counter: Counter) => void;
  onReset: (id: string, note: string) => void;
  onDelete: (id: string) => void;
  onToast: (message: string) => void;
}

function formatMoneyCompact(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat(getLocale(), {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
      notation: amount >= 100_000 ? 'compact' : 'standard',
    }).format(amount);
  } catch {
    return `$${Math.round(amount).toLocaleString(getLocale())}`;
  }
}

function ProgressRing({ progress, children }: { progress: number; children: ReactNode }) {
  const size = 72;
  const stroke = 6;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(1, Math.max(0, progress));
  return (
    <div className="ring-wrap" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="var(--accent-soft)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--accent)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - clamped)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <span className="ring-label">{children}</span>
    </div>
  );
}

export function Detail({ counter, currency, onSave, onReset, onDelete, onToast }: DetailProps) {
  const now = useNow(1000);
  const [editOpen, setEditOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [urgeOpen, setUrgeOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  if (!counter) {
    return (
      <main className="screen detail-missing">
        <span className="empty-icon" aria-hidden="true">
          <Waves size={26} strokeWidth={1.9} />
        </span>
        <h1>{t('detail.missingTitle')}</h1>
        <p>{t('detail.missingBody')}</p>
        <button type="button" className="btn btn-primary" onClick={() => navigate('/home')}>
          {t('detail.backHome')}
        </button>
      </main>
    );
  }

  const name = displayCounterName(counter);
  const startedAtMs = parseTime(counter.startedAt);
  const elapsed = elapsedMs(counter.startedAt, now);
  const parts = splitDuration(elapsed);
  const mile = milestoneStatus(startedAtMs, now);
  const saved = savedAmount(counter, now);
  const best = longestStreakMs(counter, now);
  const currentIsBest = elapsed > 0 && elapsed >= best;
  const startYear = new Date(startedAtMs).getFullYear();
  const nowYear = new Date(now).getFullYear();
  const sinceLabel = new Intl.DateTimeFormat(getLocale(), {
    month: 'long',
    day: 'numeric',
    ...(startYear === nowYear ? {} : { year: 'numeric' }),
  }).format(startedAtMs);

  const resetClock = (note: string) => {
    onReset(counter.id, note);
    setResetOpen(false);
    onToast(t('detail.resetToast'));
  };

  const removeCounter = () => {
    onDelete(counter.id);
    navigate('/home');
  };

  return (
    <main className="detail-screen">
      <div className="detail-topbar">
        <button type="button" className="nav-btn" onClick={() => navigate('/home')} aria-label={t('detail.backHome')}>
          <ChevronLeft size={24} strokeWidth={2.2} aria-hidden="true" />
        </button>
        <span className="detail-topbar-label">{t('detail.topbar')}</span>
        <button
          type="button"
          className="nav-btn"
          onClick={() => setEditOpen(true)}
          aria-label={t('detail.editAria', { name })}
        >
          <Pencil size={18} strokeWidth={2} aria-hidden="true" />
        </button>
      </div>

      <section className="detail-hero">
        <div className="detail-identity">
          <span className="detail-icon" aria-hidden="true">
            <Glyph icon={counter.icon} size={28} strokeWidth={2} />
          </span>
          <h1 className="detail-title">{name}</h1>
          <p className="detail-sub">{t('counter.clearSince', { date: sinceLabel })}</p>
        </div>

        <div className="detail-timer-card">
          <div
            className="detail-timer"
            role="timer"
            aria-label={t('detail.timerAria', {
              days: parts.days,
              dayWord: tn('unit.dayOne', 'unit.dayOther', parts.days),
              hours: parts.hours,
              minutes: parts.minutes,
              seconds: parts.seconds,
            })}
          >
            <div className="dt-unit dt-days">
              <span className={cx('dt-num', parts.days >= 1000 && 'is-long')}>{parts.days}</span>
              <span className="dt-label">{tn('unit.dayOne', 'unit.dayOther', parts.days)}</span>
            </div>
            <div className="dt-unit">
              <span className="dt-num">{pad2(parts.hours)}</span>
              <span className="dt-label">{t('detail.timerHours')}</span>
            </div>
            <div className="dt-unit">
              <span className="dt-num">{pad2(parts.minutes)}</span>
              <span className="dt-label">{t('detail.timerMin')}</span>
            </div>
            <div className="dt-unit">
              <span className="dt-num">{pad2(parts.seconds)}</span>
              <span className="dt-label">{t('detail.timerSec')}</span>
            </div>
          </div>
          <p className="detail-hero-foot">
            <span className="hero-pulse" aria-hidden="true" />
            {t('detail.counting')}
          </p>
        </div>
      </section>

      <div className="detail-content">
        <section className="next-card" aria-label={t('detail.nextAria')}>
          <ProgressRing progress={mile.progress}>
            {mile.next ? `${Math.round(mile.progress * 100)}%` : '100%'}
          </ProgressRing>
          <div className="next-copy">
            <p className="eyebrow">{mile.next ? t('detail.nextAria') : t('detail.milestonesEyebrow')}</p>
            {mile.next ? (
              <>
                <h2 className="next-title">{milestoneText(mile.next).label}</h2>
                <p className="next-sub">
                  <strong>{formatTimeLeft(mile.remainingMs)}</strong>
                  {t('counter.toGoSuffix')}
                  {mile.nextAt ? (
                    <>
                      {' '}·{' '}
                      {new Intl.DateTimeFormat(getLocale(), { month: 'short', day: 'numeric' }).format(mile.nextAt)}
                    </>
                  ) : null}
                </p>
              </>
            ) : (
              <>
                <h2 className="next-title">{t('detail.allEarnedTitle')}</h2>
                <p className="next-sub">{t('detail.allEarnedSub')}</p>
              </>
            )}
          </div>
        </section>

        <div className="quick-grid">
          <button type="button" className="urge-card" onClick={() => setUrgeOpen(true)}>
            <span className="urge-card-icon" aria-hidden="true">
              <Waves size={20} strokeWidth={2} />
            </span>
            <span className="urge-card-copy">
              <span className="urge-card-title">{t('detail.urgeTitle')}</span>
              <span className="urge-card-sub">{t('detail.urgeSub')}</span>
            </span>
            <ChevronRight size={18} strokeWidth={2.1} className="urge-card-arrow" aria-hidden="true" />
          </button>
        </div>

        <div className="stat-grid">
          <div className="stat-tile">
            <span className="stat-icon" aria-hidden="true">
              <Flame size={16} strokeWidth={2.1} />
            </span>
            <span className="stat-label">{t('detail.longestStreak')}</span>
            <span className="stat-value">{formatShortSpan(best)}</span>
            <span className="stat-foot">{currentIsBest ? t('detail.bestCurrent') : t('detail.bestPast')}</span>
          </div>
          <div className="stat-tile">
            <span className="stat-icon" aria-hidden="true">
              <PiggyBank size={16} strokeWidth={2.1} />
            </span>
            <span className="stat-label">{t('detail.moneyKept')}</span>
            {counter.dailySpend ? (
              <>
                <span className="stat-value">{formatMoneyCompact(saved, currency)}</span>
                <span className="stat-foot">
                  {t('detail.perDay', { amount: formatMoneyCompact(counter.dailySpend, currency) })}
                </span>
              </>
            ) : (
              <>
                <span className="stat-value is-muted">{t('detail.notSet')}</span>
                <button type="button" className="stat-link" onClick={() => setEditOpen(true)}>
                  <Plus size={13} strokeWidth={2.4} aria-hidden="true" />
                  {t('detail.addSpend')}
                </button>
              </>
            )}
          </div>
        </div>

        {counter.why ? (
          <section className="why-card" aria-label={t('detail.yourWhy')}>
            <div className="why-card-head">
              <Quote size={15} strokeWidth={2.2} className="why-mark" aria-hidden="true" />
              <p className="eyebrow">{t('detail.yourWhy')}</p>
              <button type="button" className="why-edit" onClick={() => setEditOpen(true)}>
                <Pencil size={12} strokeWidth={2.2} aria-hidden="true" />
                {t('common.edit')}
              </button>
            </div>
            <p className="why-text">&ldquo;{counter.why}&rdquo;</p>
          </section>
        ) : (
          <button type="button" className="why-empty" onClick={() => setEditOpen(true)}>
            <span className="why-empty-icon" aria-hidden="true">
              <Quote size={17} strokeWidth={2} />
            </span>
            <span className="why-empty-copy">
              <span className="why-empty-title">{t('detail.addWhy')}</span>
              <span className="why-empty-sub">{t('form.whyHint')}</span>
            </span>
            <Plus size={17} strokeWidth={2.2} aria-hidden="true" />
          </button>
        )}

        <section className="milestones-section" aria-labelledby="milestones-heading">
          <div className="section-row section-row-tight">
            <div>
              <h2 id="milestones-heading" className="section-title section-title-small">
                {t('detail.milestones')}
              </h2>
              <p className="section-sub">{t('detail.earnedCount', { reached: mile.reached.length, total: MILESTONES.length })}</p>
            </div>
          </div>
          <div className="milestone-rail" role="list" aria-label={t('detail.milestones')}>
            {MILESTONES.map((m) => {
              const reached = elapsed >= m.ms;
              const isNext = mile.next?.id === m.id;
              const text = milestoneText(m);
              return (
                <div
                  key={m.id}
                  role="listitem"
                  className={cx('ms-item', reached && 'is-reached', isNext && 'is-next')}
                  aria-label={t('detail.milestoneAria', {
                    label: text.label,
                    status: reached ? t('detail.msEarned') : isNext ? t('detail.msNext') : t('detail.msNotYet'),
                  })}
                >
                  <span className="ms-medal" aria-hidden="true">
                    <span className="ms-short">{text.short}</span>
                    {reached && (
                      <span className="ms-check">
                        <Check size={9} strokeWidth={3.2} />
                      </span>
                    )}
                  </span>
                  <span className="ms-name">{text.label}</span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="detail-foot-actions" aria-label={t('detail.resetAria')}>
          <button type="button" className="text-action" onClick={() => setResetOpen(true)}>
            <RotateCcw size={15} strokeWidth={2.2} aria-hidden="true" />
            {t('detail.newChapter')}
          </button>
          <p className="detail-foot-note">{t('detail.resetNote')}</p>
        </section>

        <p className="detail-started">
          <span className="live-dot" aria-hidden="true" />
          {t('detail.started', {
            date: sinceLabel,
            clearDays: tn('detail.clearDayOne', 'detail.clearDayOther', Math.floor(elapsed / DAY_MS)),
          })}
        </p>
      </div>

      <EditCounterSheet
        open={editOpen}
        onClose={() => setEditOpen(false)}
        counter={counter}
        currency={currency}
        onSave={onSave}
        onRequestDelete={() => setDeleteOpen(true)}
      />

      <ResetSheet open={resetOpen} onClose={() => setResetOpen(false)} counter={counter} now={now} onReset={resetClock} />

      <UrgeSheet open={urgeOpen} onClose={() => setUrgeOpen(false)} counter={counter} />

      <ConfirmSheet
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={removeCounter}
        title={t('detail.removeTitle', { name })}
        description={
          <>
            <p>
              {t('detail.removePrefix')}
              <strong>{name}</strong>
              {t('detail.removeSuffix')}
            </p>
            <p>{t('common.undoable')}</p>
          </>
        }
        confirmLabel={t('detail.removeCta')}
        icon={<Trash2 size={22} strokeWidth={2} aria-hidden="true" />}
      />
    </main>
  );
}
