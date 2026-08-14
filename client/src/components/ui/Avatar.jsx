import { cn } from '../../lib/cn';

export default function Avatar({ name, size = 'md', className }) {
  const sizes = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-14 h-14 text-lg',
    xl: 'w-20 h-20 text-2xl',
  };

  const initial = name ? name.charAt(0).toUpperCase() : 'U';

  return (
    <div
      className={cn(
        'rounded-full bg-gradient-brand flex items-center justify-center font-bold text-white shadow-lg shadow-purple-500/20',
        sizes[size],
        className
      )}
    >
      {initial}
    </div>
  );
}
