import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Briefcase, MapPin, Star, Calendar, Search, Filter, Sparkles, Clock, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import BookServiceModal from '../../components/BookServiceModal';

const ServicesPage = () => {
  const [entrepreneurs, setEntrepreneurs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedLocation, setSelectedLocation] = useState('All');
  const [minRating, setMinRating] = useState('All');
  const [selectedEnt, setSelectedEnt] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const categories = ['All', 'Cobbler', 'Potter', 'Tailor', 'Artisan', 'Carpenter', 'Painter', 'Jewellery Maker', 'Basket Weaver', 'Handloom Weaver', 'Small Vendor'];
  const locations = ['All', 'Agra, UP', 'Jaipur, Rajasthan', 'Khurja, UP', 'Kutch, Gujarat', 'Saharanpur, UP', 'Varanasi, UP', 'New Delhi', 'Mumbai, Maharashtra', 'Bangalore, KA', 'Hyderabad, TS'];

  useEffect(() => {
    const fetchEntrepreneurs = async () => {
      try {
        const { data } = await axios.get('/api/entrepreneurs');
        setEntrepreneurs(data || []);
      } catch (error) {
        console.error("Error fetching artisans for services", error);
      } finally {
        setLoading(false);
      }
    };
    fetchEntrepreneurs();
  }, []);

  const filtered = entrepreneurs.filter(e => {
    const nameMatch = (e.businessName || e.user?.fullName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                      (e.skills || []).some(s => s.toLowerCase().includes(searchTerm.toLowerCase())) ||
                      (e.description || '').toLowerCase().includes(searchTerm.toLowerCase());
    const catMatch = selectedCategory === 'All' || 
                     (e.profession || '').toLowerCase() === selectedCategory.toLowerCase() ||
                     (e.businessName || '').toLowerCase().includes(selectedCategory.toLowerCase()) ||
                     (e.description || '').toLowerCase().includes(selectedCategory.toLowerCase()) ||
                     (e.skills || []).some(s => s.toLowerCase().includes(selectedCategory.toLowerCase()));
    const locMatch = selectedLocation === 'All' || (e.location || e.cityState || '').toLowerCase().includes(selectedLocation.split(',')[0].toLowerCase());
    const ratingMatch = minRating === 'All' || (e.rating || 4.8) >= parseFloat(minRating);
    return nameMatch && catMatch && locMatch && ratingMatch;
  });

  const handleBookClick = (ent) => {
    setSelectedEnt(ent);
    setIsModalOpen(true);
  };

  return (
    <div className="bg-[#F8FAFC] dark:bg-[#050816] min-h-screen py-12 transition-colors relative">
      
      {/* Background Mesh Glow */}
      <div className="absolute top-10 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 left-10 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="text-center max-w-3xl mx-auto mb-12"
        >
          <span className="inline-flex items-center gap-1.5 bg-gradient-to-r from-purple-500/10 to-cyan-500/10 border border-purple-500/20 text-purple-600 dark:text-cyan-400 text-xs font-extrabold px-4 py-1.5 rounded-full uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" /> Bespoke Local Appointments
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 dark:text-white tracking-tight mt-3" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
            Book Artisan <span className="text-gradient">Services</span>
          </h1>
          <p className="mt-3 text-base sm:text-lg text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
            Schedule home consultations, repairs, custom tailoring measurements, or craft workshops directly with verified local specialists.
          </p>
        </motion.div>

        {/* Search & Filter Controls */}
        <div className="bg-white/80 dark:bg-[#111827]/80 backdrop-blur-xl p-6 rounded-3xl shadow-lg border border-gray-200/80 dark:border-white/[0.08] mb-10 space-y-5">
          {/* Top Prominent Search Bar */}
          <div className="relative group">
            <Search className="absolute left-5 top-4 w-5 h-5 text-gray-400 group-focus-within:text-purple-500 transition-colors" />
            <input 
              type="text" 
              placeholder="Search services by craft, skill, or artisan name (e.g., shoe repair, saree stitching, clay modelling)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-13 pr-5 py-3.5 rounded-2xl border border-gray-200 dark:border-white/[0.08] bg-gray-50 dark:bg-[#1E293B] text-gray-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-cyan-400/50 transition-all shadow-inner placeholder-gray-400"
            />
          </div>

          {/* Filter Dropdowns and Category Chips */}
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 pt-2 border-t border-gray-100 dark:border-white/[0.06]">
            {/* Category Chips */}
            <div className="flex items-center space-x-2 overflow-x-auto pb-2 lg:pb-0 w-full lg:w-auto scrollbar-none">
              <Filter className="w-4 h-4 text-purple-500 mr-1 flex-shrink-0 hidden sm:block" />
              {categories.map((cat) => (
                <motion.button 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all flex-shrink-0 ${
                    selectedCategory === cat 
                      ? 'bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] text-white shadow-lg shadow-purple-500/25 scale-105 border border-transparent' 
                      : 'bg-gray-100 dark:bg-[#1E293B] text-gray-700 dark:text-gray-300 hover:border-purple-500/40 hover:text-purple-600 dark:hover:text-cyan-400 border border-transparent shadow-sm'
                  }`}
                >
                  {cat}
                </motion.button>
              ))}
            </div>

            {/* Dropdown Filters */}
            <div className="flex items-center gap-3 w-full lg:w-auto justify-end flex-shrink-0">
              <select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                className="px-4 py-2.5 bg-gray-50 dark:bg-[#1E293B] border border-gray-200 dark:border-white/[0.08] rounded-2xl text-xs font-extrabold text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500/50 cursor-pointer shadow-sm"
              >
                <option value="All">📍 All Locations</option>
                {locations.slice(1).map(loc => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>

              <select
                value={minRating}
                onChange={(e) => setMinRating(e.target.value)}
                className="px-4 py-2.5 bg-gray-50 dark:bg-[#1E293B] border border-gray-200 dark:border-white/[0.08] rounded-2xl text-xs font-extrabold text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500/50 cursor-pointer shadow-sm"
              >
                <option value="All">⭐ All Ratings</option>
                <option value="4.8">4.8+ ★ Superstars</option>
                <option value="4.5">4.5+ ★ Highly Rated</option>
              </select>
            </div>
          </div>
        </div>

        {/* Artisans Grid */}
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white/80 dark:bg-[#111827]/80 backdrop-blur-xl rounded-3xl p-16 text-center border border-gray-200 dark:border-white/[0.08] shadow-sm">
            <Briefcase className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4 animate-bounce" />
            <h3 className="text-xl font-extrabold text-gray-800 dark:text-white">No service artisans found</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Try adjusting your category, rating, or search query.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <AnimatePresence>
              {filtered.map((ent, index) => (
                <motion.div 
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  whileHover={{ y: -8 }}
                  transition={{ duration: 0.3, delay: (index % 6) * 0.05 }}
                  key={ent._id} 
                  className="bg-white dark:bg-[#1E293B] backdrop-blur-xl rounded-3xl shadow-sm hover:shadow-2xl hover:shadow-purple-500/10 border border-gray-200/80 dark:border-white/[0.08] hover:border-purple-500/40 p-6 flex flex-col justify-between transition-all duration-300 group"
                >
                  <div>
                    <div className="flex items-start space-x-4">
                      <div className="relative flex-shrink-0">
                        <img 
                          src={ent.profilePhoto && ent.profilePhoto.startsWith('/images') ? ent.profilePhoto : `/images/entrepreneurs/ent-${((index % 217) + 1)}.jpg`} 
                          alt={ent.businessName} 
                          loading="lazy"
                          className="w-16 h-16 rounded-2xl object-cover border-2 border-purple-500/20 group-hover:scale-105 transition-transform duration-300"
                        />
                        <span className="absolute -bottom-1 -right-1 bg-emerald-500 text-white p-0.5 rounded-full shadow">
                          <CheckCircle className="w-3 h-3" />
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-extrabold text-lg text-gray-900 dark:text-white line-clamp-1 group-hover:text-purple-600 dark:group-hover:text-cyan-400 transition-colors">
                          {ent.businessName || ent.user?.fullName}
                        </h3>
                        <div className="flex items-center flex-wrap gap-1.5 mt-1" style={{ fontFamily: 'Manrope, monospace' }}>
                          <span className="inline-flex items-center text-xs font-black text-amber-500">
                            <Star className="w-3.5 h-3.5 text-amber-400 fill-current mr-1" />
                            {ent.rating || (4.5 + ((ent._id?.charCodeAt(ent._id.length - 1) || 0) % 6) * 0.1).toFixed(1)}
                          </span>
                          <span className="text-gray-300 dark:text-gray-600">·</span>
                          <span className="text-xs text-gray-500 dark:text-gray-400 font-semibold">({ent.reviewsCount || 18} Reviews)</span>
                          <span className="px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-600 dark:text-cyan-400 text-[10px] font-extrabold border border-purple-500/20">
                            {ent.experience || '10+ Yrs Exp'}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center mt-1.5 font-medium">
                          <MapPin className="w-3.5 h-3.5 mr-1 text-rose-500 flex-shrink-0" /> <span className="truncate">{ent.location || 'Local India'}</span>
                        </p>
                      </div>
                    </div>

                    <p className="text-xs text-gray-600 dark:text-gray-300 mt-4 line-clamp-2 leading-relaxed font-normal">
                      {ent.description}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {(ent.skills || ['Custom Repair', 'Consultation', 'Handmade Craft']).slice(0, 3).map((skill, idx) => (
                        <span key={idx} className="px-3 py-1 bg-gray-50 dark:bg-[#111827] text-gray-700 dark:text-gray-300 border border-gray-200/60 dark:border-white/[0.06] rounded-xl text-xs font-bold">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-gray-100 dark:border-white/[0.06] flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400">
                      <Clock className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                      <div>
                        <span className="text-[10px] uppercase font-extrabold text-gray-400 block tracking-wider">Availability</span>
                        <span className="text-xs font-extrabold text-gray-800 dark:text-gray-200 block truncate max-w-[120px] sm:max-w-[140px]">{ent.availability || 'Mon-Sat: 9 AM - 7 PM'}</span>
                      </div>
                    </div>
                    <motion.button 
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleBookClick(ent)}
                      className="px-5 py-2.5 bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] hover:opacity-95 text-white font-extrabold rounded-full text-xs shadow-lg shadow-purple-500/25 transition-all flex items-center gap-1.5"
                    >
                      <Calendar className="w-3.5 h-3.5" /> <span>Book Service</span>
                    </motion.button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      <BookServiceModal 
        entrepreneur={selectedEnt}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
};

export default ServicesPage;
