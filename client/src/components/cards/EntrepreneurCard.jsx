import React, { memo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star, MapPin, Briefcase } from 'lucide-react';
import { formatCurrency } from '../../lib/format';
import Badge from '../ui/Badge';

const accentMap = {
  indigo: 'from-purple-500/20 to-indigo-500/20',
  emerald: 'from-emerald-500/20 to-teal-500/20',
  amber: 'from-amber-500/20 to-orange-500/20',
  rose: 'from-rose-500/20 to-pink-500/20',
  cyan: 'from-cyan-500/20 to-blue-500/20',
};

const EntrepreneurCard = memo(function EntrepreneurCard({ entrepreneur, index = 0 }) {
  const image = entrepreneur.profilePhoto || entrepreneur.image ||
    `https://images.unsplash.com/photo-1519345182560-f3698473388?w=400&auto=format&fit=crop`;
  const accent = accentMap[entrepreneur.accentColor] || accentMap.indigo;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: (index % 12) * 0.04 }}
    >
      <Link to={`/entrepreneur/${entrepreneur._id}`} className="block group">
        <div className="glass-card glass-card-hover rounded-2xl overflow-hidden h-full">
          <div className={`relative h-48 bg-gradient-to-br ${accent} overflow-hidden`}>
            <img
              src={image}
              alt={entrepreneur.businessName}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              onError={(e) => {
                e.target.src = 'https://images.unsplash.com/photo-1519345182560-f3698473388?w=400&auto=format&fit=crop';
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#030712] via-[#030712]/20 to-transparent" />
            <Badge variant="success" dot className="absolute top-3 left-3">Verified</Badge>
            <div className="absolute bottom-3 left-3 right-3">
              <h3 className="font-bold text-white text-lg leading-tight">{entrepreneur.businessName}</h3>
              <p className="text-xs text-slate-300 flex items-center gap-1 mt-1">
                <Briefcase className="w-3 h-3" /> {entrepreneur.profession || 'Artisan'}
              </p>
            </div>
          </div>
          <div className="p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs text-slate-400 flex items-center gap-1">
                <MapPin className="w-3 h-3" /> {entrepreneur.location || entrepreneur.cityState || 'India'}
              </span>
              <span className="flex items-center gap-1 text-amber-400 text-xs font-semibold">
                <Star className="w-3.5 h-3.5 fill-current" />
                {entrepreneur.rating || 4.8}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5 mb-4">
              {(entrepreneur.skills || ['Handmade', 'Custom']).slice(0, 3).map((skill) => (
                <span key={skill} className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-white/[0.05] text-slate-400 border border-white/10">
                  {skill}
                </span>
              ))}
            </div>
            <div className="flex items-center justify-between pt-3 border-t border-white/10">
              <span className="text-xs text-slate-500">From {formatCurrency(entrepreneur.startingPrice || 199)}</span>
              <span className="text-xs font-semibold text-purple-400 group-hover:text-cyan-400 transition-colors">View Profile →</span>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
});

export default EntrepreneurCard;
