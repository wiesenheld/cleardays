import { useEffect, useState } from 'react';
import { Check, Trash2 } from 'lucide-react';
import type { Counter } from '../types';
import { COUNTER_FORM_ID, CounterForm, draftFromCounter, type CounterDraft, type CounterFormResult } from '../components/CounterForm';
import { displayCounterName } from '../data/substances';
import { t } from '../i18n';
import { Sheet } from '../components/Sheet';

interface EditCounterSheetProps {
  open: boolean;
  onClose: () => void;
  counter: Counter;
  currency: string;
  onSave: (counter: Counter) => void;
  onRequestDelete: () => void;
}

export function EditCounterSheet({ open, onClose, counter, currency, onSave, onRequestDelete }: EditCounterSheetProps) {
  const [draft, setDraft] = useState<CounterDraft>(() => draftFromCounter(counter));

  useEffect(() => {
    if (open) setDraft(draftFromCounter(counter));
  }, [open, counter]);

  const handleSubmit = (result: CounterFormResult) => {
    onSave({
      ...counter,
      name: result.name,
      icon: result.icon,
      color: result.color,
      startedAt: new Date(result.startedAtMs).toISOString(),
      dailySpend: result.dailySpend,
      why: result.why,
    });
    onClose();
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      eyebrow={t('edit.eyebrow')}
      title={t('edit.title', { name: displayCounterName(counter) })}
      footer={
        <button type="submit" form={COUNTER_FORM_ID} className="btn btn-primary btn-block">
          <Check size={18} strokeWidth={2.4} aria-hidden="true" />
          {t('edit.save')}
        </button>
      }
    >
      <CounterForm
        draft={draft}
        onChange={(patch) => setDraft((prev) => ({ ...prev, ...patch }))}
        onSubmit={handleSubmit}
        currency={currency}
      />
      <div className="danger-zone">
        <button
          type="button"
          className="btn btn-quiet-danger btn-block"
          onClick={() => {
            onClose();
            onRequestDelete();
          }}
        >
          <Trash2 size={16} strokeWidth={2.1} aria-hidden="true" />
          {t('edit.remove')}
        </button>
        <p className="danger-hint">{t('edit.removeHint')}</p>
      </div>
    </Sheet>
  );
}
