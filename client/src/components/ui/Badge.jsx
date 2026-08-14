import { cn } from '../../lib/cn';

const variants = {
  default: 'bg-white/[0.06] text-slate-300 border-white/10',
  primary: 'bg-purple-500/15 text-purple-300 border-purple-500/25',
  success: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/25',
  warning: 'bg-amber-500/15 text-amber-300 border-amber-500/25',
  danger: 'bg-rose-500/15 text-rose-300 border-rose-500/25',
  info: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/25',
};

export default function Badge({ children, variant = 'default', className, dot }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border',
        variants[variant],
        className
      )}
    >
      {dot && <span className={cn('w-1.5 h-1.5 rounded-full', variant === 'success' ? 'bg-emerald-400' : variant === 'warning' ? 'bg-amber-400' : 'bg-purple-400')} />}
      {children}
    </span>
  );
}
