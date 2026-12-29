import { useEffect, useState } from 'react';
import { Check, Trash2 } from 'lucide-react';
import type { Counter } from '../types';
import { COUNTER_FORM_ID, CounterForm, draftFromCounter, type CounterDraft, type CounterFormResult } from '../components/CounterForm';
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
      eyebrow="Edit counter"
      title={`Edit ${counter.name}`}
      footer={
        <button type="submit" form={COUNTER_FORM_ID} className="btn btn-primary btn-block">
          <Check size={18} strokeWidth={2.4} aria-hidden="true" />
          Save changes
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
          Remove this counter
        </button>
        <p className="danger-hint">Removing a counter deletes its timer and history from this device.</p>
      </div>
    </Sheet>
  );
}
