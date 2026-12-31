import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function Toast() {
  const { toast, dismissToast } = useApp();

  if (!toast) return null;

  const styles =
    toast.variant === 'error'
      ? 'bg-rose-600 text-white'
      : toast.variant === 'info'
      ? 'bg-slate-800 text-white'
      : 'bg-slate-900 text-white';

  const Icon =
    toast.variant === 'error'
      ? AlertCircle
      : toast.variant === 'info'
      ? Info
      : CheckCircle2;

  return (
    <div className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4 lg:justify-end lg:px-6">
      <div
        role="status"
        className={`pointer-events-auto flex w-full max-w-sm items-center gap-2.5 rounded-2xl px-4 py-3 text-sm font-medium shadow-xl animate-slide-up ${styles}`}
      >
        <Icon className="h-4 w-4 shrink-0 text-blue-300" />
        <span className="flex-1 leading-snug">{toast.text}</span>
        <button
          type="button"
          onClick={dismissToast}
          className="rounded-full p-1 text-white/70 hover:bg-white/10 hover:text-white transition-colors"
          aria-label="Tutup notifikasi"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
