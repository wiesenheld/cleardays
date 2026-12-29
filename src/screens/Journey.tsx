import { useState, type CSSProperties } from 'react';
import { ChevronDown, ChevronUp, Sprout, Sun } from 'lucide-react';
import type { Counter, ResetEntry } from '../types';
import { MILESTONES, type Milestone } from '../data/milestones';
import { colorVars } from '../data/colors';
import { navigate } from '../hooks/useRoute';
import { useNow } from '../hooks/useNow';
import { formatDate, formatFriendlyDuration, formatMoney, formatShortSpan, plural } from '../lib/format';
import { longestStreakMs, totalSaved } from '../lib/state';
import { DAY_MS, elapsedMs, parseTime } from '../lib/time';
import { cx } from '../lib/utils';
import { Glyph } from '../components/Icons';

interface JourneyProps {
  counters: Counter[];
  currency: string;
  pledgeCount: number;
}

interface MilestoneMoment {
  key: string;
  counter: Counter;
  milestone: Milestone;
  at: number;
}

interface ResetMoment {
  key: string;
  counter: Counter;
  reset: ResetEntry;
}

export function Journey({ counters, currency, pledgeCount }: JourneyProps) {
  const now = useNow(15_000);
  const [showAllMoments, setShowAllMoments] = useState(false);
  const [showAllChapters, setShowAllChapters] = useState(false);

  const combinedMs = counters.reduce((sum, c) => sum + elapsedMs(c.startedAt, now), 0);
  const combinedDays = Math.floor(combinedMs / DAY_MS);
  const moneyKept = totalSaved(counters, now);
  const bestStreak = counters.reduce((best, c) => Math.max(best, longestStreakMs(c, now)), 0);

  const moments: MilestoneMoment[] = [];
  for (const counter of counters) {
    const start = parseTime(counter.startedAt);
    for (const milestone of MILESTONES) {
      const at = start + milestone.ms;
      if (at <= now) {
        moments.push({ key: `${counter.id}-${milestone.id}`, counter, milestone, at });
      }
    }
  }
  moments.sort((a, b) => b.at - a.at);

  const chapters: ResetMoment[] = counters
    .flatMap((counter) => counter.resets.map((reset) => ({ key: reset.id, counter, reset })))
    .sort((a, b) => parseTime(b.reset.at) - parseTime(a.reset.at));

  const visibleMoments = showAllMoments ? moments : moments.slice(0, 6);
  const visibleChapters = showAllChapters ? chapters : chapters.slice(0, 4);

  return (
    <main className="screen journey-screen">
      <header className="page-head">
        <p className="eyebrow">THE LONG VIEW</p>
        <h1 className="page-title">
          Your <em>journey</em>.
        </h1>
        <p className="page-sub">Proof that quiet, ordinary days add up to something remarkable.</p>
      </header>

      <section className="journey-hero" aria-label="Journey summary">
        <span className="journey-hero-glow" aria-hidden="true" />
        <span className="journey-arc journey-arc-one" aria-hidden="true" />
        <span className="journey-arc journey-arc-two" aria-hidden="true" />
        <p className="journey-hero-eyebrow">CLEAR DAYS, COMBINED</p>
        <div className="journey-big">
          <span className="journey-big-number">{combinedDays.toLocaleString()}</span>
          <span className="journey-big-unit">
            {combinedDays === 1 ? 'day' : 'days'}
            <br />
            of clear time
          </span>
        </div>
        <div className="journey-mini-grid">
          <div className="journey-mini">
            <span className="journey-mini-label">Longest streak</span>
            <strong className="journey-mini-value">{bestStreak > 0 ? formatShortSpan(bestStreak) : '—'}</strong>
          </div>
          <div className="journey-mini">
            <span className="journey-mini-label">Money kept</span>
            <strong className="journey-mini-value">{formatMoney(moneyKept, currency)}</strong>
          </div>
          <div className="journey-mini">
            <span className="journey-mini-label">Pledges kept</span>
            <strong className="journey-mini-value">{pledgeCount}</strong>
          </div>
        </div>
      </section>

      {counters.length === 0 ? (
        <section className="journey-empty">
          <span className="empty-icon" aria-hidden="true">
            <Sun size={26} strokeWidth={1.9} />
          </span>
          <h2>Your story isn&rsquo;t written yet.</h2>
          <p>Add your first counter and this page will fill with milestones, savings and chapters worth celebrating.</p>
          <button type="button" className="btn btn-primary" onClick={() => navigate('/home')}>
            Go to Today
          </button>
        </section>
      ) : (
        <>
          <section className="journey-section" aria-labelledby="moments-heading">
            <div className="section-row section-row-tight">
              <div>
                <h2 id="moments-heading" className="section-title section-title-small">
                  Milestone moments
                </h2>
                <p className="section-sub">
                  {moments.length > 0
                    ? `${moments.length} ${plural(moments.length, 'moment')} earned so far.`
                    : 'Your first moment is on its way.'}
                </p>
              </div>
            </div>

            {moments.length === 0 ? (
              <div className="moments-empty">
                <span className="moments-empty-icon" aria-hidden="true">
                  <Sprout size={20} strokeWidth={2} />
                </span>
                <div>
                  <p className="moments-empty-title">The 24-hour mark is less than a day away.</p>
                  <p className="moments-empty-copy">The moment you cross a milestone, it will be waiting for you here.</p>
                </div>
              </div>
            ) : (
              <>
                <ol className="moments-list">
                  {visibleMoments.map((moment, index) => (
                    <li
                      key={moment.key}
                      className={cx('moment-item', index === 0 && 'is-latest')}
                      style={colorVars(moment.counter.color) as CSSProperties}
                    >
                      <span className="moment-medal" aria-hidden="true">
                        <span>{moment.milestone.short}</span>
                        {index === 0 && <i className="moment-spark" />}
                      </span>
                      <div className="moment-copy">
                        <p className="moment-title">
                          {moment.counter.name} <span aria-hidden="true">·</span> {moment.milestone.label}
                        </p>
                        <p className="moment-blurb">{moment.milestone.blurb}</p>
                      </div>
                      <time className="moment-date" dateTime={new Date(moment.at).toISOString()}>
                        {formatDate(moment.at, 'medium')}
                      </time>
                    </li>
                  ))}
                </ol>
                {moments.length > 6 && (
                  <button type="button" className="show-more" onClick={() => setShowAllMoments((v) => !v)}>
                    {showAllMoments ? (
                      <>
                        Show fewer moments <ChevronUp size={15} strokeWidth={2.2} aria-hidden="true" />
                      </>
                    ) : (
                      <>
                        Show all {moments.length} moments <ChevronDown size={15} strokeWidth={2.2} aria-hidden="true" />
                      </>
                    )}
                  </button>
                )}
              </>
            )}
          </section>

          <section className="journey-section" aria-labelledby="chapters-heading">
            <div className="section-row section-row-tight">
              <div>
                <h2 id="chapters-heading" className="section-title section-title-small">
                  Fresh chapters
                </h2>
                <p className="section-sub">Every restart is a decision to keep going.</p>
              </div>
            </div>

            {chapters.length === 0 ? (
              <div className="chapters-empty">
                <span className="chapters-empty-icon" aria-hidden="true">
                  <Sprout size={18} strokeWidth={2} />
                </span>
                <p>
                  No resets logged — and if one happens, it will live here as a chapter, not a failure. Your clocks keep
                  your past streaks safe.
                </p>
              </div>
            ) : (
              <>
                <ul className="chapters-list">
                  {visibleChapters.map(({ key, counter, reset }) => (
                    <li key={key} className="chapter-card" style={colorVars(counter.color) as CSSProperties}>
                      <div className="chapter-head">
                        <span className="chapter-icon" aria-hidden="true">
                          <Glyph icon={counter.icon} size={18} strokeWidth={2} />
                        </span>
                        <div className="chapter-head-copy">
                          <p className="chapter-title">
                            {counter.name} <span aria-hidden="true">·</span> {formatDate(reset.at, 'medium')}
                          </p>
                          <p className="chapter-streak">
                            A chapter of {formatFriendlyDuration(reset.previousStreakMs)} — kept close.
                          </p>
                        </div>
                      </div>
                      {reset.note && <p className="chapter-note">&ldquo;{reset.note}&rdquo;</p>}
                    </li>
                  ))}
                </ul>
                {chapters.length > 4 && (
                  <button type="button" className="show-more" onClick={() => setShowAllChapters((v) => !v)}>
                    {showAllChapters ? (
                      <>
                        Show fewer chapters <ChevronUp size={15} strokeWidth={2.2} aria-hidden="true" />
                      </>
                    ) : (
                      <>
                        Show all {chapters.length} chapters <ChevronDown size={15} strokeWidth={2.2} aria-hidden="true" />
                      </>
                    )}
                  </button>
                )}
              </>
            )}
          </section>
        </>
      )}
    </main>
  );
}
