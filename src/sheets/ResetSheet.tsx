import { useEffect, useState } from 'react';
import { RotateCcw, Sprout } from 'lucide-react';
import type { Counter } from '../types';
import { colorVars } from '../data/colors';
import { formatFriendlyDuration } from '../lib/format';
import { elapsedMs } from '../lib/time';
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

  return (
    <Sheet
      open={open}
      onClose={onClose}
      eyebrow="A NEW CHAPTER"
      title="Begin again."
      footer={
        <div className="sheet-actions">
          <button type="button" className="btn btn-reset btn-block" onClick={() => onReset(note)}>
            <RotateCcw size={17} strokeWidth={2.2} aria-hidden="true" />
            Restart my clock
          </button>
          <button type="button" className="btn btn-ghost btn-block" onClick={onClose}>
            Keep my clock running
          </button>
        </div>
      }
    >
      <div className="reset-intro">
        <span className="reset-sprout" aria-hidden="true">
          <Sprout size={22} strokeWidth={2} />
        </span>
        <p>
          A slip doesn&rsquo;t erase the days you&rsquo;ve already strung together. It&rsquo;s information, not a verdict.
        </p>
      </div>

      <div className="reset-summary" style={colorVars(counter.color)}>
        <span className="reset-summary-icon">
          <Glyph icon={counter.icon} size={22} strokeWidth={2} />
        </span>
        <div>
          <p className="reset-summary-label">{counter.name} · this chapter</p>
          <p className="reset-summary-time">{formatFriendlyDuration(elapsed)}</p>
          <p className="reset-summary-foot">This streak will be saved to your Journey as a past chapter.</p>
        </div>
      </div>

      <label className="field">
        <span className="field-label">
          What do you want to remember? <span className="field-optional">optional</span>
        </span>
        <textarea
          className="text-input text-area"
          rows={3}
          value={note}
          onChange={(e) => setNote(e.target.value.slice(0, 280))}
          placeholder="What happened? What will help next time?"
          maxLength={280}
        />
        <span className="field-hint field-hint-row">
          <span>A private note, just for you.</span>
          <span>{note.length}/280</span>
        </span>
      </label>

      <p className="reset-footnote">Your new clock starts the moment you tap the button. Your best streak stays on your Journey.</p>
    </Sheet>
  );
}
