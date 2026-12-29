import { useState, type CSSProperties, type FormEvent } from 'react';
import { CalendarDays, Coins, PenLine, Quote, Wallet } from 'lucide-react';
import type { ColorKey, Counter, IconKey, SubstanceTemplate } from '../types';
import { COLOR_KEYS, colorVars, paletteFor } from '../data/colors';
import { MILESTONES } from '../data/milestones';
import { formatDate, formatMoney } from '../lib/format';
import { fromLocalInput, toLocalInput } from '../lib/time';
import { cx } from '../lib/utils';
import { Glyph, ICON_KEYS } from './Icons';

export const COUNTER_FORM_ID = 'counter-form';

export interface CounterDraft {
  name: string;
  icon: IconKey;
  color: ColorKey;
  startedAtMs: number;
  dailySpend: string;
  why: string;
}

export function draftFromTemplate(template?: SubstanceTemplate): CounterDraft {
  return {
    name: template?.name ?? '',
    icon: template?.icon ?? 'sparkles',
    color: template?.color ?? 'pine',
    startedAtMs: Date.now(),
    dailySpend: '',
    why: '',
  };
}

export function draftFromCounter(counter: Counter): CounterDraft {
  return {
    name: counter.name,
    icon: counter.icon,
    color: counter.color,
    startedAtMs: new Date(counter.startedAt).getTime(),
    dailySpend: counter.dailySpend ? String(counter.dailySpend) : '',
    why: counter.why ?? '',
  };
}

export interface CounterFormResult {
  name: string;
  icon: IconKey;
  color: ColorKey;
  startedAtMs: number;
  dailySpend?: number;
  why?: string;
}

export function validateDraft(
  draft: CounterDraft,
  now: number = Date.now(),
): { errors: Partial<Record<'name' | 'startedAt' | 'dailySpend', string>>; result?: CounterFormResult } {
  const errors: Partial<Record<'name' | 'startedAt' | 'dailySpend', string>> = {};
  const name = draft.name.trim();
  if (!name) errors.name = 'Give this counter a name.';
  if (!Number.isFinite(draft.startedAtMs)) errors.startedAt = 'Choose a valid date and time.';
  else if (draft.startedAtMs > now + 60_000) errors.startedAt = 'The start time can’t be in the future.';

  const spendText = draft.dailySpend.trim().replace(',', '.');
  let dailySpend: number | undefined;
  if (spendText) {
    const parsed = Number(spendText);
    if (!Number.isFinite(parsed) || parsed < 0) errors.dailySpend = 'Enter a positive amount, or leave this blank.';
    else if (parsed > 0) dailySpend = Math.round(parsed * 100) / 100;
  }

  if (Object.keys(errors).length > 0) return { errors };
  return {
    errors,
    result: {
      name: name.slice(0, 40),
      icon: draft.icon,
      color: draft.color,
      startedAtMs: draft.startedAtMs,
      dailySpend,
      why: draft.why.trim() ? draft.why.trim().slice(0, 200) : undefined,
    },
  };
}

interface CounterFormProps {
  draft: CounterDraft;
  onChange: (patch: Partial<CounterDraft>) => void;
  onSubmit: (result: CounterFormResult) => void;
  currency: string;
  submitLabel?: string;
  autoFocusName?: boolean;
}

export function CounterForm({ draft, onChange, onSubmit, currency, autoFocusName = false }: CounterFormProps) {
  const [errors, setErrors] = useState<Partial<Record<'name' | 'startedAt' | 'dailySpend', string>>>({});
  const [touched, setTouched] = useState(false);

  const clearError = (key: 'name' | 'startedAt' | 'dailySpend') => {
    if (!touched) return;
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched(true);
    const { errors: nextErrors, result } = validateDraft(draft);
    setErrors(nextErrors);
    if (!result) return;
    onSubmit(result);
  };

  const handleDateChange = (value: string) => {
    const ms = value ? fromLocalInput(value) : NaN;
    onChange({ startedAtMs: ms });
    clearError('startedAt');
  };

  // A tiny, honest preview of what the optional daily-spend figure becomes over time.
  const spendPreview = (() => {
    const parsed = Number(draft.dailySpend.replace(',', '.'));
    if (!Number.isFinite(parsed) || parsed <= 0) return null;
    return {
      week: parsed * 7,
      month: parsed * 30,
      year: parsed * 365,
    };
  })();

  const palette = paletteFor(draft.color);
  const previewWhy = draft.why.trim();

  return (
    <form id={COUNTER_FORM_ID} className="counter-form" onSubmit={handleSubmit} noValidate>
      <div className="form-preview" style={colorVars(draft.color)} aria-hidden="true">
        <span className="form-preview-icon">
          <Glyph icon={draft.icon} size={25} strokeWidth={2} />
        </span>
        <div className="form-preview-text">
          <span className="form-preview-label">A quick look</span>
          <span className="form-preview-name">{draft.name.trim() || 'Your new counter'}</span>
        </div>
        <span className="form-preview-chip">
          <span className="live-dot" aria-hidden="true" />
          Live timer
        </span>
      </div>

      <label className="field">
        <span className="field-label">
          <PenLine size={14} aria-hidden="true" />
          Name
        </span>
        <input
          className={cx('text-input', errors.name && 'has-error')}
          type="text"
          name="name"
          value={draft.name}
          onChange={(e) => {
            onChange({ name: e.target.value.slice(0, 40) });
            clearError('name');
          }}
          placeholder="e.g. Alcohol, Late-night scrolling…"
          maxLength={40}
          autoComplete="off"
          autoCapitalize="words"
          enterKeyHint="done"
          autoFocus={autoFocusName}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? 'counter-name-error' : undefined}
        />
        {errors.name && (
          <span className="field-error" id="counter-name-error" role="alert">
            {errors.name}
          </span>
        )}
      </label>

      <label className="field">
        <span className="field-label">
          <CalendarDays size={14} aria-hidden="true" />
          Clear since
        </span>
        <input
          className={cx('text-input', errors.startedAt && 'has-error')}
          type="datetime-local"
          name="startedAt"
          value={Number.isFinite(draft.startedAtMs) ? toLocalInput(draft.startedAtMs) : ''}
          max={toLocalInput(Date.now())}
          onChange={(e) => handleDateChange(e.target.value)}
          aria-invalid={Boolean(errors.startedAt)}
          aria-describedby={errors.startedAt ? 'counter-start-error' : 'counter-start-hint'}
        />
        {errors.startedAt ? (
          <span className="field-error" id="counter-start-error" role="alert">
            {errors.startedAt}
          </span>
        ) : (
          <span className="field-hint" id="counter-start-hint">
            {Number.isFinite(draft.startedAtMs)
              ? `Your clock counts up from ${formatDate(draft.startedAtMs, 'long')}.`
              : 'Choose the moment this chapter began.'}
          </span>
        )}
      </label>

      <label className="field">
        <span className="field-label">
          <Wallet size={14} aria-hidden="true" />
          Daily spend <span className="field-optional">optional</span>
        </span>
        <span className={cx('money-input', errors.dailySpend && 'has-error')}>
          <span className="money-prefix" aria-hidden="true">
            {formatMoney(0, currency).replace(/0([.,]0+)?/, '').trim() || '$'}
          </span>
          <input
            type="number"
            name="dailySpend"
            inputMode="decimal"
            min="0"
            step="0.01"
            value={draft.dailySpend}
            onChange={(e) => {
              onChange({ dailySpend: e.target.value.slice(0, 9) });
              clearError('dailySpend');
            }}
            placeholder="0"
            aria-invalid={Boolean(errors.dailySpend)}
            aria-describedby={errors.dailySpend ? 'counter-spend-error' : 'counter-spend-hint'}
          />
        </span>
        {errors.dailySpend ? (
          <span className="field-error" id="counter-spend-error" role="alert">
            {errors.dailySpend}
          </span>
        ) : spendPreview ? (
          <span className="spend-preview" id="counter-spend-hint">
            <Coins size={13} aria-hidden="true" />
            That&rsquo;s about {formatMoney(spendPreview.month, currency)} a month, or {formatMoney(spendPreview.year, currency)} a
            year.
          </span>
        ) : (
          <span className="field-hint" id="counter-spend-hint">
            A rough guess is fine. We&rsquo;ll show what you&rsquo;re keeping.
          </span>
        )}
      </label>

      <label className="field">
        <span className="field-label">
          <Quote size={14} aria-hidden="true" />
          Your why <span className="field-optional">optional</span>
        </span>
        <textarea
          className="text-input text-area"
          name="why"
          rows={2}
          value={draft.why}
          onChange={(e) => onChange({ why: e.target.value.slice(0, 200) })}
          placeholder="What are you saying yes to?"
          maxLength={200}
        />
        <span className="field-hint field-hint-row">
          <span>A sentence to return to on the hard days.</span>
          <span>{draft.why.length}/200</span>
        </span>
      </label>

      {previewWhy && (
        <div className="why-preview" style={{ borderColor: palette.mist }}>
          <Quote size={14} aria-hidden="true" />
          <p>&ldquo;{previewWhy}&rdquo;</p>
        </div>
      )}

      <fieldset className="field picker-field">
        <legend className="field-label">Colour</legend>
        <div className="swatch-grid" role="radiogroup" aria-label="Colour">
          {COLOR_KEYS.map((key) => {
            const p = paletteFor(key);
            const selected = draft.color === key;
            return (
              <button
                key={key}
                type="button"
                role="radio"
                aria-checked={selected}
                aria-label={p.label}
                className={cx('swatch', selected && 'is-selected')}
                style={{ '--swatch': p.base, '--swatch-soft': p.soft } as CSSProperties}
                onClick={() => onChange({ color: key })}
              >
                <span className="swatch-dot" style={{ background: `linear-gradient(145deg, ${p.base}, ${p.dark})` }} />
                {selected && (
                  <svg viewBox="0 0 12 12" className="swatch-check" aria-hidden="true">
                    <path d="M2.5 6.2 5 8.6l4.5-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="field picker-field">
        <legend className="field-label">Icon</legend>
        <div className="icon-grid" role="radiogroup" aria-label="Icon">
          {ICON_KEYS.map((key) => {
            const selected = draft.icon === key;
            return (
              <button
                key={key}
                type="button"
                role="radio"
                aria-checked={selected}
                aria-label={key}
                className={cx('icon-choice', selected && 'is-selected')}
                onClick={() => onChange({ icon: key })}
              >
                <Glyph icon={key} size={19} strokeWidth={2} />
              </button>
            );
          })}
        </div>
      </fieldset>

      <p className="form-next-mile">
        First milestone: <strong>{MILESTONES[0].label}</strong>
      </p>
    </form>
  );
}
