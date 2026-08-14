import { motion } from 'framer-motion';
import { cn } from '../../lib/cn';

const colors = {
  purple: { bg: 'bg-purple-500/10', icon: 'text-purple-400', glow: 'bg-purple-500/10' },
  cyan: { bg: 'bg-cyan-500/10', icon: 'text-cyan-400', glow: 'bg-cyan-500/10' },
  emerald: { bg: 'bg-emerald-500/10', icon: 'text-emerald-400', glow: 'bg-emerald-500/10' },
  amber: { bg: 'bg-amber-500/10', icon: 'text-amber-400', glow: 'bg-amber-500/10' },
  rose: { bg: 'bg-rose-500/10', icon: 'text-rose-400', glow: 'bg-rose-500/10' },
};

export default function StatCard({ label, value, icon: Icon, trend, color = 'purple', className }) {
  const c = colors[color];

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
      className={cn('glass-card rounded-2xl p-6 relative overflow-hidden group', className)}
    >
      <div className={cn('absolute top-0 right-0 w-32 h-32 rounded-full blur-2xl opacity-60 group-hover:opacity-100 transition-opacity', c.glow)} />
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-4">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{label}</span>
          {Icon && (
            <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', c.bg)}>
              <Icon className={cn('w-5 h-5', c.icon)} />
            </div>
          )}
        </div>
        <div className="text-3xl font-black text-white font-stat tracking-tight">{value}</div>
        {trend && <p className="text-xs text-slate-500 mt-2">{trend}</p>}
      </div>
    </motion.div>
  );
}
