import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Sunrise } from 'lucide-react';
import { cx } from '../lib/utils';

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

  const streakLabel = streak >= 2 ? `${streak} days in a row` : streak === 1 ? 'One day at a time' : 'A fresh promise';

  return (
    <section className={cx('pledge-card', pledgedToday && 'is-pledged')} aria-label="Daily pledge">
      <div className="pledge-top">
        <span className="pledge-kicker">
          <Sunrise size={15} strokeWidth={2.2} aria-hidden="true" />
          Daily pledge
        </span>
        <span className="pledge-streak">{streakLabel}</span>
      </div>

      <h2 className="pledge-title">
        {pledgedToday ? 'Today’s promise is made.' : 'Just for today, I choose clear.'}
      </h2>

      <div className="pledge-bottom">
        <p className="pledge-copy">
          {pledgedToday ? 'Come back tomorrow to make it again.' : 'One small promise. One clear day.'}
        </p>
        {pledgedToday ? (
          <span className="pledge-done">
            <Check size={14} strokeWidth={3} aria-hidden="true" />
            Pledged
          </span>
        ) : (
          <button type="button" className="pledge-btn" onClick={handlePledge}>
            I&rsquo;m in
            <ArrowRight size={15} strokeWidth={2.5} aria-hidden="true" />
          </button>
        )}
      </div>

      {burst && <span className="pledge-burst" aria-hidden="true" />}
    </section>
  );
}
