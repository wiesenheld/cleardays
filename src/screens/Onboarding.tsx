import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Info,
  LockKeyhole,
  Sparkles,
  Timer,
  Trophy,
  Waves,
} from 'lucide-react';
import type { Counter, Language, SubstanceTemplate } from '../types';
import { categoryLabel, substanceName, SUBSTANCES } from '../data/substances';
import { useNow } from '../hooks/useNow';
import { DAY_MS, fromLocalInput, HOUR_MS, MINUTE_MS, SECOND_MS, toLocalInput } from '../lib/time';
import { cx } from '../lib/utils';
import { t, tn } from '../i18n';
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
  onLanguageChange?: (lang: Language) => void;
}

type Step = 0 | 1 | 2;

const CATEGORY_ORDER: SubstanceTemplate['category'][] = ['substance', 'habit'];

const WELCOME_FEATURE_ICONS = [Timer, Trophy, Waves] as const;
const WELCOME_FEATURE_KEYS = ['onboard.featureTimers', 'onboard.featureMilestones', 'onboard.featureUrge'] as const;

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
      name: substanceName('alcohol'),
      icon: 'wine',
      color: 'pine',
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
      setError(t('onboard.datesError'));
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
        <header className="welcome-top">
          <BrandLockup compact />
          <span className="onboard-private">
            <LockKeyhole size={12} strokeWidth={2.2} aria-hidden="true" />
            {t('onboard.private')}
          </span>
        </header>

        <div className="welcome-body">
          <div className="welcome-copy">
            <h1 className="welcome-title">{t('onboard.title')}</h1>
            <p className="welcome-lead">{t('onboard.lead')}</p>
          </div>

          <div className="preview-shell" aria-hidden="true">
            <span className="preview-pill">
              <span className="live-dot" />
              {t('onboard.livePreview')}
            </span>
            <div className="preview-tilt">
              <CounterCard counter={previewCounter} now={now} interactive={false} />
            </div>
          </div>

          <div className="feature-row">
            {WELCOME_FEATURE_KEYS.map((key, i) => {
              const Icon = WELCOME_FEATURE_ICONS[i];
              return (
                <div key={key} className="feature-chip">
                  <Icon size={18} strokeWidth={2} aria-hidden="true" />
                  <span>{t(key)}</span>
                </div>
              );
            })}
          </div>

          <div className="welcome-cta">
            <button type="button" className="btn btn-primary btn-large btn-block" onClick={() => setStep(1)}>
              {t('onboard.setup')}
            </button>
            <button type="button" className="btn btn-text btn-block" onClick={onDemo}>
              <Sparkles size={15} strokeWidth={2.1} aria-hidden="true" />
              {t('onboard.exploreDemo')}
            </button>
            <p className="welcome-note">{t('onboard.note')}</p>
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
          aria-label={t('onboard.goBack')}
        >
          <ArrowLeft size={19} strokeWidth={2.2} aria-hidden="true" />
        </button>
        <div
          className="step-track"
          role="progressbar"
          aria-label={t('onboard.progressAria')}
          aria-valuemin={1}
          aria-valuemax={3}
          aria-valuenow={step + 1}
        >
          {[0, 1, 2].map((i) => (
            <span key={i} className={cx('step-seg', i <= step && 'is-active')} />
          ))}
        </div>
        <span className="step-count">{step + 1} / 3</span>
      </header>

      {step === 1 ? (
        <>
          <div className="onboarding-scroll" ref={scrollRef}>
            <div className="onboard-heading">
              <p className="eyebrow">{t('onboard.step2')}</p>
              <h1 className="onboard-title">{t('onboard.chooseTitle')}</h1>
              <p className="onboard-lead">{t('onboard.chooseLead')}</p>
            </div>

            {CATEGORY_ORDER.map((category) => (
              <section key={category} className="onboard-group" aria-label={categoryLabel(category)}>
                <h2 className="onboard-group-title">{categoryLabel(category)}</h2>
                <div className="onboard-grid">
                  {SUBSTANCES.filter((s) => s.category === category).map((s) => {
                    const isSelected = selected.includes(s.id);
                    return (
                      <button
                        key={s.id}
                        type="button"
                        className={cx('onboard-tile', isSelected && 'is-selected')}
                        aria-pressed={isSelected}
                        onClick={() => toggle(s.id)}
                      >
                        <span className="onboard-tile-icon" aria-hidden="true">
                          <Glyph icon={s.icon} size={19} strokeWidth={2} />
                        </span>
                        <span className="onboard-tile-name">{substanceName(s)}</span>
                        {isSelected && (
                          <span className="onboard-tile-check" aria-hidden="true">
                            <Check size={13} strokeWidth={3} />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </section>
            ))}
            <p className="onboard-tip">
              <Info size={14} strokeWidth={2} aria-hidden="true" />
              {t('onboard.tipCustom')}
            </p>
          </div>

          <footer className="onboard-foot">
            <p className="foot-hint">
              {selected.length === 0
                ? t('onboard.chooseAtLeast')
                : tn('onboard.selectedOne', 'onboard.selectedOther', selected.length)}
            </p>
            <button
              type="button"
              className="btn btn-primary btn-large btn-block"
              disabled={selected.length === 0}
              onClick={goToDates}
            >
              {t('onboard.continue')}
            </button>
          </footer>
        </>
      ) : (
        <>
          <div className="onboarding-scroll" ref={scrollRef}>
            <div className="onboard-heading">
              <p className="eyebrow">{t('onboard.step3')}</p>
              <h1 className="onboard-title">{t('onboard.datesTitle')}</h1>
              <p className="onboard-lead">{t('onboard.datesLead')}</p>
            </div>

            <label className="field onboard-name-field">
              <span className="field-label">
                {t('onboard.nameLabel')} <span className="field-optional">{t('common.optional')}</span>
              </span>
              <input
                className="text-input"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value.slice(0, 24))}
                placeholder={t('settings.namePlaceholder')}
                autoComplete="given-name"
                autoCapitalize="words"
                maxLength={24}
              />
            </label>

            <div className="onboard-dates-head">
              <h2 className="onboard-group-title">{t('onboard.yourClocks')}</h2>
              {selectedTemplates.length > 1 && (
                <button type="button" className="text-link" onClick={setAllNow}>
                  {t('onboard.setAllNow')}
                </button>
              )}
            </div>

            <div className="onboard-date-list">
              {selectedTemplates.map((template) => {
                const ms = drafts[template.id];
                const valid = Number.isFinite(ms);
                return (
                  <div key={template.id} className={cx('date-card', !valid && 'has-error')}>
                    <div className="date-card-head">
                      <span className="date-card-icon" aria-hidden="true">
                        <Glyph icon={template.icon} size={19} strokeWidth={2} />
                      </span>
                      <span className="date-card-name">{substanceName(template)}</span>
                    </div>
                    <label className="date-card-input-wrap">
                      <span>{t('form.clearSince')}</span>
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
                        aria-label={t('onboard.dateAria', { name: substanceName(template) })}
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
              {t('onboard.tipDates')}
            </p>
          </div>

          <footer className="onboard-foot">
            <button type="button" className="btn btn-primary btn-large btn-block" onClick={finish}>
              {t('onboard.start')}
            </button>
          </footer>
        </>
      )}
    </div>
  );
}
