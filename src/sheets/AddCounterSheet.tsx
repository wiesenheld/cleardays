import { useEffect, useState } from 'react';
import { ArrowLeft, Check, Plus, Sparkles } from 'lucide-react';
import type { Counter, SubstanceTemplate } from '../types';
import { CATEGORY_LABELS, SUBSTANCES } from '../data/substances';
import { colorVars } from '../data/colors';
import { cx, uid } from '../lib/utils';
import {
  COUNTER_FORM_ID,
  CounterForm,
  draftFromTemplate,
  type CounterDraft,
  type CounterFormResult,
} from '../components/CounterForm';
import { Glyph } from '../components/Icons';
import { Sheet } from '../components/Sheet';

interface AddCounterSheetProps {
  open: boolean;
  onClose: () => void;
  counters: Counter[];
  currency: string;
  onAdd: (counter: Counter) => void;
}

type Step = 'pick' | 'form';

const CATEGORY_ORDER: SubstanceTemplate['category'][] = ['substance', 'habit'];

export function AddCounterSheet({ open, onClose, counters, currency, onAdd }: AddCounterSheetProps) {
  const [step, setStep] = useState<Step>('pick');
  const [template, setTemplate] = useState<SubstanceTemplate | null>(null);
  const [isCustom, setIsCustom] = useState(false);
  const [draft, setDraft] = useState<CounterDraft>(() => draftFromTemplate());

  useEffect(() => {
    if (open) {
      setStep('pick');
      setTemplate(null);
      setIsCustom(false);
      setDraft(draftFromTemplate());
    }
  }, [open]);

  const trackedIds = new Set(counters.map((c) => c.substanceId).filter(Boolean));

  const chooseTemplate = (next: SubstanceTemplate) => {
    setTemplate(next);
    setIsCustom(false);
    setDraft(draftFromTemplate(next));
    setStep('form');
  };

  const chooseCustom = () => {
    setTemplate(null);
    setIsCustom(true);
    setDraft({ ...draftFromTemplate(), name: '', color: 'pine', icon: 'sparkles' });
    setStep('form');
  };

  const goBack = () => {
    setStep('pick');
    setTemplate(null);
    setIsCustom(false);
  };

  const handleSubmit = (result: CounterFormResult) => {
    const nowIso = new Date().toISOString();
    const counter: Counter = {
      id: uid('counter'),
      substanceId: template?.id,
      name: result.name,
      icon: result.icon,
      color: result.color,
      startedAt: new Date(result.startedAtMs).toISOString(),
      createdAt: nowIso,
      dailySpend: result.dailySpend,
      why: result.why,
      resets: [],
    };
    onAdd(counter);
    onClose();
  };

  const sheetTitle = step === 'pick' ? 'Add a counter' : isCustom ? 'Create your own' : `A clock for ${template?.name ?? 'you'}`;
  const sheetEyebrow = step === 'pick' ? 'NEW CLOCK' : 'MAKE IT YOURS';

  return (
    <Sheet
      open={open}
      onClose={onClose}
      eyebrow={sheetEyebrow}
      title={sheetTitle}
      footer={
        step === 'form' ? (
          <button type="submit" form={COUNTER_FORM_ID} className="btn btn-primary btn-block">
            <Sparkles size={17} strokeWidth={2.2} aria-hidden="true" />
            Start my clock
          </button>
        ) : undefined
      }
    >
      {step === 'pick' ? (
        <div className="pick-step">
          <p className="sheet-lead">
            What are you leaving behind? Pick one to start its timer — you can add as many as you like.
          </p>
          {CATEGORY_ORDER.map((category) => (
            <section key={category} className="pick-group" aria-label={CATEGORY_LABELS[category]}>
              <h3 className="pick-group-title">{CATEGORY_LABELS[category]}</h3>
              <div className="pick-grid">
                {SUBSTANCES.filter((s) => s.category === category).map((s) => {
                  const tracked = trackedIds.has(s.id);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      className={cx('pick-tile', tracked && 'is-tracked')}
                      style={colorVars(s.color)}
                      disabled={tracked}
                      onClick={() => chooseTemplate(s)}
                      aria-label={tracked ? `${s.name} — already tracking` : `Track ${s.name}`}
                    >
                      <span className="pick-icon">
                        <Glyph icon={s.icon} size={21} strokeWidth={2} />
                      </span>
                      <span className="pick-text">
                        <span className="pick-name">{s.name}</span>
                        <span className="pick-meta">{tracked ? 'Already tracking' : 'Start a clock'}</span>
                      </span>
                      <span className="pick-mark" aria-hidden="true">
                        {tracked ? <Check size={15} strokeWidth={2.6} /> : <Plus size={15} strokeWidth={2.4} />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}

          <button type="button" className="pick-custom" onClick={chooseCustom}>
            <span className="pick-custom-icon">
              <Sparkles size={21} strokeWidth={2} aria-hidden="true" />
            </span>
            <span className="pick-text">
              <span className="pick-name">Something else</span>
              <span className="pick-meta">A custom substance, habit or promise</span>
            </span>
            <span className="pick-mark" aria-hidden="true">
              <Plus size={15} strokeWidth={2.4} />
            </span>
          </button>
        </div>
      ) : (
        <div className="form-step">
          <button type="button" className="form-back" onClick={goBack}>
            <ArrowLeft size={16} strokeWidth={2.2} aria-hidden="true" />
            Choose something else
          </button>
          <CounterForm
            draft={draft}
            onChange={(patch) => setDraft((prev) => ({ ...prev, ...patch }))}
            onSubmit={handleSubmit}
            currency={currency}
            autoFocusName={isCustom}
          />
        </div>
      )}
    </Sheet>
  );
}
