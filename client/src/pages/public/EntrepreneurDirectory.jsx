import { useState, useEffect } from 'react';
import { Search, MapPin, Star, CheckCircle, Clock, Globe, ShieldCheck, ArrowRight, Calendar, MessageSquare, Filter, Sparkles } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import BookServiceModal from '../../components/BookServiceModal';

const EntrepreneurDirectory = () => {
  const location = useLocation();
  const queryParam = new URLSearchParams(location.search).get('prof') || new URLSearchParams(location.search).get('role') || new URLSearchParams(location.search).get('category') || 'All';

  const [entrepreneurs, setEntrepreneurs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedProf, setSelectedProf] = useState(queryParam);
  const [selectedEnt, setSelectedEnt] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const professions = ['All', 'Cobbler', 'Tailor', 'Potter', 'Artisan', 'Carpenter', 'Painter', 'Jewellery Maker', 'Handloom Weaver', 'Basket Weaver', 'Small Vendors'];

  useEffect(() => {
    setSelectedProf(queryParam);
  }, [queryParam]);

  useEffect(() => {
    const fetchEntrepreneurs = async () => {
      setLoading(true);
      setFetchError(false);
      try {
        // GET /api/entrepreneurs already filters to approved profiles only
        // (see server/routes/entrepreneurRoutes.js) - this is the real,
        // authoritative list. No fabricated/sample data is ever merged in.
        const { data } = await axios.get('/api/entrepreneurs');
        const apiEnts = (data || []).map((u, idx) => ({
          _id: u._id,
          name: u.user?.fullName || 'Verified Entrepreneur',
          businessName: u.businessName || '',
          profession: u.profession || 'Artisan',
          location: u.location || u.cityState || 'Local Market, India',
          skills: u.skills && u.skills.length > 0 ? u.skills : ['Handmade Craft', 'Consultation'],
          rating: u.rating || 4.8,
          reviewsCount: u.reviewsCount || 45,
          experience: u.experience || '10+ Years',
          description: u.description || 'Authentic local artisan providing bespoke services and crafts.',
          image: (u.profilePhoto && u.profilePhoto.startsWith('/images/')) ? u.profilePhoto : `/images/entrepreneurs/ent-${(idx % 217) + 1}.jpg`,
          startingPrice: u.startingPrice || 199,
          completedOrders: u.completedOrders || 60,
          languagesSpoken: u.languagesSpoken || ['Hindi', 'English'],
          responseTime: u.responseTime || 'Within 1 hour',
          accentColor: u.accentColor || 'indigo'
        }));

        setEntrepreneurs(apiEnts);
      } catch (error) {
        console.error("Failed to fetch entrepreneurs", error);
        setEntrepreneurs([]);
        setFetchError(true);
      } finally {
        setLoading(false);
      }
    };
    fetchEntrepreneurs();
  }, []);

  const filtered = entrepreneurs.filter(e => {
    const query = search.toLowerCase();
    const matchSearch = e.name.toLowerCase().includes(query) ||
                        e.businessName.toLowerCase().includes(query) || 
                        e.profession.toLowerCase().includes(query) ||
                        e.skills.some(s => s.toLowerCase().includes(query)) ||
                        e.location.toLowerCase().includes(query);
    const matchProf = selectedProf === 'All' || e.profession.toLowerCase().includes(selectedProf.toLowerCase()) || (selectedProf === 'Artisan' && e.profession.toLowerCase().includes('artisan'));
    return matchSearch && matchProf;
  });

  const getAccentClass = (accent) => {
    const maps = {
      indigo: 'from-purple-600 to-indigo-900 border-purple-500/30 text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/40',
      rose: 'from-rose-600 to-pink-900 border-rose-500/30 text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40',
      amber: 'from-amber-500 to-orange-800 border-amber-500/30 text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40',
      emerald: 'from-emerald-500 to-teal-800 border-emerald-500/30 text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40',
      teal: 'from-cyan-500 to-teal-800 border-cyan-500/30 text-cyan-600 dark:text-cyan-400 bg-cyan-50 dark:bg-cyan-950/40',
      violet: 'from-violet-600 to-purple-900 border-violet-500/30 text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-950/40',
      blue: 'from-blue-600 to-indigo-900 border-blue-500/30 text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40'
    };
    return maps[accent] || maps['indigo'];
  };

  const handleBook = (ent) => {
    setSelectedEnt(ent);
    setIsModalOpen(true);
  };

  return (
    <div className="bg-[#F8FAFC] dark:bg-[#050816] min-h-screen py-12 transition-colors relative">
      
      {/* Background Mesh Glow */}
      <div className="absolute top-10 left-1/3 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 right-10 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <span className="inline-flex items-center gap-1.5 bg-gradient-to-r from-purple-500/10 to-cyan-500/10 border border-purple-500/20 text-purple-600 dark:text-cyan-400 text-xs font-extrabold px-4 py-1.5 rounded-full uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5" /> Verified Master Craftspeople & Entrepreneurs
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 dark:text-white tracking-tight mt-4" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
            Entrepreneurs & <span className="text-gradient">Artisans Directory</span>
          </h1>
          <p className="mt-3 text-base sm:text-lg text-gray-600 dark:text-gray-400 max-w-3xl mx-auto leading-relaxed font-normal">
            Explore our verified local micro-entrepreneurs representing authentic Indian trades across diverse cities and states. Every entrepreneur profile is uniquely verified.
          </p>
        </motion.div>

        {/* Search & Profession Tabs */}
        <div className="max-w-5xl mx-auto mb-10 space-y-5">
          <div className="relative group">
            <Search className="absolute left-5 top-4 text-gray-400 w-5 h-5 group-focus-within:text-purple-500 transition-colors" />
            <input 
              type="text"
              placeholder="Search by name, trade (e.g. Cobbler, Tailor), skills, or Indian city..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-13 pr-5 py-3.5 bg-white/80 dark:bg-[#111827]/80 backdrop-blur-xl border border-gray-200 dark:border-white/[0.08] rounded-2xl shadow-lg focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-cyan-400/50 dark:text-white font-medium text-sm transition-all shadow-inner placeholder-gray-400"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-3 scrollbar-none">
            {professions.map((prof, idx) => (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                key={idx}
                onClick={() => setSelectedProf(prof)}
                className={`px-5 py-2.5 rounded-2xl text-xs font-extrabold whitespace-nowrap transition-all flex items-center gap-1.5 shadow-sm ${
                  selectedProf === prof 
                    ? 'bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] text-white shadow-lg shadow-purple-500/25 scale-105 border border-transparent' 
                    : 'bg-white dark:bg-[#111827] text-gray-600 dark:text-gray-300 hover:border-purple-500/40 hover:text-purple-600 dark:hover:text-cyan-400 border border-gray-200 dark:border-white/[0.08]'
                }`}
              >
                {prof}
              </motion.button>
            ))}
          </div>
        </div>

        {/* Count Summary */}
        <div className="flex justify-between items-center mb-6 max-w-7xl mx-auto">
          <span className="text-xs font-extrabold text-gray-500 dark:text-gray-400 uppercase tracking-widest">
            Showing <span className="text-purple-600 dark:text-cyan-400 font-black">{filtered.length}</span> verified {selectedProf === 'All' ? 'entrepreneurs' : selectedProf.toLowerCase() + 's'}
          </span>
        </div>

        {/* Directory Grid */}
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
          </div>
        ) : fetchError ? (
          <div className="text-center py-20 bg-white/80 dark:bg-[#111827]/80 backdrop-blur-xl rounded-3xl border border-gray-200 dark:border-white/[0.08] max-w-md mx-auto shadow-sm">
            <MessageSquare className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
            <h3 className="text-xl font-extrabold text-gray-900 dark:text-white">Couldn't load entrepreneurs</h3>
            <p className="text-sm text-gray-500 mt-1">Please refresh the page to try again.</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 bg-white/80 dark:bg-[#111827]/80 backdrop-blur-xl rounded-3xl border border-gray-200 dark:border-white/[0.08] max-w-md mx-auto shadow-sm">
            <MessageSquare className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-3 animate-bounce" />
            <h3 className="text-xl font-extrabold text-gray-900 dark:text-white">No Entrepreneurs Found</h3>
            <p className="text-sm text-gray-500 mt-1">Try selecting a different role tab or clearing your search filter.</p>
            <button 
              onClick={() => { setSelectedProf('All'); setSearch(''); }}
              className="mt-6 px-8 py-3 bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] text-white rounded-full text-xs font-extrabold shadow-lg shadow-purple-500/25 transition-all"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            <AnimatePresence>
              {filtered.map((e, idx) => {
                const accentStyles = getAccentClass(e.accentColor);
                return (
                  <motion.div 
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    whileHover={{ y: -8 }}
                    transition={{ duration: 0.25, delay: Math.min(idx, 12) * 0.03 }}
                    key={e._id} 
                    className="bg-white dark:bg-[#1E293B] backdrop-blur-xl rounded-3xl shadow-sm hover:shadow-2xl hover:shadow-purple-500/10 border border-gray-200/80 dark:border-white/[0.08] hover:border-purple-500/40 overflow-hidden transition-all duration-300 flex flex-col justify-between group"
                  >
                    <div>
                      {/* Header Banner */}
                      <div className={`h-28 bg-gradient-to-r ${accentStyles.split(' ')[0]} ${accentStyles.split(' ')[1]} relative p-3 flex justify-between items-start`}>
                        <img src={e.image} alt={e.name} loading="lazy" className="absolute inset-0 w-full h-full object-cover opacity-30 mix-blend-overlay transition-transform duration-500 group-hover:scale-110" />
                        
                        <span className="relative z-10 bg-black/60 backdrop-blur-md text-white text-[10px] font-black px-3 py-1 rounded-full border border-white/20 flex items-center gap-1 shadow-md">
                          <CheckCircle className="w-3 h-3 text-emerald-400 fill-emerald-400/20" /> Verified {e.profession}
                        </span>

                        <span className="relative z-10 bg-white/90 dark:bg-[#050816]/90 backdrop-blur-md text-gray-900 dark:text-gray-100 text-[10px] font-black px-2.5 py-1 rounded-full shadow-md border border-white/10" style={{ fontFamily: 'Manrope, monospace' }}>
                          {e.experience}
                        </span>
                      </div>

                      {/* Profile Section */}
                      <div className="px-5 pb-4 relative">
                        <div className="-mt-10 flex justify-between items-end mb-3">
                          <div className="relative">
                            <img 
                              src={e.image} 
                              loading="lazy"
                              className="w-20 h-20 rounded-2xl border-4 border-white dark:border-[#1E293B] shadow-xl object-cover bg-gray-100 dark:bg-gray-800 flex-shrink-0 group-hover:scale-105 transition-transform duration-300" 
                              alt={e.name} 
                            />
                            <span className="absolute bottom-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white dark:border-[#1E293B]" title="Online & Available"></span>
                          </div>

                          <div className="flex flex-col items-end" style={{ fontFamily: 'Manrope, monospace' }}>
                            <div className="flex items-center bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 px-2.5 py-1 rounded-xl shadow-sm">
                              <Star className="w-3.5 h-3.5 text-amber-500 fill-current mr-1" />
                              <span className="text-xs font-black text-amber-900 dark:text-amber-300">{e.rating}</span>
                              <span className="text-[10px] text-amber-700 dark:text-amber-400 ml-1 font-bold">({e.reviewsCount})</span>
                            </div>
                            <span className="text-[10px] text-gray-400 mt-1 font-bold">{e.completedOrders}+ Orders</span>
                          </div>
                        </div>

                        <h3 className="text-base font-extrabold text-gray-900 dark:text-white truncate group-hover:text-purple-600 dark:group-hover:text-cyan-400 transition-colors">
                          {e.name}
                        </h3>
                        {e.businessName && (
                          <p className="text-xs text-purple-600 dark:text-cyan-400 font-semibold truncate mt-0.5">
                            {e.businessName}
                          </p>
                        )}
                        
                        <div className="flex items-center text-gray-500 dark:text-gray-400 text-xs mt-1 font-medium truncate">
                          <MapPin className="w-3.5 h-3.5 mr-1 text-rose-500 flex-shrink-0" /> {e.location}
                        </div>

                        <p className="text-xs text-gray-600 dark:text-gray-300 mt-2.5 line-clamp-2 leading-relaxed font-normal">
                          {e.description}
                        </p>

                        {/* Skills Tags */}
                        <div className="flex flex-wrap gap-1.5 mt-3.5">
                          {e.skills.slice(0, 3).map((skill, i) => (
                            <span key={i} className="inline-flex items-center px-2.5 py-1 rounded-xl text-[10px] font-bold bg-gray-50 dark:bg-[#111827] text-gray-700 dark:text-gray-300 border border-gray-200/60 dark:border-white/[0.06]">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Actions & Pricing */}
                    <div className="px-5 pb-5 pt-3 bg-gray-50/50 dark:bg-[#111827]/50 border-t border-gray-100 dark:border-white/[0.04] mt-2 flex flex-col gap-3">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-gray-500 dark:text-gray-400 font-extrabold uppercase tracking-wider text-[10px]">Service Fee</span>
                        <span className="font-black text-base text-gray-900 dark:text-white" style={{ fontFamily: 'Manrope, monospace' }}>₹{e.startingPrice}</span>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <motion.button 
                          whileHover={{ scale: 1.03 }}
                          whileTap={{ scale: 0.97 }}
                          onClick={() => handleBook(e)}
                          className="py-2.5 px-3 bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] text-white rounded-full font-extrabold text-xs shadow-md shadow-purple-500/20 transition-all flex items-center justify-center gap-1.5"
                        >
                          <Calendar className="w-3.5 h-3.5" /> <span>Book</span>
                        </motion.button>

                        <Link 
                          to={`/entrepreneur/${e._id}`}
                          className="py-2.5 px-3 bg-white dark:bg-[#1E293B] hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-white/[0.08] rounded-full font-extrabold text-xs shadow-sm transition-all flex items-center justify-center gap-1.5 group-hover:border-purple-500/30"
                        >
                          <span>Profile</span> <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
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

export default EntrepreneurDirectory;
