import { cn } from '../../lib/cn';

const variants = {
  primary: 'bg-gradient-brand text-white shadow-lg shadow-purple-500/20 hover:shadow-purple-500/35 hover:opacity-95 border border-white/10',
  secondary: 'bg-white/[0.06] text-white border border-white/10 hover:bg-white/[0.1] hover:border-white/20',
  ghost: 'text-slate-300 hover:text-white hover:bg-white/[0.06]',
  outline: 'border border-purple-500/40 text-purple-300 hover:bg-purple-500/10 hover:border-purple-400/60',
  danger: 'bg-rose-500/90 text-white hover:bg-rose-500 border border-rose-400/30',
  success: 'bg-emerald-500/90 text-white hover:bg-emerald-500 border border-emerald-400/30',
};

const sizes = {
  sm: 'px-4 py-2 text-xs font-semibold rounded-xl gap-1.5',
  md: 'px-5 py-2.5 text-sm font-semibold rounded-xl gap-2',
  lg: 'px-7 py-3.5 text-sm font-bold rounded-2xl gap-2',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className,
  loading,
  disabled,
  icon: Icon,
  iconRight: IconRight,
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500/50 disabled:opacity-50 disabled:cursor-not-allowed',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {loading ? (
        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
      ) : Icon ? (
        <Icon className="w-4 h-4 shrink-0" />
      ) : null}
      {children}
      {IconRight && !loading && <IconRight className="w-4 h-4 shrink-0" />}
    </button>
  );
}
