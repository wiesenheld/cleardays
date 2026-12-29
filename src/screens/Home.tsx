import { useState } from 'react';
import { Plus, Sun, UserRound } from 'lucide-react';
import type { Counter, Settings } from '../types';
import { navigate } from '../hooks/useRoute';
import { useNow } from '../hooks/useNow';
import { dateKey, greetingFor, todayLabel } from '../lib/time';
import { pledgeStreak } from '../lib/pledges';
import { cx, initials } from '../lib/utils';
import { CounterCard } from '../components/CounterCard';
import { PledgeCard } from '../components/PledgeCard';
import { AddCounterSheet } from '../sheets/AddCounterSheet';
import { plural } from '../lib/format';

interface HomeProps {
  counters: Counter[];
  settings: Settings;
  pledges: Record<string, string>;
  onPledge: () => void;
  onAddCounter: (counter: Counter) => void;
}

export function Home({ counters, settings, pledges, onPledge, onAddCounter }: HomeProps) {
  const now = useNow(1000);
  const [addOpen, setAddOpen] = useState(false);

  const todayKey = dateKey(now);
  const pledgedToday = Boolean(pledges[todayKey]);
  const streak = pledgeStreak(pledges, now);
  const greeting = greetingFor(now);
  const avatarText = initials(settings.name);
  const count = counters.length;

  return (
    <main className="screen home-screen">
      <header className="home-head">
        <div className="home-head-copy">
          <p className="eyebrow">{todayLabel(now)}</p>
          <h1 className="home-greeting">
            {greeting}
            {settings.name ? (
              <>
                , <em>{settings.name}</em>
              </>
            ) : null}
            .
          </h1>
          <p className="home-sub">Here&rsquo;s to another clear day.</p>
        </div>
        <button
          type="button"
          className={cx('avatar-btn', avatarText && 'has-initials')}
          onClick={() => navigate('/settings')}
          aria-label="Open settings"
        >
          {avatarText ? <span aria-hidden="true">{avatarText}</span> : <UserRound size={20} strokeWidth={2} aria-hidden="true" />}
        </button>
      </header>

      {count > 0 && (
        <div className="home-pledge">
          <PledgeCard pledgedToday={pledgedToday} streak={streak} onPledge={onPledge} />
        </div>
      )}

      <section className="counters-section" aria-labelledby="counters-heading">
        <div className="section-row">
          <div>
            <h2 id="counters-heading" className="section-title">
              Your counters
            </h2>
            <p className="section-sub">
              {count > 0
                ? `${count} ${plural(count, 'clock')} running — updating live.`
                : 'Nothing ticking yet.'}
            </p>
          </div>
          <button type="button" className="add-btn" onClick={() => setAddOpen(true)}>
            <Plus size={17} strokeWidth={2.5} aria-hidden="true" />
            Add
          </button>
        </div>

        {count > 0 ? (
          <div className="counter-list">
            {counters.map((counter, index) => (
              <CounterCard
                key={counter.id}
                counter={counter}
                now={now}
                index={index}
                onOpen={() => navigate(`/counter/${encodeURIComponent(counter.id)}`)}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <span className="empty-icon" aria-hidden="true">
              <Sun size={28} strokeWidth={1.9} />
            </span>
            <h3>Your first clear day starts here.</h3>
            <p>
              Add a counter for anything you&rsquo;re leaving behind. The clock runs on its own — you just keep going.
            </p>
            <button type="button" className="btn btn-primary" onClick={() => setAddOpen(true)}>
              <Plus size={18} strokeWidth={2.4} aria-hidden="true" />
              Add your first counter
            </button>
          </div>
        )}
      </section>

      <AddCounterSheet
        open={addOpen}
        onClose={() => setAddOpen(false)}
        counters={counters}
        currency={settings.currency}
        onAdd={onAddCounter}
      />
    </main>
  );
}
