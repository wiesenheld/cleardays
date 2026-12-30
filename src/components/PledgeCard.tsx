import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Sunrise } from 'lucide-react';
import { cx } from '../lib/utils';
import { t } from '../i18n';

interface PledgeCardProps {
  pledgedToday: boolean;
  streak: number;
  onPledge: () => void;
}

export function PledgeCard({ pledgedToday, streak, onPledge }: PledgeCardProps) {
  const [burst, setBurst] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    },
    [],
  );

  const handlePledge = () => {
    if (pledgedToday) return;
    onPledge();
    setBurst(true);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setBurst(false), 700);
  };

  const streakLabel =
    streak >= 2
      ? t('pledge.streakMany', { count: streak })
      : streak === 1
        ? t('pledge.streakOne')
        : t('pledge.streakFresh');

  return (
    <section className={cx('pledge-card', pledgedToday && 'is-pledged')} aria-label={t('pledge.aria')}>
      <div className="pledge-top">
        <span className="pledge-kicker">
          <Sunrise size={15} strokeWidth={2.2} aria-hidden="true" />
          {t('pledge.kicker')}
        </span>
        <span className="pledge-streak">{streakLabel}</span>
      </div>

      <h2 className="pledge-title">
        {pledgedToday ? t('pledge.titleDone') : t('pledge.titleOpen')}
      </h2>

      <div className="pledge-bottom">
        <p className="pledge-copy">
          {pledgedToday ? t('pledge.copyDone') : t('pledge.copyOpen')}
        </p>
        {pledgedToday ? (
          <span className="pledge-done">
            <Check size={14} strokeWidth={3} aria-hidden="true" />
            {t('pledge.done')}
          </span>
        ) : (
          <button type="button" className="pledge-btn" onClick={handlePledge}>
            {t('pledge.cta')}
            <ArrowRight size={15} strokeWidth={2.5} aria-hidden="true" />
          </button>
        )}
      </div>

      {burst && <span className="pledge-burst" aria-hidden="true" />}
    </section>
  );
}
