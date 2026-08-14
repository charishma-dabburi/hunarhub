import { Link } from 'react-router-dom';
import { cn } from '../lib/cn';

export default function Logo({ className, textClassName, showText = true }) {
  return (
    <div className={cn('flex items-center gap-2.5 group', className)}>
      <div className="relative w-9 h-9 shrink-0">
        <div className="absolute inset-0 bg-gradient-brand rounded-xl opacity-80 group-hover:opacity-100 transition-opacity blur-sm" />
        <div className="relative w-full h-full bg-gradient-brand rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/25">
          <svg viewBox="0 0 24 24" className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M12 2L2 7l10 5 10-5-10-5z" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M2 17l10 5 10-5M2 12l10 5 10-5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
      {showText && (
        <span className={cn('text-lg font-bold text-white tracking-tight font-display', textClassName)}>
          Hunar<span className="text-gradient">Hub</span>
        </span>
      )}
    </div>
  );
}
