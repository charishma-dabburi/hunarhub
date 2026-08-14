import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  ArrowRight, ShoppingBag, ShieldCheck, HeartHandshake, Star, Users, 
  Award, TrendingUp, CheckCircle2, ChevronDown, ChevronUp, Mail, Send, Sparkles, Briefcase, MapPin, Search, Compass, Check
} from 'lucide-react';

const LandingPage = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [featuredEntrepreneurs, setFeaturedEntrepreneurs] = useState([]);
  const [platformStats, setPlatformStats] = useState(null);
  const [trendingProducts, setTrendingProducts] = useState([]);
  const [professionCounts, setProfessionCounts] = useState({});
  const [openFaq, setOpenFaq] = useState(0);
  const [heroSearchQuery, setHeroSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const [prodRes, entRes, statsRes, trendingRes, professionCountsRes] = await Promise.all([
          axios.get('/api/products?limit=4'),
          axios.get('/api/entrepreneurs?limit=6'),
          axios.get('/api/stats'),
          axios.get('/api/products/trending?limit=6'),
          axios.get('/api/entrepreneurs/profession-counts')
        ]);
        if (prodRes.data) setFeaturedProducts(prodRes.data.slice(0, 4));
        if (entRes.data && entRes.data.length >= 6) {
          setFeaturedEntrepreneurs(entRes.data.slice(0, 6));
        } else if (entRes.data) {
          setFeaturedEntrepreneurs(entRes.data);
        }
        if (statsRes.data) setPlatformStats(statsRes.data);
        if (trendingRes.data) setTrendingProducts(trendingRes.data);
        if (professionCountsRes.data) setProfessionCounts(professionCountsRes.data);
      } catch (err) {
        console.error("Error fetching landing data", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    if (heroSearchQuery.trim()) {
      navigate(`/marketplace?search=${encodeURIComponent(heroSearchQuery)}`);
    } else {
      navigate('/marketplace');
    }
  };

  // Fallback / Exact data matching the UI screenshot if API hasn't loaded or differs
  const defaultEntrepreneurs = [
    {
      _id: '1',
      businessName: 'Ramesh Kumar',
      profession: 'Cobbler',
      location: 'Agra, Uttar Pradesh',
      rating: 4.8,
      skills: ['Leather Work', 'Shoe Repair'],
      experience: '12+ years experience',
      profilePhoto: '/images/entrepreneurs/ent-1.jpg',
      skillPillBg: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
    },
    {
      _id: '2',
      businessName: 'Priya Sharma',
      profession: 'Tailor',
      location: 'Jaipur, Rajasthan',
      rating: 4.9,
      skills: ['Stitching', 'Embroidery', 'Design'],
      experience: '8+ years experience',
      profilePhoto: '/images/entrepreneurs/ent-2.jpg',
      skillPillBg: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20'
    },
    {
      _id: '3',
      businessName: 'Mohan Prajapati',
      profession: 'Potter',
      location: 'Khurja, Uttar Pradesh',
      rating: 4.7,
      skills: ['Pottery', 'Clay Art', 'Handmade'],
      experience: '15+ years experience',
      profilePhoto: '/images/entrepreneurs/ent-3.jpg',
      skillPillBg: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
    },
    {
      _id: '4',
      businessName: 'Sunita Devi',
      profession: 'Artisan',
      location: 'Kutch, Gujarat',
      rating: 4.9,
      skills: ['Handicraft', 'Embroidery', 'Bags'],
      experience: '10+ years experience',
      profilePhoto: '/images/entrepreneurs/ent-4.jpg',
      skillPillBg: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20'
    },
    {
      _id: '5',
      businessName: 'Vikram Singh',
      profession: 'Carpenter',
      location: 'Saharanpur, UP',
      rating: 4.6,
      skills: ['Wood Work', 'Furniture', 'Decor'],
      experience: '11+ years experience',
      profilePhoto: '/images/entrepreneurs/ent-5.jpg',
      skillPillBg: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20'
    },
    {
      _id: '6',
      businessName: 'Lata Verma',
      profession: 'Basket Weaver',
      location: 'Varanasi, UP',
      rating: 4.8,
      skills: ['Bamboo Work', 'Weaving'],
      experience: '9+ years experience',
      profilePhoto: '/images/entrepreneurs/ent-6.jpg',
      skillPillBg: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
    }
  ];

  const displayEntrepreneurs = featuredEntrepreneurs.length >= 6 ? featuredEntrepreneurs.slice(0, 6).map((ent, i) => ({
    ...ent,
    profilePhoto: `/images/entrepreneurs/ent-${i + 1}.jpg`,
    skills: ent.skills || defaultEntrepreneurs[i]?.skills || ['Craft', 'Verified'],
    experience: ent.experience || `${10 + i} years experience`,
    skillPillBg: defaultEntrepreneurs[i]?.skillPillBg || 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20'
  })) : defaultEntrepreneurs;

  const categoriesData = [
    { name: 'Cobbler', img: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=200&auto=format&fit=crop&q=80' },
    { name: 'Tailor', img: 'https://images.unsplash.com/photo-1520006403909-838d6b92c22e?w=200&auto=format&fit=crop&q=80' },
    { name: 'Potter', img: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=200&auto=format&fit=crop&q=80' },
    { name: 'Artisan', img: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=200&auto=format&fit=crop&q=80' },
    { name: 'Carpenter', img: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?w=200&auto=format&fit=crop&q=80' },
    { name: 'Painter', img: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=200&auto=format&fit=crop&q=80' },
    { name: 'Jewellery Maker', img: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=200&auto=format&fit=crop&q=80' },
    { name: 'Handloom Weaver', img: 'https://images.unsplash.com/photo-1606744824163-985d376605aa?w=200&auto=format&fit=crop&q=80' },
    { name: 'Basket Weaver', img: 'https://images.unsplash.com/photo-1590845947670-c009801ffa74?w=200&auto=format&fit=crop&q=80' },
    { name: 'Small Vendors', img: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=200&auto=format&fit=crop&q=80' },
  ];

  const animatedStats = [
    { label: 'Entrepreneurs', value: platformStats ? `${platformStats.entrepreneurs}` : '—', desc: 'Verified artisans across India' },
    { label: 'Products', value: platformStats ? `${platformStats.products}` : '—', desc: 'Handmade items listed' },
    { label: 'Cities', value: platformStats ? `${platformStats.cities}` : '—', desc: 'From urban hubs to rural guilds' },
    { label: 'Orders', value: platformStats ? `${platformStats.completedOrders}` : '—', desc: 'Handcrafted items delivered' },
    { label: 'Reviews', value: platformStats ? `${platformStats.reviews}` : '—', desc: 'Verified customer reviews' },
    { label: 'Avg. Rating', value: platformStats ? `${platformStats.avgRating}★` : '—', desc: 'Rated by our buyers' },
  ];

  const faqs = [
    { q: 'What is HunarHub and who is it designed for?', a: 'HunarHub is a digital marketplace specifically built to empower local micro-entrepreneurs such as potters (kumhars), cobblers, tailors, handloom weavers, and small craft vendors. It connects them directly with customers seeking authentic handmade goods and local services.' },
    { q: 'How does HunarHub eliminate middlemen?', a: 'By creating direct digital profiles and service booking channels, artisans fix their own prices and interact straight with consumers. 100% of the price set by the artisan goes towards supporting their craft.' },
    { q: 'Can I book custom local services like tailoring or shoe repair?', a: 'Yes! Our platform features a dedicated Service Request workflow. You can select your preferred date, time slot, and home address to book bespoke tailoring consultations, pottery orders, carpentry, and repair work.' },
    { q: 'How are micro-entrepreneurs verified?', a: 'Every artisan profile undergoes verification by platform administrators who confirm identity, skills, and workshop authenticity before granting the Verified badge.' }
  ];

  return (
    <div className="bg-[#F8FAFC] dark:bg-[#050816] text-gray-900 dark:text-gray-100 transition-colors duration-300 min-h-screen relative overflow-x-hidden">
      
      {/* SECTION 1: FULL-SCREEN HERO WITH ANIMATED BLOBS & GLASS SEARCH */}
      <section className="relative min-h-[92vh] flex items-center justify-center pt-12 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden bg-[#050816] text-white">
        
        {/* Animated Background Mesh & Floating Blobs */}
        <div className="absolute inset-0 bg-mesh-dark opacity-80 pointer-events-none" />
        <div className="absolute inset-0 bg-grid-pattern opacity-25 pointer-events-none" />
        
        <motion.div 
          animate={{ x: [0, 50, 0], y: [0, -40, 0], scale: [1, 1.15, 1] }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-32 -left-32 w-96 h-96 bg-purple-600/30 rounded-full blur-3xl pointer-events-none"
        />
        <motion.div 
          animate={{ x: [0, -60, 0], y: [0, 60, 0], scale: [1, 1.2, 1] }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          className="absolute top-1/3 -right-32 w-[500px] h-[500px] bg-cyan-500/20 rounded-full blur-3xl pointer-events-none"
        />
        <motion.div 
          animate={{ x: [0, 40, 0], y: [0, 40, 0] }}
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut", delay: 4 }}
          className="absolute -bottom-32 left-1/3 w-[450px] h-[450px] bg-amber-500/15 rounded-full blur-3xl pointer-events-none"
        />

        <div className="max-w-5xl mx-auto text-center relative z-10 space-y-8">
          
          {/* Animated Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.08] border border-white/15 backdrop-blur-md shadow-lg text-xs font-bold tracking-wide uppercase text-cyan-300"
          >
            <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
            <span>Next-Generation Artisan Ecosystem</span>
          </motion.div>

          {/* Hero Typography */}
          <motion.h1 
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight leading-[1.08]"
            style={{ fontFamily: 'Space Grotesk, sans-serif' }}
          >
            Empowering India's <br className="hidden sm:inline" />
            <span className="text-gradient">Local Talent</span>
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="text-base sm:text-xl text-gray-300 max-w-2xl mx-auto leading-relaxed font-normal"
          >
            A zero-commission digital marketplace bridging master cobblers, potters, tailors, and traditional artisans directly with modern global consumers.
          </motion.p>

          {/* Glass Search Box */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="max-w-2xl mx-auto pt-2"
          >
            <form onSubmit={handleHeroSearch} className="relative group" role="search">
              <label htmlFor="hero-search-input" className="sr-only">Search for artisans, products, or services</label>
              <div className="p-2 bg-white/[0.08] dark:bg-[#111827]/80 backdrop-blur-2xl border border-white/20 rounded-full shadow-2xl flex items-center gap-2 transition-all group-hover:border-cyan-400/50 focus-within:border-cyan-400/70 focus-within:ring-2 focus-within:ring-cyan-400/40">
                <Search className="w-5 h-5 ml-4 text-cyan-400 flex-shrink-0" aria-hidden="true" />
                <input
                  id="hero-search-input"
                  type="text"
                  value={heroSearchQuery}
                  onChange={(e) => setHeroSearchQuery(e.target.value)}
                  placeholder="Search for 'Jaipur Tailor', 'Leather Chappals', 'Terracotta'..."
                  className="w-full bg-transparent border-none text-sm font-medium text-white placeholder-gray-400 focus:outline-none focus:ring-0 px-2 py-2"
                />
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  type="submit"
                  aria-label="Search"
                  className="px-6 py-3 bg-gradient-to-r from-[#7C3AED] via-[#6366F1] to-[#06B6D4] text-white font-extrabold text-xs uppercase tracking-wider rounded-full shadow-lg shadow-purple-500/30 hover:shadow-cyan-500/40 transition-all flex items-center gap-2 flex-shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050816]"
                >
                  <span>Search</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </motion.button>
              </div>
            </form>

            {/* Quick Suggestions */}
            <div className="flex flex-wrap justify-center items-center gap-2 mt-4 text-xs font-semibold text-gray-400">
              <span>Popular:</span>
              {['Cobbler', 'Tailor', 'Potter', 'Handicrafts', 'Woodwork'].map((tag, i) => (
                <Link
                  key={i}
                  to={`/entrepreneurs?prof=${encodeURIComponent(tag)}`}
                  className="px-3 py-1 rounded-full bg-white/[0.06] hover:bg-white/[0.15] border border-white/10 text-gray-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050816]"
                >
                  {tag}
                </Link>
              ))}
            </div>
          </motion.div>

          {/* Primary & Secondary CTAs */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="pt-6 flex flex-wrap justify-center items-center gap-4"
          >
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link 
                to="/marketplace" 
                className="px-8 py-4 bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] text-white font-extrabold text-sm rounded-full shadow-xl shadow-purple-500/30 hover:shadow-cyan-500/40 transition-all flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050816]"
              >
                <span>Explore Marketplace</span>
                <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              </Link>
            </motion.div>
            
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link 
                to="/register" 
                className="px-8 py-4 bg-white/[0.08] hover:bg-white/[0.15] border border-white/20 text-white font-extrabold text-sm rounded-full backdrop-blur-md transition-all flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050816]"
              >
                <span>Become an Entrepreneur</span>
                <Briefcase className="w-4 h-4 text-amber-400" aria-hidden="true" />
              </Link>
            </motion.div>
          </motion.div>

          {/* Animated Statistics Bar */}
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="pt-12 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4 sm:gap-6 border-t border-white/[0.08] mt-12"
          >
            {animatedStats.map((stat, idx) => (
              <div key={idx} className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] backdrop-blur-md" aria-label={`${stat.label}: ${isLoading ? 'loading' : stat.value}`}>
                {isLoading ? (
                  <div className="h-8 sm:h-9 w-16 rounded-lg bg-white/10 animate-pulse" aria-hidden="true" />
                ) : (
                  <div className="text-3xl sm:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-amber-400" style={{ fontFamily: 'Manrope, monospace' }}>
                    {stat.value}
                  </div>
                )}
                <div className="text-xs font-bold text-white uppercase tracking-wider mt-1">{stat.label}</div>
                <div className="text-[11px] text-gray-400 mt-0.5">{stat.desc}</div>
              </div>
            ))}
          </motion.div>

        </div>
      </section>

      {/* SECTION 2: FEATURED ENTREPRENEURS (Redesigned 24px Rounded Cards) */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5 }}
          className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-12"
        >
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-600 dark:text-purple-400 text-xs font-bold uppercase tracking-wider mb-3">
              <Star className="w-3.5 h-3.5 fill-current text-amber-400" aria-hidden="true" />
              <span>Verified Artisans</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">
              Featured Entrepreneurs
            </h2>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400 font-medium">
              Meet our skilled master craftsmen representing rich Indian heritage
            </p>
          </div>
          <Link 
            to="/entrepreneurs" 
            className="mt-4 sm:mt-0 px-6 py-3 rounded-full bg-gray-100 dark:bg-[#111827] border border-gray-200 dark:border-white/[0.08] text-gray-900 dark:text-white text-xs font-extrabold hover:border-purple-500/50 transition-all flex items-center gap-2 group shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#050816]"
          >
            <span>View All Directory</span>
            <ArrowRight className="w-4 h-4 text-purple-500 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
          </Link>
        </motion.div>

        {/* 6-Column Grid of 24px Rounded Premium Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-6">
          {displayEntrepreneurs.map((ent, idx) => (
            <motion.div 
              key={ent._id || idx}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.4, delay: Math.min(idx, 6) * 0.06 }}
              whileHover={{ y: -8 }}
              className="bg-white dark:bg-[#1E293B] rounded-3xl p-4 shadow-sm hover:shadow-2xl hover:shadow-purple-500/10 border border-gray-200/80 dark:border-white/[0.08] hover:border-purple-500/40 transition-all flex flex-col justify-between group"
            >
              <div>
                {/* Portrait & Verified Emerald Badge */}
                <div className="relative h-52 rounded-2xl overflow-hidden bg-gray-100 dark:bg-[#111827] mb-4 shadow-inner">
                  <img 
                    src={ent.profilePhoto || `/images/entrepreneurs/ent-${((idx % 217) + 1)}.jpg`} 
                    alt={ent.businessName} 
                    loading="lazy"
                    className="w-full h-full object-cover object-top group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60" />
                  
                  <span className="absolute bottom-3 left-3 bg-[#10B981] text-white text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full shadow-lg flex items-center gap-1 backdrop-blur-md">
                    <Check className="w-3 h-3 stroke-[3]" /> Verified
                  </span>

                  <span className="absolute top-3 right-3 bg-black/50 backdrop-blur-md text-amber-400 text-xs font-black px-2.5 py-1 rounded-full border border-white/10 flex items-center gap-1" style={{ fontFamily: 'Manrope, monospace' }}>
                    <Star className="w-3 h-3 fill-current" /> {ent.rating || 4.8}
                  </span>
                </div>

                {/* Info */}
                <h3 className="text-base font-extrabold text-gray-900 dark:text-white truncate group-hover:text-purple-600 dark:group-hover:text-cyan-400 transition-colors">
                  {ent.businessName}
                </h3>
                <p className="text-xs text-purple-600 dark:text-cyan-400 font-bold mt-0.5">
                  {ent.profession || 'Artisan'}
                </p>

                {/* Location */}
                <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400 mt-2 font-medium truncate">
                  <MapPin className="w-3.5 h-3.5 text-rose-500 flex-shrink-0" /> {ent.location || 'India'}
                </div>

                {/* Skill Chips */}
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {(ent.skills || ['Handmade', 'Craft']).slice(0, 2).map((skill, sIdx) => (
                    <span 
                      key={sIdx}
                      className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full ${ent.skillPillBg || 'bg-purple-500/10 text-purple-600 dark:text-purple-300 border border-purple-500/20'}`}
                    >
                      {skill}
                    </span>
                  ))}
                </div>

                {/* Experience */}
                <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-3 font-medium border-t border-gray-100 dark:border-white/[0.06] pt-2.5">
                  💼 {ent.experience || '10+ years experience'}
                </p>
              </div>

              {/* Action Button */}
              <Link 
                to={`/entrepreneur/${ent._id}`}
                className="mt-4 block w-full text-center py-2.5 bg-gray-100 dark:bg-[#111827] group-hover:bg-gradient-to-r group-hover:from-[#7C3AED] group-hover:to-[#06B6D4] text-gray-800 dark:text-white group-hover:text-white rounded-2xl text-xs font-extrabold transition-all shadow-sm group-hover:shadow-md group-hover:shadow-purple-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#1E293B]"
              >
                View Profile
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* SECTION 3: BROWSE BY CATEGORY (24px Rounded Glass Cards) */}
      <section className="py-16 bg-white dark:bg-[#111827]/40 border-y border-gray-200/60 dark:border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.5 }}
            className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-12"
          >
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-600 dark:text-cyan-400 text-xs font-bold uppercase tracking-wider mb-3">
                <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Explore Guilds</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">
                Browse by Category
              </h2>
              <p className="mt-2 text-sm text-gray-600 dark:text-gray-400 font-medium">
                Explore handcrafted masterpieces and local repair services by specialized guild
              </p>
            </div>
            <Link 
              to="/categories" 
              className="mt-4 sm:mt-0 px-6 py-3 rounded-full bg-gray-100 dark:bg-[#1E293B] border border-gray-200 dark:border-white/[0.08] text-gray-900 dark:text-white text-xs font-extrabold hover:border-cyan-500/50 transition-all flex items-center gap-2 group shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#111827]"
            >
              <span>View All Categories</span>
              <ArrowRight className="w-4 h-4 text-cyan-500 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
            </Link>
          </motion.div>

          {/* 10-Column Category Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 xl:grid-cols-10 gap-4">
            {categoriesData.map((cat, idx) => (
              <motion.div 
                key={idx} 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.35, delay: Math.min(idx, 10) * 0.04 }}
                whileHover={{ y: -5, scale: 1.02 }}
              >
                <Link 
                  to={`/entrepreneurs?prof=${encodeURIComponent(cat.name)}`}
                  className="bg-gray-50 dark:bg-[#1E293B] rounded-3xl p-4 text-center shadow-sm hover:shadow-xl hover:shadow-cyan-500/10 border border-gray-200/80 dark:border-white/[0.08] hover:border-cyan-500/40 transition-all flex flex-col items-center group h-full justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#1E293B]"
                >
                  <div className="w-16 h-16 rounded-2xl overflow-hidden bg-white dark:bg-[#111827] mb-3 p-1 border border-gray-200 dark:border-white/10 group-hover:scale-105 transition-transform shadow-md">
                    <img src={cat.img} alt={cat.name} loading="lazy" className="w-full h-full object-cover rounded-xl" />
                  </div>
                  <div>
                    <h3 className="text-xs font-extrabold text-gray-900 dark:text-white truncate w-full group-hover:text-cyan-500 transition-colors">
                      {cat.name}
                    </h3>
                    <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-1 font-bold" style={{ fontFamily: 'Manrope, monospace' }}>
                      {professionCounts[cat.name] || 0} Artisans
                    </p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4: FEATURED PRODUCTS PREVIEW (24px Rounded Glass Cards) */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5 }}
          className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-12"
        >
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 text-xs font-bold uppercase tracking-wider mb-3">
              <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Direct From Workshop</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">
              Featured Handmade Creations
            </h2>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400 font-medium">
              Explore authentic masterpieces crafted without industrial shortcuts
            </p>
          </div>
          <Link 
            to="/marketplace" 
            className="mt-4 sm:mt-0 px-6 py-3 rounded-full bg-gray-100 dark:bg-[#1E293B] border border-gray-200 dark:border-white/[0.08] text-gray-900 dark:text-white text-xs font-extrabold hover:border-amber-500/50 transition-all flex items-center gap-2 group shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#050816]"
          >
            <span>{platformStats ? `Explore All ${platformStats.products} Items` : 'Explore Full Marketplace'}</span>
            <ArrowRight className="w-4 h-4 text-amber-500 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
          </Link>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredProducts.length > 0 ? featuredProducts.map((p, idx) => (
            <motion.div 
              key={p._id} 
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.4, delay: idx * 0.08 }}
              whileHover={{ y: -8 }}
              className="bg-white dark:bg-[#1E293B] rounded-3xl shadow-sm hover:shadow-2xl hover:shadow-purple-500/10 border border-gray-200/80 dark:border-white/[0.08] hover:border-purple-500/40 overflow-hidden group transition-all flex flex-col justify-between"
            >
              <div>
                <div className="relative h-56 bg-gray-100 dark:bg-[#111827] overflow-hidden">
                  <img src={p.images?.[0]} alt={p.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-40" />
                  
                  {p.discount > 0 && (
                    <span className="absolute top-3 left-3 bg-gradient-to-r from-rose-600 to-pink-600 text-white text-[10px] font-black px-3 py-1 rounded-full shadow-lg">
                      -{p.discount}% OFF
                    </span>
                  )}
                  <div className="absolute top-3 right-3 bg-white/90 dark:bg-[#050816]/90 backdrop-blur-md px-3 py-1.5 rounded-full text-xs font-black text-gray-900 dark:text-white shadow-lg border border-white/10" style={{ fontFamily: 'Manrope, monospace' }}>
                    ₹{p.price}
                  </div>
                </div>
                <div className="p-5">
                  <span className="text-[10px] font-extrabold text-purple-600 dark:text-cyan-400 uppercase tracking-widest block">{p.category?.name || 'Handmade'}</span>
                  <Link to={`/product/${p._id}`}>
                    <h3 className="font-extrabold text-gray-900 dark:text-white text-base mt-1.5 line-clamp-1 group-hover:text-purple-600 dark:group-hover:text-cyan-400 transition-colors">{p.name}</h3>
                  </Link>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5 line-clamp-2 leading-relaxed">{p.description}</p>
                </div>
              </div>
              <div className="p-5 pt-0 mt-4 border-t border-gray-100 dark:border-white/[0.06] pt-3.5 flex justify-between items-center">
                <span className="text-xs font-bold text-gray-700 dark:text-gray-300 flex items-center gap-1" style={{ fontFamily: 'Manrope, monospace' }}>
                  <Star className="w-3.5 h-3.5 text-amber-400 fill-current" aria-hidden="true" /> {p.averageRating || 4.9} <span className="text-gray-400 font-normal">({p.numOfReviews || 15})</span>
                </span>
                <Link 
                  to={`/product/${p._id}`} 
                  className="px-4 py-1.5 rounded-full bg-purple-50 dark:bg-purple-500/10 text-purple-600 dark:text-cyan-400 hover:bg-purple-600 hover:text-white text-xs font-extrabold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#1E293B]"
                >
                  View Details
                </Link>
              </div>
            </motion.div>
          )) : isLoading ? (
            [...Array(4)].map((_, i) => (
              <div key={i} className="bg-white dark:bg-[#1E293B] rounded-3xl overflow-hidden border border-gray-200/80 dark:border-white/[0.08] animate-pulse" aria-hidden="true">
                <div className="h-56 bg-gray-200 dark:bg-white/[0.06]" />
                <div className="p-5 space-y-3">
                  <div className="h-2.5 w-16 bg-gray-200 dark:bg-white/[0.08] rounded-full" />
                  <div className="h-4 w-3/4 bg-gray-200 dark:bg-white/[0.08] rounded-full" />
                  <div className="h-3 w-full bg-gray-200 dark:bg-white/[0.06] rounded-full" />
                  <div className="h-3 w-2/3 bg-gray-200 dark:bg-white/[0.06] rounded-full" />
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-1 sm:col-span-2 lg:col-span-4 text-center py-16 text-gray-500 dark:text-gray-400 font-medium">
              No featured products available right now — check back soon.
            </div>
          )}
        </div>
      </section>

      {/* SECTION 4B: TRENDING NOW (real recent-order-volume data) */}
      {trendingProducts.length > 0 && (
        <section className="pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.5 }}
            className="flex items-center gap-2 mb-8"
          >
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-bold uppercase tracking-wider">
              <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" /> Trending Now
            </span>
          </motion.div>
          <div className="flex gap-5 overflow-x-auto pb-4 scrollbar-none snap-x">
            {trendingProducts.map((p, idx) => (
              <motion.div
                key={p._id}
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.35, delay: idx * 0.06 }}
                whileHover={{ y: -6 }}
                className="flex-shrink-0 w-48 snap-start"
              >
                <Link to={`/product/${p._id}`} className="block rounded-2xl overflow-hidden border border-gray-200/80 dark:border-white/[0.08] bg-white dark:bg-[#1E293B] shadow-sm hover:shadow-lg hover:border-rose-500/40 transition-all group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500">
                  <div className="relative aspect-square bg-gray-100 dark:bg-[#111827] overflow-hidden">
                    <img src={p.images?.[0] || 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=300'} alt={p.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    {p.unitsSoldRecently > 0 && (
                      <span className="absolute top-2 left-2 bg-rose-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full shadow-md flex items-center gap-1">
                        <TrendingUp className="w-2.5 h-2.5" aria-hidden="true" /> {p.unitsSoldRecently} sold
                      </span>
                    )}
                  </div>
                  <div className="p-3">
                    <h3 className="text-xs font-bold text-gray-900 dark:text-white line-clamp-1">{p.name}</h3>
                    <p className="text-sm font-black text-purple-600 dark:text-cyan-400 mt-1">₹{p.price}</p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>
      )}
      <section className="py-20 bg-white dark:bg-[#111827]/40 border-t border-gray-200/60 dark:border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-3xl mx-auto mb-16"
          >
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-bold uppercase tracking-wider mb-3">
              <HeartHandshake className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Real Livelihoods</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">
              Stories of Grassroots Impact
            </h2>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400 font-medium">
              Hear directly from micro-entrepreneurs whose craft businesses have transformed
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { name: 'Ramesh Kumhar', role: 'Master Potter, Jaipur', quote: 'Before HunarHub, my clay pottery sat unsold during off-seasons. Now I get consistent online orders and custom consultation bookings across Rajasthan!', avatar: 'R', color: 'from-purple-600 to-indigo-600' },
              { name: 'Lakshmi Devi', role: 'Handloom Weaver, Kanchipuram', quote: 'Middlemen used to take 50% of my saree proceeds. Through direct listings here, my weavers earn full retail value and financial stability.', avatar: 'L', color: 'from-cyan-500 to-blue-600' },
              { name: 'Suresh Sharma', role: 'Bespoke Tailor, Lucknow', quote: 'The service booking calendar is a blessing. Customers book home measurement slots online, making tailoring consultations professional and structured.', avatar: 'S', color: 'from-amber-500 to-rose-500' }
            ].map((t, idx) => (
              <motion.div 
                key={idx} 
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.4, delay: idx * 0.1 }}
                whileHover={{ y: -6 }}
                className="p-8 rounded-3xl bg-gray-50 dark:bg-[#1E293B] border border-gray-200/80 dark:border-white/[0.08] hover:border-purple-500/40 shadow-sm hover:shadow-xl transition-all flex flex-col justify-between relative overflow-hidden group"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-purple-500/5 to-cyan-500/5 rounded-bl-full pointer-events-none" />
                <div>
                  <div className="flex space-x-1 text-amber-400 mb-4" role="img" aria-label="5 out of 5 stars">
                    {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-current" aria-hidden="true" />)}
                  </div>
                  <p className="text-gray-700 dark:text-gray-300 text-sm italic mb-6 leading-relaxed font-normal">"{t.quote}"</p>
                </div>
                <div className="flex items-center space-x-4 border-t border-gray-200/60 dark:border-white/[0.06] pt-4">
                  <div className={`w-11 h-11 rounded-full bg-gradient-to-tr ${t.color} text-white font-black flex items-center justify-center text-base shadow-md group-hover:scale-105 transition-transform`}>
                    {t.avatar}
                  </div>
                  <div>
                    <h4 className="font-extrabold text-gray-900 dark:text-white text-sm">{t.name}</h4>
                    <span className="text-xs text-purple-600 dark:text-cyan-400 font-bold">{t.role}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 6: FAQ ACCORDION (24px Rounded Glass Cards) */}
      <section className="py-20 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-600 dark:text-purple-400 text-xs font-bold uppercase tracking-wider mb-3">
            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Got Questions?</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">
            Frequently Asked Questions
          </h2>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400 font-medium">
            Everything you need to know about our digital entrepreneurship ecosystem
          </p>
        </motion.div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            const buttonId = `faq-button-${idx}`;
            const panelId = `faq-panel-${idx}`;
            return (
              <motion.div 
                key={idx} 
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.35, delay: idx * 0.06 }}
                className="bg-white dark:bg-[#1E293B] rounded-3xl border border-gray-200/80 dark:border-white/[0.08] hover:border-purple-500/40 overflow-hidden shadow-sm transition-all"
              >
                <h3>
                  <button 
                    id={buttonId}
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    className="w-full px-8 py-5 text-left flex justify-between items-center font-extrabold text-sm text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-white/[0.02] transition-colors gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 focus-visible:ring-inset"
                  >
                    <span>{faq.q}</span>
                    <div className={`p-1.5 rounded-full transition-colors ${isOpen ? 'bg-purple-500 text-white' : 'bg-gray-100 dark:bg-[#111827] text-gray-400'}`}>
                      {isOpen ? <ChevronUp className="w-4 h-4" aria-hidden="true" /> : <ChevronDown className="w-4 h-4" aria-hidden="true" />}
                    </div>
                  </button>
                </h3>
                <AnimatePresence>
                  {isOpen && (
                    <motion.div 
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: "easeInOut" }}
                      className="px-8 pb-6 text-gray-600 dark:text-gray-300 text-xs sm:text-sm leading-relaxed border-t border-gray-100 dark:border-white/[0.06] pt-4 font-normal"
                    >
                      {faq.a}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </section>

    </div>
  );
};

export default LandingPage;
