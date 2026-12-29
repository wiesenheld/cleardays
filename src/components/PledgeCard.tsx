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
    timerRef.current = window.setTimeout(() => setBurst(false), 950);
  };

  const streakLabel = streak >= 2 ? `${streak} days in a row` : streak === 1 ? 'One day at a time' : 'A fresh promise';

  return (
    <section className={cx('pledge-card', pledgedToday && 'is-pledged')} aria-label="Daily pledge">
      <span className="pledge-glow" aria-hidden="true" />
      <span className="pledge-arc pledge-arc-one" aria-hidden="true" />
      <span className="pledge-arc pledge-arc-two" aria-hidden="true" />

      <div className="pledge-top">
        <span className="pledge-kicker">
          <Sunrise size={15} strokeWidth={2.2} aria-hidden="true" />
          Daily pledge
        </span>
        <span className="pledge-streak">{streakLabel}</span>
      </div>

      <h2 className="pledge-title">
        {pledgedToday ? (
          <>
            Today&rsquo;s promise <em>is made.</em>
          </>
        ) : (
          <>
            Just for today, <em>I choose clear.</em>
          </>
        )}
      </h2>

      <div className="pledge-bottom">
        <p className="pledge-copy">
          {pledgedToday ? 'Carry it gently. Come back tomorrow to make it again.' : 'One small promise. One clear day.'}
        </p>
        {pledgedToday ? (
          <span className="pledge-done">
            <Check size={15} strokeWidth={2.8} aria-hidden="true" />
            Pledged
          </span>
        ) : (
          <button type="button" className="pledge-btn" onClick={handlePledge}>
            I&rsquo;m in
            <ArrowRight size={16} strokeWidth={2.4} aria-hidden="true" />
          </button>
        )}
      </div>

      {burst && (
        <span className="pledge-burst" aria-hidden="true">
          {Array.from({ length: 10 }).map((_, i) => (
            <i key={i} style={{ ['--i' as string]: i }} />
          ))}
        </span>
      )}
    </section>
  );
}
