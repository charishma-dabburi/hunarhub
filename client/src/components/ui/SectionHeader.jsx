import { motion } from 'framer-motion';
import { cn } from '../../lib/cn';

export default function SectionHeader({
  badge,
  title,
  subtitle,
  align = 'center',
  className,
  action,
}) {
  return (
    <div
      className={cn(
        'mb-12',
        align === 'center' && 'text-center max-w-3xl mx-auto',
        align === 'left' && 'max-w-2xl',
        className
      )}
    >
      {badge && (
        <motion.span
          initial={{ opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-purple-400 bg-purple-500/10 border border-purple-500/20 px-4 py-1.5 rounded-full mb-4"
        >
          {badge}
        </motion.span>
      )}
      <div className={cn('flex items-end justify-between gap-4', align === 'center' && 'flex-col items-center')}>
        <div>
          {title && (
            <motion.h2
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.05 }}
              className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight"
            >
              {title}
            </motion.h2>
          )}
          {subtitle && (
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className={cn('mt-4 text-base text-slate-400 leading-relaxed', align === 'center' && 'mx-auto')}
            >
              {subtitle}
            </motion.p>
          )}
        </div>
        {action}
      </div>
    </div>
  );
}
