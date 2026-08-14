import { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Filter, ShoppingBag, Star, MapPin, CheckCircle, Tag, ArrowRight, Sparkles } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const Marketplace = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams] = useSearchParams();
  const initialSearch = searchParams.get('search') || '';
  const [search, setSearch] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('featured'); // featured | price-low | price-high | rating

  const categories = ['All', 'Leather', 'Pottery', 'Tailoring', 'Handicrafts', 'Furniture', 'Painting', 'Jewellery', 'Bamboo', 'Handloom', 'Clay', 'Wood', 'Textiles'];

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data } = await axios.get('/api/products');
        setProducts(data);
      } catch (error) {
        console.error("Error fetching products", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const filteredProducts = products.filter(product => {
    const query = search.toLowerCase();
    const matchesSearch = product.name.toLowerCase().includes(query) ||
                          product.description.toLowerCase().includes(query) ||
                          (product.location && product.location.toLowerCase().includes(query)) ||
                          (product.entrepreneur?.businessName && product.entrepreneur.businessName.toLowerCase().includes(query));
    const matchesCategory = selectedCategory === 'All' || product.category?.name === selectedCategory;
    return matchesSearch && matchesCategory;
  }).sort((a, b) => {
    if (sortBy === 'price-low') return a.price - b.price;
    if (sortBy === 'price-high') return b.price - a.price;
    if (sortBy === 'rating') return (b.averageRating || 4.8) - (a.averageRating || 4.8);
    return 0;
  });

  return (
    <div className="bg-[#F8FAFC] dark:bg-[#050816] min-h-screen py-12 transition-colors relative">
      
      {/* Background Mesh Glow */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 right-10 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Header Section */}
        <motion.div 
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="text-center max-w-3xl mx-auto mb-12"
        >
          <span className="inline-flex items-center gap-1.5 bg-gradient-to-r from-purple-500/10 to-cyan-500/10 border border-purple-500/20 text-purple-600 dark:text-cyan-400 text-xs font-extrabold px-4 py-1.5 rounded-full uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" /> 60+ Authentic Regional Creations
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 dark:text-white tracking-tight mt-3" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
            Handmade Indian <span className="text-gradient">Marketplace</span>
          </h1>
          <p className="mt-3 text-base sm:text-lg text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
            Directly support master artisans from Agra, Jaipur, Varanasi, Kutch, and across India. 100% genuine handcrafted quality with nationwide shipping.
          </p>
        </motion.div>

        {/* Search Bar & Sort Dropdown */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8 bg-white/80 dark:bg-[#111827]/80 backdrop-blur-xl p-4 rounded-3xl shadow-lg border border-gray-200/80 dark:border-white/[0.08]">
          <div className="relative flex-1 w-full group">
            <Search className="absolute left-4 top-3.5 h-5 w-5 text-gray-400 group-focus-within:text-purple-500 transition-colors" />
            <input
              type="text"
              className="block w-full pl-12 pr-4 py-3 bg-gray-50 dark:bg-[#1E293B] border border-gray-200 dark:border-white/[0.08] rounded-2xl text-sm font-medium text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-cyan-400/50 transition-all shadow-inner"
              placeholder="Search 60+ items by product title, craft category, city (e.g. Kolhapuri, Pichwai, Terracotta)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <span className="text-xs font-extrabold text-gray-500 dark:text-gray-400 whitespace-nowrap uppercase tracking-wider">Sort By:</span>
            <select 
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-5 py-3 bg-gray-50 dark:bg-[#1E293B] border border-gray-200 dark:border-white/[0.08] rounded-2xl text-xs font-extrabold text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all cursor-pointer shadow-sm"
            >
              <option value="featured">✨ Featured Items</option>
              <option value="rating">⭐ Highest Rated</option>
              <option value="price-low">📉 Price: Low to High</option>
              <option value="price-high">📈 Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-6 mb-8 scrollbar-none">
          {categories.map((cat) => (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-5 py-2.5 rounded-2xl text-xs font-extrabold transition-all flex-shrink-0 flex items-center gap-1.5 ${
                selectedCategory === cat
                  ? 'bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] text-white shadow-lg shadow-purple-500/25 scale-105 border border-transparent'
                  : 'bg-white dark:bg-[#111827] border border-gray-200 dark:border-white/[0.08] text-gray-700 dark:text-gray-300 hover:border-purple-500/40 hover:text-purple-600 dark:hover:text-cyan-400 shadow-sm'
              }`}
            >
              <Tag className="w-3.5 h-3.5" /> {cat}
            </motion.button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-20 bg-white/80 dark:bg-[#111827]/80 backdrop-blur-xl rounded-3xl border border-gray-200 dark:border-white/[0.08] shadow-sm">
            <ShoppingBag className="mx-auto h-16 w-16 text-gray-300 dark:text-gray-600 mb-3 animate-bounce" />
            <h3 className="text-xl font-extrabold text-gray-900 dark:text-white">No products matched your criteria</h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Try selecting a different category or clearing your search term.</p>
            <button 
              onClick={() => { setSearch(''); setSelectedCategory('All'); }}
              className="mt-6 px-8 py-3 bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] text-white font-extrabold text-xs rounded-full shadow-lg shadow-purple-500/25 hover:shadow-cyan-500/30 transition-all"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            <AnimatePresence>
              {filteredProducts.map((product, idx) => (
                <motion.div 
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  whileHover={{ y: -8 }}
                  transition={{ duration: 0.3, delay: (idx % 8) * 0.04 }}
                  key={product._id} 
                  className="bg-white dark:bg-[#1E293B] backdrop-blur-xl rounded-3xl shadow-sm hover:shadow-2xl hover:shadow-purple-500/10 border border-gray-200/80 dark:border-white/[0.08] hover:border-purple-500/40 overflow-hidden transition-all duration-300 flex flex-col justify-between group"
                >
                  <div>
                    {/* Image & Badges */}
                    <div className="relative h-56 bg-gray-100 dark:bg-[#111827] overflow-hidden">
                      <img 
                        src={product.images?.[0] || 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=500'} 
                        alt={product.name} 
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-50" />
                      
                      {product.discount > 0 && (
                        <span className="absolute top-3 left-3 bg-gradient-to-r from-rose-600 to-pink-600 text-white text-[10px] font-black px-3 py-1 rounded-full shadow-lg">
                          -{product.discount}% OFF
                        </span>
                      )}

                      <div className="absolute top-3 right-3 bg-white/90 dark:bg-[#050816]/90 backdrop-blur-md px-3 py-1 rounded-full text-xs font-black text-gray-900 dark:text-white shadow-lg border border-white/10 flex items-center gap-1" style={{ fontFamily: 'Manrope, monospace' }}>
                        <Star className="w-3.5 h-3.5 text-amber-400 fill-current" /> {product.averageRating || 4.8}
                      </div>

                      <div className="absolute bottom-3 inset-x-3 flex items-center justify-between text-white text-[11px]">
                        <span className="flex items-center gap-1 font-extrabold truncate drop-shadow-md">
                          <MapPin className="w-3.5 h-3.5 text-rose-500 flex-shrink-0" /> {product.location || 'India'}
                        </span>
                        <span className="bg-[#10B981] text-white px-2.5 py-0.5 rounded-full text-[10px] font-black flex-shrink-0 shadow-md">
                          Stock: {product.stock || 12}
                        </span>
                      </div>
                    </div>

                    {/* Product Details */}
                    <div className="p-5">
                      <div className="flex items-center justify-between text-[10px] font-extrabold uppercase tracking-widest text-purple-600 dark:text-cyan-400 mb-1">
                        <span>{product.category?.name || 'Handicraft'}</span>
                      </div>

                      <Link to={`/product/${product._id}`} className="block">
                        <h3 className="text-base font-extrabold text-gray-900 dark:text-white group-hover:text-purple-600 dark:group-hover:text-cyan-400 transition-colors line-clamp-1">
                          {product.name}
                        </h3>
                      </Link>

                      <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400 line-clamp-2 leading-relaxed font-normal">
                        {product.description}
                      </p>

                      {/* Artisan Seller Card */}
                      <div className="mt-4 pt-3 border-t border-gray-100 dark:border-white/[0.06] flex items-center justify-between">
                        <div className="flex items-center gap-2 truncate">
                          {product.entrepreneur?.profilePhoto ? (
                            <img src={product.entrepreneur.profilePhoto} alt="Artisan" loading="lazy" className="w-6 h-6 rounded-full object-cover border border-purple-500/30 flex-shrink-0" />
                          ) : (
                            <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                          )}
                          <span className="text-xs font-bold text-gray-700 dark:text-gray-300 truncate">
                            {product.entrepreneur?.businessName || 'Master Artisan'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Price & Action */}
                  <div className="px-5 pb-5 pt-2 flex items-center justify-between gap-2 border-t border-gray-50 dark:border-white/[0.02]">
                    <div>
                      <span className="text-xl font-black text-gray-900 dark:text-white" style={{ fontFamily: 'Manrope, monospace' }}>₹{product.price}</span>
                      {product.originalPrice > product.price && (
                        <span className="text-xs text-gray-400 line-through ml-1.5 font-medium">₹{product.originalPrice}</span>
                      )}
                    </div>

                    <Link 
                      to={`/product/${product._id}`}
                      className="px-4 py-2 bg-gray-100 dark:bg-[#111827] group-hover:bg-gradient-to-r group-hover:from-[#7C3AED] group-hover:to-[#06B6D4] text-gray-800 dark:text-white group-hover:text-white text-xs font-extrabold rounded-full shadow-sm group-hover:shadow-md transition-all flex items-center gap-1.5"
                    >
                      <span>Details</span> <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}

      </div>
    </div>
  );
};

export default Marketplace;
