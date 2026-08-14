import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star, MapPin, ShoppingBag } from 'lucide-react';
import { formatCurrency } from '../../lib/format';
import Badge from '../ui/Badge';

export default function ProductCard({ product, index = 0 }) {
  const image = product.images?.[0] || 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=600&auto=format&fit=crop';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.05 }}
    >
      <Link to={`/product/${product._id}`} className="block group">
        <div className="glass-card glass-card-hover rounded-2xl overflow-hidden">
          <div className="relative aspect-[4/3] overflow-hidden bg-white/[0.03]">
            <img
              src={image}
              alt={product.name}
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#030712]/80 via-transparent to-transparent opacity-60" />
            {product.discount > 0 && (
              <Badge variant="danger" className="absolute top-3 left-3">-{product.discount}%</Badge>
            )}
            {product.category?.name && (
              <Badge variant="primary" className="absolute top-3 right-3">{product.category.name}</Badge>
            )}
          </div>
          <div className="p-5">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mb-2">
              <MapPin className="w-3 h-3" />
              <span>{product.location || product.entrepreneur?.location || 'India'}</span>
            </div>
            <h3 className="font-bold text-white text-sm leading-snug line-clamp-2 group-hover:text-purple-300 transition-colors">
              {product.name}
            </h3>
            <div className="flex items-center justify-between mt-4">
              <div>
                <span className="text-lg font-black text-white font-stat">{formatCurrency(product.price)}</span>
                {product.originalPrice > product.price && (
                  <span className="text-xs text-slate-500 line-through ml-2">{formatCurrency(product.originalPrice)}</span>
                )}
              </div>
              <div className="flex items-center gap-1 text-amber-400">
                <Star className="w-3.5 h-3.5 fill-current" />
                <span className="text-xs font-semibold">{product.averageRating || 4.8}</span>
              </div>
            </div>
            {product.entrepreneur?.businessName && (
              <p className="text-[11px] text-slate-500 mt-3 truncate">by {product.entrepreneur.businessName}</p>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export function ProductCardCompact({ product, onAddToCart }) {
  const image = product.images?.[0] || 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=400';

  return (
    <div className="glass-card rounded-xl p-3 flex items-center gap-4">
      <img src={image} alt={product.name} loading="lazy" className="w-16 h-16 rounded-xl object-cover" />
      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-semibold text-white truncate">{product.name}</h4>
        <p className="text-sm font-bold text-purple-300 font-stat">{formatCurrency(product.price)}</p>
      </div>
      {onAddToCart && (
        <button onClick={() => onAddToCart(product)} className="p-2 rounded-xl bg-purple-500/20 text-purple-300 hover:bg-purple-500/30 transition-colors">
          <ShoppingBag className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
