import { useEffect, useState } from 'react';
import { RotateCcw, Sprout } from 'lucide-react';
import type { Counter } from '../types';
import { displayCounterName } from '../data/substances';
import { formatFriendlyDuration } from '../lib/format';
import { elapsedMs } from '../lib/time';
import { t } from '../i18n';
import { Glyph } from '../components/Icons';
import { Sheet } from '../components/Sheet';

interface ResetSheetProps {
  open: boolean;
  onClose: () => void;
  counter: Counter;
  now: number;
  onReset: (note: string) => void;
}

export function ResetSheet({ open, onClose, counter, now, onReset }: ResetSheetProps) {
  const [note, setNote] = useState('');

  useEffect(() => {
    if (open) setNote('');
  }, [open]);

  const elapsed = elapsedMs(counter.startedAt, now);
  const name = displayCounterName(counter);

  return (
    <Sheet
      open={open}
      onClose={onClose}
      eyebrow={t('reset.eyebrow')}
      title={t('reset.title')}
      footer={
        <div className="sheet-actions">
          <button type="button" className="btn btn-reset btn-block" onClick={() => onReset(note)}>
            <RotateCcw size={17} strokeWidth={2.2} aria-hidden="true" />
            {t('reset.cta')}
          </button>
          <button type="button" className="btn btn-ghost btn-block" onClick={onClose}>
            {t('reset.keep')}
          </button>
        </div>
      }
    >
      <div className="reset-intro">
        <span className="reset-sprout" aria-hidden="true">
          <Sprout size={22} strokeWidth={2} />
        </span>
        <p>{t('reset.intro')}</p>
      </div>

      <div className="reset-summary">
        <span className="reset-summary-icon">
          <Glyph icon={counter.icon} size={22} strokeWidth={2} />
        </span>
        <div>
          <p className="reset-summary-label">{t('reset.summaryLabel', { name })}</p>
          <p className="reset-summary-time">{formatFriendlyDuration(elapsed)}</p>
          <p className="reset-summary-foot">{t('reset.summaryFoot')}</p>
        </div>
      </div>

      <label className="field">
        <span className="field-label">
          {t('reset.noteLabel')} <span className="field-optional">{t('common.optional')}</span>
        </span>
        <textarea
          className="text-input text-area"
          rows={3}
          value={note}
          onChange={(e) => setNote(e.target.value.slice(0, 280))}
          placeholder={t('reset.notePlaceholder')}
          maxLength={280}
        />
        <span className="field-hint field-hint-row">
          <span>{t('reset.noteHint')}</span>
          <span>{note.length}/280</span>
        </span>
      </label>

      <p className="reset-footnote">{t('reset.footnote')}</p>
    </Sheet>
  );
}
