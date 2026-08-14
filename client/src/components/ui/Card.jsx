import { cn } from '../../lib/cn';

export default function Card({ children, className, hover = false, padding = 'md', ...props }) {
  const paddingMap = {
    none: '',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
    xl: 'p-10',
  };

  return (
    <div
      className={cn(
        'glass-card rounded-2xl',
        hover && 'glass-card-hover cursor-pointer',
        paddingMap[padding],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ title, subtitle, action, badge }) {
  return (
    <div className="flex items-start justify-between gap-4 mb-6">
      <div>
        {badge && (
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-purple-400 bg-purple-500/10 border border-purple-500/20 px-3 py-1 rounded-full mb-3">
            {badge}
          </span>
        )}
        {title && <h2 className="text-xl font-bold text-white tracking-tight">{title}</h2>}
        {subtitle && <p className="text-sm text-slate-400 mt-1">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
