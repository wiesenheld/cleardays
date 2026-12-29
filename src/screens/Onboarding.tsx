import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Info,
  LockKeyhole,
  Plus,
  Sparkles,
  Timer,
  Trophy,
  Waves,
} from 'lucide-react';
import type { Counter, SubstanceTemplate } from '../types';
import { CATEGORY_LABELS, SUBSTANCES } from '../data/substances';
import { colorVars } from '../data/colors';
import { useNow } from '../hooks/useNow';
import { DAY_MS, fromLocalInput, HOUR_MS, MINUTE_MS, SECOND_MS, toLocalInput } from '../lib/time';
import { cx } from '../lib/utils';
import { CounterCard } from '../components/CounterCard';
import { BrandLockup } from '../components/Brand';
import { Glyph } from '../components/Icons';

export interface OnboardingSelection {
  template: SubstanceTemplate;
  startedAtMs: number;
}

export interface OnboardingResult {
  name: string;
  selections: OnboardingSelection[];
}

interface OnboardingProps {
  onFinish: (result: OnboardingResult) => void;
  onDemo: () => void;
}

type Step = 0 | 1 | 2;

const CATEGORY_ORDER: SubstanceTemplate['category'][] = ['substance', 'habit'];

const WELCOME_FEATURES = [
  { icon: Timer, label: 'Live timers' },
  { icon: Trophy, label: 'Milestones' },
  { icon: Waves, label: 'Urge toolkit' },
];

export function Onboarding({ onFinish, onDemo }: OnboardingProps) {
  const [step, setStep] = useState<Step>(0);
  const [selected, setSelected] = useState<string[]>([]);
  const [drafts, setDrafts] = useState<Record<string, number>>({});
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const now = useNow(1000);

  const previewCounter: Counter = useMemo(() => {
    const start = Date.now() - (46 * DAY_MS + 6 * HOUR_MS + 22 * MINUTE_MS + 9 * SECOND_MS);
    return {
      id: 'preview',
      name: 'Alcohol',
      icon: 'wine',
      color: 'amber',
      startedAt: new Date(start).toISOString(),
      createdAt: new Date(start).toISOString(),
      resets: [],
    };
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [step]);

  const selectedTemplates = useMemo(
    () => SUBSTANCES.filter((s) => selected.includes(s.id)),
    [selected],
  );

  const toggle = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const goToDates = () => {
    if (selected.length === 0) return;
    const nowMs = Date.now();
    setDrafts((prev) => {
      const next = { ...prev };
      for (const id of selected) {
        if (!(id in next) || !Number.isFinite(next[id])) next[id] = nowMs;
      }
      return next;
    });
    setError('');
    setStep(2);
  };

  const setAllNow = () => {
    const nowMs = Date.now();
    setDrafts((prev) => {
      const next = { ...prev };
      for (const id of selected) next[id] = nowMs;
      return next;
    });
    setError('');
  };

  const finish = () => {
    const nowMs = Date.now();
    const invalid = selected.some((id) => {
      const ms = drafts[id];
      return !Number.isFinite(ms) || ms > nowMs + 60_000;
    });
    if (invalid) {
      setError('Choose a valid start time for every counter — it can’t be in the future.');
      return;
    }
    setError('');
    onFinish({
      name: name.trim().slice(0, 24),
      selections: selectedTemplates.map((template) => ({ template, startedAtMs: drafts[template.id] })),
    });
  };

  if (step === 0) {
    return (
      <div className="onboarding onboarding-welcome">
        <span className="welcome-blob welcome-blob-one" aria-hidden="true" />
        <span className="welcome-blob welcome-blob-two" aria-hidden="true" />

        <header className="welcome-top">
          <BrandLockup compact />
          <span className="onboard-private">
            <LockKeyhole size={13} strokeWidth={2.2} aria-hidden="true" />
            Private on this device
          </span>
        </header>

        <div className="welcome-body">
          <div className="welcome-copy">
            <p className="eyebrow">A GENTLER WAY TO KEEP GOING</p>
            <h1 className="welcome-title">
              Every clear <em>hour</em> counts.
            </h1>
            <p className="welcome-lead">
              Track your time away from the things that were holding you back — one honest, imperfect day at a time.
            </p>
          </div>

          <div className="preview-shell" aria-hidden="true">
            <span className="preview-pill">
              <span className="live-dot" />
              Live preview
            </span>
            <div className="preview-tilt">
              <CounterCard counter={previewCounter} now={now} interactive={false} />
            </div>
          </div>

          <div className="feature-row">
            {WELCOME_FEATURES.map(({ icon: Icon, label }) => (
              <div key={label} className="feature-chip">
                <span className="feature-chip-icon" aria-hidden="true">
                  <Icon size={16} strokeWidth={2.1} />
                </span>
                <span>{label}</span>
              </div>
            ))}
          </div>

          <div className="welcome-cta">
            <button type="button" className="btn btn-primary btn-large btn-block" onClick={() => setStep(1)}>
              Set up my counters
              <ArrowRight size={18} strokeWidth={2.4} aria-hidden="true" />
            </button>
            <button type="button" className="btn btn-text btn-block" onClick={onDemo}>
              <Sparkles size={16} strokeWidth={2.1} aria-hidden="true" />
              Explore with a sample journey
            </button>
            <p className="welcome-note">No account. No judgement. Just yours.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="onboarding onboarding-flow">
      <header className="onboard-top">
        <button
          type="button"
          className="round-btn"
          onClick={() => setStep((s) => (s === 2 ? 1 : 0))}
          aria-label="Go back"
        >
          <ArrowLeft size={19} strokeWidth={2.2} aria-hidden="true" />
        </button>
        <div
          className="step-track"
          role="progressbar"
          aria-label="Setup progress"
          aria-valuemin={1}
          aria-valuemax={3}
          aria-valuenow={step + 1}
        >
          {[0, 1, 2].map((i) => (
            <span key={i} className={cx('step-seg', i < step && 'is-done', i === step && 'is-active')} />
          ))}
        </div>
        <span className="step-count">{step + 1} / 3</span>
      </header>

      {step === 1 ? (
        <>
          <div className="onboarding-scroll" ref={scrollRef}>
            <div className="onboard-heading">
              <p className="eyebrow">STEP 2 OF 3</p>
              <h1 className="onboard-title">
                What are you <em>leaving behind?</em>
              </h1>
              <p className="onboard-lead">Pick everything you want a timer for. You can add more later.</p>
            </div>

            {CATEGORY_ORDER.map((category) => (
              <section key={category} className="onboard-group" aria-label={CATEGORY_LABELS[category]}>
                <h2 className="onboard-group-title">{CATEGORY_LABELS[category]}</h2>
                <div className="onboard-grid">
                  {SUBSTANCES.filter((s) => s.category === category).map((s) => {
                    const isSelected = selected.includes(s.id);
                    return (
                      <button
                        key={s.id}
                        type="button"
                        className={cx('onboard-tile', isSelected && 'is-selected')}
                        style={colorVars(s.color) as CSSProperties}
                        aria-pressed={isSelected}
                        onClick={() => toggle(s.id)}
                      >
                        <span className="onboard-tile-icon" aria-hidden="true">
                          <Glyph icon={s.icon} size={20} strokeWidth={2} />
                        </span>
                        <span className="onboard-tile-name">{s.name}</span>
                        <span className="onboard-tile-check" aria-hidden="true">
                          {isSelected ? <Check size={14} strokeWidth={3} /> : <Plus size={14} strokeWidth={2.4} />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            ))}
            <p className="onboard-tip">
              <Info size={14} strokeWidth={2} aria-hidden="true" />
              Leaving behind something not listed? You can create a custom counter once you&rsquo;re in.
            </p>
          </div>

          <footer className="onboard-foot">
            <p className="foot-hint">
              {selected.length === 0
                ? 'Choose at least one to continue.'
                : `${selected.length} selected · one day at a time`}
            </p>
            <button
              type="button"
              className="btn btn-primary btn-large btn-block"
              disabled={selected.length === 0}
              onClick={goToDates}
            >
              Continue
              <ArrowRight size={18} strokeWidth={2.4} aria-hidden="true" />
            </button>
          </footer>
        </>
      ) : (
        <>
          <div className="onboarding-scroll" ref={scrollRef}>
            <div className="onboard-heading">
              <p className="eyebrow">STEP 3 OF 3</p>
              <h1 className="onboard-title">
                When did <em>it</em> begin?
              </h1>
              <p className="onboard-lead">
                Set when each clock should start. An estimate is okay — what matters is from here on.
              </p>
            </div>

            <label className="field onboard-name-field">
              <span className="field-label">
                What should we call you? <span className="field-optional">optional</span>
              </span>
              <input
                className="text-input"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value.slice(0, 24))}
                placeholder="First name or nickname"
                autoComplete="given-name"
                autoCapitalize="words"
                maxLength={24}
              />
            </label>

            <div className="onboard-dates-head">
              <h2 className="onboard-group-title">Your clocks</h2>
              {selectedTemplates.length > 1 && (
                <button type="button" className="text-link" onClick={setAllNow}>
                  Set all to now
                </button>
              )}
            </div>

            <div className="onboard-date-list">
              {selectedTemplates.map((template) => {
                const ms = drafts[template.id];
                const valid = Number.isFinite(ms);
                return (
                  <div
                    key={template.id}
                    className={cx('date-card', !valid && 'has-error')}
                    style={colorVars(template.color) as CSSProperties}
                  >
                    <div className="date-card-head">
                      <span className="date-card-icon" aria-hidden="true">
                        <Glyph icon={template.icon} size={19} strokeWidth={2} />
                      </span>
                      <span className="date-card-name">{template.name}</span>
                    </div>
                    <label className="date-card-input-wrap">
                      <span>Clear since</span>
                      <input
                        type="datetime-local"
                        className="date-card-input"
                        value={valid ? toLocalInput(ms) : ''}
                        max={toLocalInput(Math.max(now, Date.now()))}
                        onChange={(e) => {
                          const next = fromLocalInput(e.target.value);
                          setDrafts((prev) => ({ ...prev, [template.id]: Number.isFinite(next) ? next : NaN }));
                          setError('');
                        }}
                        aria-label={`Clear since date for ${template.name}`}
                      />
                    </label>
                  </div>
                );
              })}
            </div>

            {error && (
              <p className="onboard-error" role="alert">
                {error}
              </p>
            )}

            <p className="onboard-tip">
              <Info size={14} strokeWidth={2} aria-hidden="true" />
              Started earlier than today? Adjust the date now, or fine-tune it anytime from the counter&rsquo;s edit
              screen.
            </p>
          </div>

          <footer className="onboard-foot">
            <button type="button" className="btn btn-primary btn-large btn-block" onClick={finish}>
              <Sparkles size={17} strokeWidth={2.2} aria-hidden="true" />
              Start my counters
            </button>
          </footer>
        </>
      )}
    </div>
  );
}
