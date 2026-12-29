import { useEffect, useRef, useState } from 'react';
import { GlassWater, MapPin, MessageCircle, Pause, Play, Quote } from 'lucide-react';
import type { Counter } from '../types';
import { colorVars } from '../data/colors';
import { cx } from '../lib/utils';
import { Sheet } from '../components/Sheet';

interface UrgeSheetProps {
  open: boolean;
  onClose: () => void;
  counter?: Counter;
}

type Phase = 'in' | 'hold' | 'out';

const CYCLE_MS = 14_000;
const PHASE_COPY: Record<Phase, { label: string; hint: string }> = {
  in: { label: 'Breathe in', hint: 'Slowly, through your nose' },
  hold: { label: 'Hold gently', hint: 'Let your shoulders drop' },
  out: { label: 'Breathe out', hint: 'Longer than the inhale' },
};

const GROUND_TIPS = [
  {
    icon: MapPin,
    title: 'Change your scene',
    copy: 'Step outside or into another room for five minutes.',
  },
  {
    icon: GlassWater,
    title: 'Reach for water',
    copy: 'Pour a glass slowly. Drink it with your full attention.',
  },
  {
    icon: MessageCircle,
    title: 'Tell someone',
    copy: 'Send one honest message to a person you trust.',
  },
];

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
      const t = (performance.now() - startRef.current) % CYCLE_MS;
      const next: Phase = t < 4000 ? 'in' : t < 8000 ? 'hold' : 'out';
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

  const copy = running ? PHASE_COPY[phase] : { label: 'Take a pause', hint: 'Let your breath lead the way' };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      eyebrow="URGE TOOLKIT"
      title="Ride the wave."
      footer={
        <button type="button" className="btn btn-soft btn-block" onClick={onClose}>
          I&rsquo;m okay for now
        </button>
      }
    >
      <p className="sheet-lead">
        Urges rise, peak, and pass. You don&rsquo;t have to fight this one — you only have to wait it out.
      </p>

      <section className="breath-card" aria-label="Guided breathing">
        <div className={cx('breath-stage', running && 'is-running')}>
          <span className="breath-ring ring-one" aria-hidden="true" />
          <span className="breath-ring ring-two" aria-hidden="true" />
          <div className="breath-orb" aria-hidden="true">
            <span className="breath-orb-shine" />
          </div>
          <div className="breath-copy" aria-live="polite">
            <span className="breath-phase">{copy.label}</span>
            <span className="breath-hint">{copy.hint}</span>
          </div>
        </div>
        <div className="breath-controls">
          <button type="button" className="btn btn-primary btn-small" onClick={toggle}>
            {running ? (
              <>
                <Pause size={15} strokeWidth={2.4} aria-hidden="true" />
                Pause
              </>
            ) : (
              <>
                <Play size={15} strokeWidth={2.4} aria-hidden="true" />
                Start breathing
              </>
            )}
          </button>
          <span className="breath-pattern">4 in · 4 hold · 6 out</span>
        </div>
      </section>

      <section className="ground-section" aria-label="Things that help right now">
        <h3 className="mini-heading">While you breathe</h3>
        <ul className="ground-list">
          {GROUND_TIPS.map((tip) => {
            const Icon = tip.icon;
            return (
              <li key={tip.title} className="ground-item">
                <span className="ground-icon" aria-hidden="true">
                  <Icon size={18} strokeWidth={2} />
                </span>
                <div>
                  <p className="ground-title">{tip.title}</p>
                  <p className="ground-copy">{tip.copy}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <blockquote className="urge-why" style={counter ? colorVars(counter.color) : undefined}>
        <Quote size={17} strokeWidth={2.2} aria-hidden="true" />
        <p>
          {counter?.why ? (
            <>
              <span className="urge-why-label">Your why · {counter.name}</span>
              &ldquo;{counter.why}&rdquo;
            </>
          ) : (
            <>
              <span className="urge-why-label">A gentle reminder</span>
              This feeling is loud, but it is not permanent. You are allowed to simply let it pass.
            </>
          )}
        </p>
      </blockquote>
    </Sheet>
  );
}
