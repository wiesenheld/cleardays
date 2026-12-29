import { useState } from 'react';
import { ChevronDown, Heart, RotateCcw, ShieldCheck, Sparkles, Trash2, UserRound } from 'lucide-react';
import type { Counter, Settings as SettingsModel } from '../types';
import { CURRENCIES } from '../lib/format';
import { BrandMark } from '../components/Brand';
import { ConfirmSheet } from '../sheets/ConfirmSheet';

interface SettingsProps {
  settings: SettingsModel;
  counters: Counter[];
  onUpdateSettings: (patch: Partial<SettingsModel>) => void;
  onLoadDemo: () => void;
  onClearAll: () => void;
}

type PendingAction = 'demo' | 'clear' | null;

export function Settings({ settings, counters, onUpdateSettings, onLoadDemo, onClearAll }: SettingsProps) {
  const [pending, setPending] = useState<PendingAction>(null);

  const requestDemo = () => {
    if (counters.length > 0) setPending('demo');
    else onLoadDemo();
  };

  const requestClear = () => {
    if (settings.isDemo) {
      onClearAll();
    } else {
      setPending('clear');
    }
  };

  return (
    <main className="screen settings-screen">
      <header className="page-head">
        <p className="eyebrow">MAKE IT YOURS</p>
        <h1 className="page-title">
          Settle <em>in</em>.
        </h1>
        <p className="page-sub">A few gentle details, kept only on this device.</p>
      </header>

      {settings.isDemo && (
        <section className="demo-banner" aria-label="Sample journey">
          <span className="demo-banner-icon" aria-hidden="true">
            <Sparkles size={18} strokeWidth={2} />
          </span>
          <div className="demo-banner-copy">
            <p className="demo-banner-title">You&rsquo;re exploring a sample journey</p>
            <p className="demo-banner-sub">These clocks are example data. Clear them whenever you&rsquo;re ready to begin your own.</p>
            <button type="button" className="demo-banner-btn" onClick={requestClear}>
              Start my own journey
            </button>
          </div>
        </section>
      )}

      <section className="settings-section" aria-labelledby="you-heading">
        <h2 id="you-heading" className="settings-heading">
          For you
        </h2>
        <div className="settings-card">
          <div className="settings-row settings-field-row">
            <div className="settings-row-copy">
              <span className="settings-row-icon" aria-hidden="true">
                <UserRound size={18} strokeWidth={2} />
              </span>
              <div>
                <label className="settings-label" htmlFor="settings-name">
                  What should we call you?
                </label>
                <p className="settings-meta">Used only for the greeting on Today.</p>
              </div>
            </div>
            <input
              id="settings-name"
              className="text-input settings-name-input"
              type="text"
              value={settings.name}
              onChange={(e) => onUpdateSettings({ name: e.target.value.slice(0, 24) })}
              placeholder="First name or nickname"
              autoComplete="given-name"
              autoCapitalize="words"
              maxLength={24}
            />
          </div>

          <div className="settings-divider" />

          <div className="settings-row settings-field-row">
            <div className="settings-row-copy">
              <span className="settings-row-icon" aria-hidden="true">
                <span className="currency-glyph">¤</span>
              </span>
              <div>
                <label className="settings-label" htmlFor="settings-currency">
                  Currency
                </label>
                <p className="settings-meta">Used for savings estimates. Nothing is ever charged.</p>
              </div>
            </div>
            <div className="select-wrap">
              <select
                id="settings-currency"
                className="select-input"
                value={settings.currency}
                onChange={(e) => onUpdateSettings({ currency: e.target.value })}
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
              <ChevronDown size={16} strokeWidth={2.2} aria-hidden="true" />
            </div>
          </div>
        </div>
        <p className="settings-saved">
          <span className="live-dot" aria-hidden="true" />
          Saved automatically on this device
        </p>
      </section>

      <section className="settings-section" aria-labelledby="data-heading">
        <h2 id="data-heading" className="settings-heading">
          Your data
        </h2>
        <div className="settings-card settings-actions">
          <button type="button" className="settings-action" onClick={requestDemo}>
            <span className="settings-row-icon is-gold" aria-hidden="true">
              <Sparkles size={18} strokeWidth={2} />
            </span>
            <span className="settings-action-copy">
              <span className="settings-label">Load sample journey</span>
              <span className="settings-meta">Take a look around with three example counters.</span>
            </span>
          </button>
          <div className="settings-divider" />
          <button type="button" className="settings-action is-danger" onClick={requestClear}>
            <span className="settings-row-icon is-danger" aria-hidden="true">
              {settings.isDemo ? <RotateCcw size={18} strokeWidth={2} /> : <Trash2 size={18} strokeWidth={2} />}
            </span>
            <span className="settings-action-copy">
              <span className="settings-label">
                {settings.isDemo ? 'Start fresh with my own counters' : 'Clear all data & start over'}
              </span>
              <span className="settings-meta">
                {settings.isDemo
                  ? 'Clear the sample clocks and return to the welcome screen.'
                  : 'Remove every counter, chapter, note and pledge from this device.'}
              </span>
            </span>
          </button>
        </div>
      </section>

      <section className="privacy-card" aria-label="Privacy">
        <span className="privacy-icon" aria-hidden="true">
          <ShieldCheck size={22} strokeWidth={2} />
        </span>
        <div>
          <h2 className="privacy-title">Private by design</h2>
          <p>
            Everything you track and write stays in this app on this device. No account, no cloud, no ads, no tracking —
            just your own quiet corner.
          </p>
        </div>
      </section>

      <section className="care-note" aria-label="A note on care">
        <Heart size={16} strokeWidth={2} aria-hidden="true" />
        <p>
          ClearDays is a self-tracking tool, not medical care or crisis support. If you are in immediate danger, contact
          your local emergency services or someone you trust.
        </p>
      </section>

      <footer className="settings-footer">
        <BrandMark size={34} />
        <div>
          <p className="settings-footer-name">ClearDays</p>
          <p className="settings-footer-meta">Version 1.0 · Made for quiet victories.</p>
        </div>
      </footer>

      <ConfirmSheet
        open={pending === 'demo'}
        onClose={() => setPending(null)}
        onConfirm={onLoadDemo}
        eyebrow="SAMPLE JOURNEY"
        title="Try it with example data?"
        description={
          <>
            <p>
              This replaces the {counters.length} {counters.length === 1 ? 'counter' : 'counters'} currently on this
              device with three example clocks, notes and past chapters from a fictional journey.
            </p>
            <p>Nothing here is uploaded anywhere. You can clear it whenever you like.</p>
          </>
        }
        confirmLabel="Load sample journey"
        cancelLabel="Keep my data"
        tone="primary"
        icon={<Sparkles size={22} strokeWidth={2} aria-hidden="true" />}
      />

      <ConfirmSheet
        open={pending === 'clear'}
        onClose={() => setPending(null)}
        onConfirm={onClearAll}
        title="Clear everything?"
        description={
          <>
            <p>
              This removes all {counters.length} {counters.length === 1 ? 'counter' : 'counters'}, your milestones, notes
              and pledges from this device, and returns you to the welcome screen.
            </p>
            <p>This can&rsquo;t be undone.</p>
          </>
        }
        confirmLabel="Clear everything"
        cancelLabel="Keep my data"
        icon={<Trash2 size={22} strokeWidth={2} aria-hidden="true" />}
      />
    </main>
  );
}
