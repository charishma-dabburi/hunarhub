import { useState } from 'react';
import { Star } from 'lucide-react';
import { cn } from '../../lib/cn';

const sizeMap = { sm: 'w-3.5 h-3.5', md: 'w-5 h-5', lg: 'w-7 h-7' };

/**
 * Star rating — display or interactive.
 *  - readOnly (default): shows `value` (supports halves visually by rounding).
 *  - interactive: pass `onChange(nextValue)` to let the user pick 1–5.
 */
export default function StarRating({ value = 0, onChange, size = 'md', readOnly = true, className }) {
  const [hover, setHover] = useState(0);
  const active = hover || value;

  return (
    <div className={cn('inline-flex items-center gap-0.5', className)} role={readOnly ? 'img' : 'radiogroup'} aria-label={`Rating: ${value} of 5`}>
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(active);
        const StarEl = (
          <Star
            className={cn(sizeMap[size], filled ? 'text-amber-400 fill-current' : 'text-slate-400/40', !readOnly && 'transition-transform hover:scale-110')}
          />
        );
        if (readOnly) return <span key={star}>{StarEl}</span>;
        return (
          <button
            key={star}
            type="button"
            aria-label={`${star} star${star > 1 ? 's' : ''}`}
            onMouseEnter={() => setHover(star)}
            onMouseLeave={() => setHover(0)}
            onClick={() => onChange?.(star)}
            className="p-0.5"
          >
            {StarEl}
          </button>
        );
      })}
    </div>
  );
}
