import { useState } from 'react';
import { ChevronDown, ChevronUp, Sprout, Sun } from 'lucide-react';
import type { Counter, ResetEntry } from '../types';
import { MILESTONES, milestoneText, type Milestone } from '../data/milestones';
import { displayCounterName } from '../data/substances';
import { navigate } from '../hooks/useRoute';
import { useNow } from '../hooks/useNow';
import { formatDate, formatFriendlyDuration, formatMoney, formatShortSpan } from '../lib/format';
import { longestStreakMs, totalSaved } from '../lib/state';
import { DAY_MS, elapsedMs, parseTime } from '../lib/time';
import { cx } from '../lib/utils';
import { getLocale, t, tn } from '../i18n';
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
        <p className="eyebrow">{t('journey.eyebrow')}</p>
        <h1 className="page-title">{t('journey.title')}</h1>
        <p className="page-sub">{t('journey.lead')}</p>
      </header>

      <section className="journey-hero" aria-label={t('journey.summaryAria')}>
        <p className="journey-hero-eyebrow">{t('journey.combined')}</p>
        <div className="journey-big">
          <span className="journey-big-number">{combinedDays.toLocaleString(getLocale())}</span>
          <span className="journey-big-unit">{tn('journey.dayOne', 'journey.dayOther', combinedDays)}</span>
        </div>
        <div className="journey-mini-grid">
          <div className="journey-mini">
            <span className="journey-mini-label">{t('journey.longest')}</span>
            <strong className="journey-mini-value">{bestStreak > 0 ? formatShortSpan(bestStreak) : '—'}</strong>
          </div>
          <div className="journey-mini">
            <span className="journey-mini-label">{t('journey.money')}</span>
            <strong className="journey-mini-value">{formatMoney(moneyKept, currency)}</strong>
          </div>
          <div className="journey-mini">
            <span className="journey-mini-label">{t('journey.pledges')}</span>
            <strong className="journey-mini-value">{pledgeCount}</strong>
          </div>
        </div>
      </section>

      {counters.length === 0 ? (
        <section className="journey-empty">
          <span className="empty-icon" aria-hidden="true">
            <Sun size={26} strokeWidth={1.9} />
          </span>
          <h2>{t('journey.emptyTitle')}</h2>
          <p>{t('journey.emptyBody')}</p>
          <button type="button" className="btn btn-primary" onClick={() => navigate('/home')}>
            {t('journey.goToday')}
          </button>
        </section>
      ) : (
        <>
          <section className="journey-section" aria-labelledby="moments-heading">
            <div className="section-row section-row-tight">
              <div>
                <h2 id="moments-heading" className="section-title section-title-small">
                  {t('journey.moments')}
                </h2>
                <p className="section-sub">
                  {moments.length > 0
                    ? tn('journey.momentsSubOne', 'journey.momentsSubOther', moments.length)
                    : t('journey.momentsNone')}
                </p>
              </div>
            </div>

            {moments.length === 0 ? (
              <div className="moments-empty">
                <span className="moments-empty-icon" aria-hidden="true">
                  <Sprout size={20} strokeWidth={2} />
                </span>
                <div>
                  <p className="moments-empty-title">{t('journey.momentsEmptyTitle')}</p>
                  <p className="moments-empty-copy">{t('journey.momentsEmptyCopy')}</p>
                </div>
              </div>
            ) : (
              <>
                <ol className="moments-list">
                  {visibleMoments.map((moment, index) => {
                    const text = milestoneText(moment.milestone);
                    return (
                      <li key={moment.key} className={cx('moment-item', index === 0 && 'is-latest')}>
                        <span className="moment-medal" aria-hidden="true">
                          <span>{text.short}</span>
                        </span>
                        <div className="moment-copy">
                          <p className="moment-title">
                            {displayCounterName(moment.counter)} <span aria-hidden="true">·</span> {text.label}
                          </p>
                          <p className="moment-blurb">{text.blurb}</p>
                        </div>
                        <time className="moment-date" dateTime={new Date(moment.at).toISOString()}>
                          {formatDate(moment.at, 'medium')}
                        </time>
                      </li>
                    );
                  })}
                </ol>
                {moments.length > 6 && (
                  <button type="button" className="show-more" onClick={() => setShowAllMoments((v) => !v)}>
                    {showAllMoments ? (
                      <>
                        {t('journey.fewerMoments')} <ChevronUp size={15} strokeWidth={2.2} aria-hidden="true" />
                      </>
                    ) : (
                      <>
                        {t('journey.allMoments', { count: moments.length })}{' '}
                        <ChevronDown size={15} strokeWidth={2.2} aria-hidden="true" />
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
                  {t('journey.chapters')}
                </h2>
                <p className="section-sub">{t('journey.chaptersSub')}</p>
              </div>
            </div>

            {chapters.length === 0 ? (
              <div className="chapters-empty">
                <span className="chapters-empty-icon" aria-hidden="true">
                  <Sprout size={18} strokeWidth={2} />
                </span>
                <p>{t('journey.chaptersEmpty')}</p>
              </div>
            ) : (
              <>
                <ul className="chapters-list">
                  {visibleChapters.map(({ key, counter, reset }) => (
                    <li key={key} className="chapter-card">
                      <div className="chapter-head">
                        <span className="chapter-icon" aria-hidden="true">
                          <Glyph icon={counter.icon} size={18} strokeWidth={2} />
                        </span>
                        <div className="chapter-head-copy">
                          <p className="chapter-title">
                            {displayCounterName(counter)} <span aria-hidden="true">·</span>{' '}
                            {formatDate(reset.at, 'medium')}
                          </p>
                          <p className="chapter-streak">
                            {t('journey.chapterOf', { duration: formatFriendlyDuration(reset.previousStreakMs) })}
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
                        {t('journey.fewerChapters')} <ChevronUp size={15} strokeWidth={2.2} aria-hidden="true" />
                      </>
                    ) : (
                      <>
                        {t('journey.allChapters', { count: chapters.length })}{' '}
                        <ChevronDown size={15} strokeWidth={2.2} aria-hidden="true" />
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
