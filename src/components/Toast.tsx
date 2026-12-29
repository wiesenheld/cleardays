import { useEffect } from 'react';
import { Check } from 'lucide-react';

export interface ToastData {
  id: number;
  message: string;
}

interface ToastProps {
  toast: ToastData | null;
  onDone: () => void;
}

export function Toast({ toast, onDone }: ToastProps) {
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(onDone, 3400);
    return () => window.clearTimeout(timer);
  }, [toast, onDone]);

  if (!toast) return null;

  return (
    <div className="toast" role="status" aria-live="polite" key={toast.id}>
      <span className="toast-icon" aria-hidden="true">
        <Check size={13} strokeWidth={3} />
      </span>
      <span>{toast.message}</span>
    </div>
  );
}
