import { useState, type CSSProperties, type ReactNode } from 'react';
import {
  ArrowLeft,
  Check,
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
import { MILESTONES } from '../data/milestones';
import { colorVars } from '../data/colors';
import { navigate } from '../hooks/useRoute';
import { useNow } from '../hooks/useNow';
import { savedAmount } from '../lib/format';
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

function shortSpan(ms: number): string {
  const totalMinutes = Math.max(0, Math.floor(ms / 60_000));
  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const minutes = totalMinutes % 60;
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

function ProgressRing({ progress, children }: { progress: number; children: ReactNode }) {
  const size = 78;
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
          <Waves size={28} strokeWidth={1.9} />
        </span>
        <h1>This counter has drifted off.</h1>
        <p>It may have been removed. Your other clocks are still running.</p>
        <button type="button" className="btn btn-primary" onClick={() => navigate('/home')}>
          Back to Today
        </button>
      </main>
    );
  }

  const startedAtMs = parseTime(counter.startedAt);
  const elapsed = elapsedMs(counter.startedAt, now);
  const parts = splitDuration(elapsed);
  const mile = milestoneStatus(startedAtMs, now);
  const saved = savedAmount(counter, now);
  const best = longestStreakMs(counter, now);
  const currentIsBest = elapsed > 0 && elapsed >= best;
  const startYear = new Date(startedAtMs).getFullYear();
  const nowYear = new Date(now).getFullYear();
  const sinceLabel = new Intl.DateTimeFormat(undefined, {
    month: 'long',
    day: 'numeric',
    ...(startYear === nowYear ? {} : { year: 'numeric' }),
  }).format(startedAtMs);

  const resetClock = (note: string) => {
    onReset(counter.id, note);
    setResetOpen(false);
    onToast('A new chapter begins now. Be gentle with yourself.');
  };

  const removeCounter = () => {
    onDelete(counter.id);
    navigate('/home');
  };

  return (
    <main className="detail-screen" style={colorVars(counter.color)}>
      <section className="detail-hero">
        <span className="hero-arc hero-arc-one" aria-hidden="true" />
        <span className="hero-arc hero-arc-two" aria-hidden="true" />
        <span className="hero-glow" aria-hidden="true" />

        <div className="detail-topbar">
          <button type="button" className="glass-btn" onClick={() => navigate('/home')} aria-label="Back to Today">
            <ArrowLeft size={20} strokeWidth={2.2} aria-hidden="true" />
          </button>
          <span className="detail-topbar-label">Counter</span>
          <button
            type="button"
            className="glass-btn"
            onClick={() => setEditOpen(true)}
            aria-label={`Edit ${counter.name}`}
          >
            <Pencil size={17} strokeWidth={2.1} aria-hidden="true" />
          </button>
        </div>

        <div className="detail-identity">
          <span className="detail-icon">
            <Glyph icon={counter.icon} size={28} strokeWidth={2} />
          </span>
          <div className="detail-identity-copy">
            <h1 className="detail-title">{counter.name}</h1>
            <p className="detail-sub">
              {counter.name}-free · since {sinceLabel}
            </p>
          </div>
        </div>

        <div
          className="detail-timer"
          role="timer"
          aria-label={`${parts.days} days, ${parts.hours} hours, ${parts.minutes} minutes, ${parts.seconds} seconds clear`}
        >
          <div className="dt-unit dt-days">
            <span className={cx('dt-num', parts.days >= 1000 && 'is-long')}>{parts.days}</span>
            <span className="dt-label">days</span>
          </div>
          <div className="dt-unit">
            <span className="dt-num">{pad2(parts.hours)}</span>
            <span className="dt-label">hours</span>
          </div>
          <div className="dt-unit">
            <span className="dt-num">{pad2(parts.minutes)}</span>
            <span className="dt-label">min</span>
          </div>
          <div className="dt-unit">
            <span className="dt-num">{pad2(parts.seconds)}</span>
            <span className="dt-label">sec</span>
          </div>
        </div>

        <p className="detail-hero-foot">
          <span className="hero-pulse" aria-hidden="true" />
          Counting every second of your clear time
        </p>
      </section>

      <div className="detail-content">
        <section className="next-card" aria-label="Next milestone">
          <ProgressRing progress={mile.progress}>
            {mile.next ? `${Math.round(mile.progress * 100)}%` : '100%'}
          </ProgressRing>
          <div className="next-copy">
            <p className="eyebrow">{mile.next ? 'NEXT MILESTONE' : 'MILESTONES'}</p>
            {mile.next ? (
              <>
                <h2 className="next-title">{mile.next.label}</h2>
                <p className="next-sub">
                  <strong>{formatTimeLeft(mile.remainingMs)}</strong> to go
                  {mile.nextAt ? <> · {new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(mile.nextAt)}</> : null}
                </p>
              </>
            ) : (
              <>
                <h2 className="next-title">Every milestone earned.</h2>
                <p className="next-sub">Keep going — you&rsquo;re writing your own map now.</p>
              </>
            )}
          </div>
        </section>

        <button type="button" className="urge-card" onClick={() => setUrgeOpen(true)}>
          <span className="urge-card-icon" aria-hidden="true">
            <Waves size={22} strokeWidth={2} />
          </span>
          <span className="urge-card-copy">
            <span className="urge-card-title">Riding an urge?</span>
            <span className="urge-card-sub">Take a slow breath with our urge toolkit.</span>
          </span>
          <ChevronRight size={19} strokeWidth={2.1} className="urge-card-arrow" aria-hidden="true" />
        </button>

        <div className="stat-grid">
          <div className="stat-tile">
            <span className="stat-icon" aria-hidden="true">
              <Flame size={17} strokeWidth={2.1} />
            </span>
            <span className="stat-label">Longest streak</span>
            <span className="stat-value">{shortSpan(best)}</span>
            <span className="stat-foot">
              {currentIsBest ? 'This chapter is your longest yet.' : 'Your personal best so far.'}
            </span>
          </div>
          <div className="stat-tile">
            <span className="stat-icon" aria-hidden="true">
              <PiggyBank size={17} strokeWidth={2.1} />
            </span>
            <span className="stat-label">Money kept</span>
            {counter.dailySpend ? (
              <>
                <span className="stat-value">{formatMoneyCompact(saved, currency)}</span>
                <span className="stat-foot">About {formatMoneyCompact(counter.dailySpend, currency)} a day not spent.</span>
              </>
            ) : (
              <>
                <span className="stat-value is-muted">Not set</span>
                <button type="button" className="stat-link" onClick={() => setEditOpen(true)}>
                  <Plus size={13} strokeWidth={2.4} aria-hidden="true" />
                  Add daily spend
                </button>
              </>
            )}
          </div>
        </div>

        {counter.why ? (
          <section className="why-card" aria-label="Your why">
            <Quote size={22} strokeWidth={1.9} className="why-mark" aria-hidden="true" />
            <p className="eyebrow">YOUR WHY</p>
            <p className="why-text">&ldquo;{counter.why}&rdquo;</p>
            <button type="button" className="why-edit" onClick={() => setEditOpen(true)}>
              <Pencil size={12} strokeWidth={2.2} aria-hidden="true" />
              Edit
            </button>
          </section>
        ) : (
          <button type="button" className="why-empty" onClick={() => setEditOpen(true)}>
            <span className="why-empty-icon" aria-hidden="true">
              <Quote size={17} strokeWidth={2} />
            </span>
            <span className="why-empty-copy">
              <span className="why-empty-title">Add your why</span>
              <span className="why-empty-sub">A sentence to return to on the hard days.</span>
            </span>
            <Plus size={17} strokeWidth={2.2} aria-hidden="true" />
          </button>
        )}

        <section className="milestones-section" aria-labelledby="milestones-heading">
          <div className="section-row section-row-tight">
            <div>
              <h2 id="milestones-heading" className="section-title section-title-small">
                Milestones
              </h2>
              <p className="section-sub">
                {mile.reached.length} of {MILESTONES.length} earned
              </p>
            </div>
          </div>
          <div className="milestone-rail" role="list" aria-label="Milestones">
            {MILESTONES.map((m) => {
              const reached = elapsed >= m.ms;
              const isNext = mile.next?.id === m.id;
              return (
                <div
                  key={m.id}
                  role="listitem"
                  className={cx('ms-item', reached && 'is-reached', isNext && 'is-next')}
                  aria-label={`${m.label}: ${reached ? 'earned' : isNext ? 'next milestone' : 'not yet reached'}`}
                >
                  <span className="ms-medal" aria-hidden="true">
                    <span className="ms-short">{m.short}</span>
                    {reached && (
                      <span className="ms-check">
                        <Check size={10} strokeWidth={3} />
                      </span>
                    )}
                    {isNext && <span className="ms-next-dot" />}
                  </span>
                  <span className="ms-name">{m.label}</span>
                </div>
              );
            })}
          </div>
        </section>

        <div className="detail-foot-actions">
          <button type="button" className="text-action" onClick={() => setResetOpen(true)}>
            <RotateCcw size={15} strokeWidth={2.1} aria-hidden="true" />
            Start a new chapter
          </button>
          <p className="detail-foot-note">
            A reset starts your clock from now and saves this chapter to your Journey. No shame — just a fresh page.
          </p>
        </div>

        <p className="detail-started">
          <span className="live-dot" aria-hidden="true" />
          Clock started {sinceLabel} · {Math.floor(elapsed / DAY_MS)} clear {Math.floor(elapsed / DAY_MS) === 1 ? 'day' : 'days'} and counting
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
        title={`Remove ${counter.name}?`}
        description={
          <>
            <p>
              This deletes the <strong>{counter.name}</strong> clock, its milestones and its past chapters from this
              device.
            </p>
            <p>This can&rsquo;t be undone.</p>
          </>
        }
        confirmLabel="Remove counter"
        icon={<Trash2 size={22} strokeWidth={2} aria-hidden="true" />}
      />
    </main>
  );
}

function formatMoneyCompact(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
      notation: amount >= 100_000 ? 'compact' : 'standard',
    }).format(amount);
  } catch {
    return `$${Math.round(amount).toLocaleString()}`;
  }
}
