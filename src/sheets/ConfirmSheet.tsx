import type { ReactNode } from 'react';
import { Sheet } from '../components/Sheet';

interface ConfirmSheetProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  eyebrow?: string;
  tone?: 'danger' | 'primary';
  icon?: ReactNode;
}

export function ConfirmSheet({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Never mind',
  eyebrow = 'ONE THING BEFORE YOU GO',
  tone = 'danger',
  icon,
}: ConfirmSheetProps) {
  return (
    <Sheet
      open={open}
      onClose={onClose}
      eyebrow={eyebrow}
      title={title}
      footer={
        <div className="sheet-actions">
          <button
            type="button"
            className={tone === 'danger' ? 'btn btn-danger btn-block' : 'btn btn-primary btn-block'}
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            {confirmLabel}
          </button>
          <button type="button" className="btn btn-ghost btn-block" onClick={onClose}>
            {cancelLabel}
          </button>
        </div>
      }
    >
      <div className="confirm-body">
        {icon && <span className={`confirm-icon is-${tone}`}>{icon}</span>}
        <div className="confirm-copy">{description}</div>
      </div>
    </Sheet>
  );
}
