import { useEffect, useRef, useState } from 'react';
import { GlassWater, MapPin, MessageCircle, Pause, Play, Quote } from 'lucide-react';
import type { Counter } from '../types';
import { displayCounterName } from '../data/substances';
import { cx } from '../lib/utils';
import { t } from '../i18n';
import { Sheet } from '../components/Sheet';

interface UrgeSheetProps {
  open: boolean;
  onClose: () => void;
  counter?: Counter;
}

type Phase = 'in' | 'hold' | 'out';

const CYCLE_MS = 14_000;

const PHASE_KEYS: Record<Phase, { label: 'urge.breathIn' | 'urge.hold' | 'urge.breathOut'; hint: 'urge.breathInHint' | 'urge.holdHint' | 'urge.breathOutHint' }> = {
  in: { label: 'urge.breathIn', hint: 'urge.breathInHint' },
  hold: { label: 'urge.hold', hint: 'urge.holdHint' },
  out: { label: 'urge.breathOut', hint: 'urge.breathOutHint' },
};

const GROUND_TIPS = [
  {
    icon: MapPin,
    title: 'urge.tipSceneTitle',
    copy: 'urge.tipSceneCopy',
  },
  {
    icon: GlassWater,
    title: 'urge.tipWaterTitle',
    copy: 'urge.tipWaterCopy',
  },
  {
    icon: MessageCircle,
    title: 'urge.tipTellTitle',
    copy: 'urge.tipTellCopy',
  },
] as const;

export function UrgeSheet({ open, onClose, counter }: UrgeSheetProps) {
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState<Phase>('in');
  const [cycle, setCycle] = useState(0);
  const startRef = useRef(0);

  useEffect(() => {
    if (!open) {
      setRunning(false);
      setPhase('in');
    }
  }, [open]);

  useEffect(() => {
    if (!running) return;
    startRef.current = performance.now();
    setPhase('in');
    const id = window.setInterval(() => {
      const elapsed = (performance.now() - startRef.current) % CYCLE_MS;
      const next: Phase = elapsed < 4000 ? 'in' : elapsed < 8000 ? 'hold' : 'out';
      setPhase((prev) => (prev === next ? prev : next));
    }, 100);
    return () => window.clearInterval(id);
  }, [running, cycle]);

  const toggle = () => {
    if (running) {
      setRunning(false);
      setPhase('in');
    } else {
      setCycle((c) => c + 1);
      setRunning(true);
    }
  };

  const copy = running
    ? { label: t(PHASE_KEYS[phase].label), hint: t(PHASE_KEYS[phase].hint) }
    : { label: t('urge.pauseTitle'), hint: t('urge.pauseHint') };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      eyebrow={t('urge.eyebrow')}
      title={t('urge.title')}
      footer={
        <button type="button" className="btn btn-soft btn-block" onClick={onClose}>
          {t('urge.done')}
        </button>
      }
    >
      <p className="sheet-lead">{t('urge.lead')}</p>

      <section className="breath-card" aria-label={t('urge.guidedAria')}>
        <div className={cx('breath-stage', running && 'is-running')}>
          <span className="breath-ring ring-one" aria-hidden="true" />
          <span className="breath-ring ring-two" aria-hidden="true" />
          <div className="breath-orb" aria-hidden="true">
            <span className="breath-orb-shine" />
          </div>
        </div>
        <div className="breath-copy" aria-live="polite">
          <span className="breath-phase">{copy.label}</span>
          <span className="breath-hint">{copy.hint}</span>
        </div>
        <div className="breath-controls">
          <button type="button" className="btn btn-primary btn-small" onClick={toggle}>
            {running ? (
              <>
                <Pause size={15} strokeWidth={2.4} aria-hidden="true" />
                {t('urge.pause')}
              </>
            ) : (
              <>
                <Play size={15} strokeWidth={2.4} aria-hidden="true" />
                {t('urge.start')}
              </>
            )}
          </button>
          <span className="breath-pattern">{t('urge.pattern')}</span>
        </div>
      </section>

      <section className="ground-section" aria-label={t('urge.helpAria')}>
        <h3 className="mini-heading">{t('urge.helpTitle')}</h3>
        <ul className="ground-list">
          {GROUND_TIPS.map((tip) => {
            const Icon = tip.icon;
            return (
              <li key={tip.title} className="ground-item">
                <span className="ground-icon" aria-hidden="true">
                  <Icon size={18} strokeWidth={2} />
                </span>
                <div>
                  <p className="ground-title">{t(tip.title)}</p>
                  <p className="ground-copy">{t(tip.copy)}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <blockquote className="urge-why">
        <Quote size={17} strokeWidth={2.2} aria-hidden="true" />
        <p>
          {counter?.why ? (
            <>
              <span className="urge-why-label">
                {t('urge.whyLabel', { name: displayCounterName(counter) })}
              </span>
              &ldquo;{counter.why}&rdquo;
            </>
          ) : (
            <>
              <span className="urge-why-label">{t('urge.reminderLabel')}</span>
              {t('urge.reminder')}
            </>
          )}
        </p>
      </blockquote>
    </Sheet>
  );
}
