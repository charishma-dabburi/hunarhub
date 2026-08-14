import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { cn } from '../../lib/cn';

const config = {
  error: { icon: AlertCircle, bg: 'bg-rose-500/10 border-rose-500/25 text-rose-300' },
  success: { icon: CheckCircle2, bg: 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300' },
  info: { icon: Info, bg: 'bg-purple-500/10 border-purple-500/25 text-purple-300' },
};

export default function Alert({ variant = 'info', message, onClose, className }) {
  const { icon: Icon, bg } = config[variant];

  return (
    <div className={cn('flex items-start gap-3 p-4 rounded-xl border text-sm', bg, className)} role="alert">
      <Icon className="w-4 h-4 shrink-0 mt-0.5" />
      <p className="flex-1">{message}</p>
      {onClose && (
        <button onClick={onClose} className="text-current opacity-60 hover:opacity-100" aria-label="Dismiss">
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
