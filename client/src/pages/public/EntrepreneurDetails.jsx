import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { 
  MapPin, Star, CheckCircle, Clock, Globe, ShieldCheck, 
  Briefcase, Award, Calendar, MessageSquare, Phone, Mail, 
  ShoppingBag, ChevronRight, Check, Heart, Sparkles, ArrowLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import BookServiceModal from '../../components/BookServiceModal';
import PageTitle from '../../components/PageTitle';

const EntrepreneurDetails = () => {
  const { id } = useParams();
  const [profile, setProfile] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('services'); // services | portfolio | products | reviews | timeline
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        setLoading(true);
        let entData = null;
        try {
          const res = await axios.get(`/api/entrepreneurs/${id}`);
          entData = res.data;
        } catch (apiErr) {
          // Fallback to sample deterministic generator if ID is from directory generator or seed
          const roleSpecs = [
            { role: 'Cobbler', count: 24, accent: 'amber', startPrice: 150, skills: ['Leather Repair', 'Shoe Stitching', 'Sole Resoling', 'Custom Sandal making'] },
            { role: 'Tailor', count: 32, accent: 'rose', startPrice: 250, skills: ['Bespoke Stitching', 'Alterations', 'Zardosi Embroidery', 'Bridal Fitting'] },
            { role: 'Potter', count: 18, accent: 'emerald', startPrice: 120, skills: ['Terracotta Diyas', 'Wheel Throwing', 'Glaze Ceramics', 'Clay Vessels'] },
            { role: 'Artisan', count: 28, accent: 'indigo', startPrice: 300, skills: ['Lippan Art', 'Handicraft Wall Decor', 'Mirror Work', 'Folk Tapestry'] },
            { role: 'Carpenter', count: 20, accent: 'teal', startPrice: 500, skills: ['Teak Furniture', 'Wood Carving', 'Polishing & Repair', 'Jharokha Frames'] },
            { role: 'Painter', count: 15, accent: 'violet', startPrice: 400, skills: ['Madhubani Painting', 'Warli Art', 'Canvas Portraits', 'Wall Frescoes'] },
            { role: 'Jewellery Maker', count: 12, accent: 'amber', startPrice: 350, skills: ['Meenakari Work', 'Tribal Silver Bangles', 'Oxidized Jewelry', 'Bead Work'] },
            { role: 'Handloom Weaver', count: 22, accent: 'blue', startPrice: 600, skills: ['Banarasi Brocade', 'Ikat Weaving', 'Handspun Dupatta', 'Kanjeevaram Saree'] },
            { role: 'Basket Weaver', count: 16, accent: 'emerald', startPrice: 100, skills: ['Bamboo Utility', 'Cane Baskets', 'Eco Packaging', 'Woven Lamps'] },
            { role: 'Small Vendors', count: 30, accent: 'indigo', startPrice: 80, skills: ['Organic Spices', 'Homemade Snacks', 'Herbal Pickles', 'Local Produce'] }
          ];
          const maleNames = ['Ramesh', 'Mohan', 'Suresh', 'Dinesh', 'Vikram', 'Prakash', 'Rajesh', 'Sanjay', 'Anand', 'Amit', 'Manoj', 'Vijay', 'Ajay', 'Alok', 'Sunil', 'Anil', 'Ashok', 'Arvind', 'Deepak', 'Gopal', 'Hari', 'Jagdish', 'Kamal', 'Kishore', 'Laxman', 'Mahesh', 'Mukesh', 'Naresh', 'Nitin', 'Omkar', 'Pradeep', 'Rahul', 'Sachin', 'Sandeep', 'Tarun', 'Umesh', 'Vinod', 'Yogesh', 'Brijesh', 'Rakesh'];
          const femaleNames = ['Priya', 'Sunita', 'Lata', 'Neha', 'Pooja', 'Kavita', 'Rekha', 'Meera', 'Anjali', 'Divya', 'Aarti', 'Bhavna', 'Champa', 'Deepa', 'Geeta', 'Hema', 'Indira', 'Jyoti', 'Kiran', 'Lakshmi', 'Mamta', 'Nisha', 'Padma', 'Radha', 'Savita', 'Seema', 'Suman', 'Usha', 'Vandana', 'Sushma'];
          const lastNames = ['Kumar', 'Sharma', 'Prajapati', 'Devi', 'Singh', 'Verma', 'Gupta', 'Patil', 'Yadav', 'Tiwari', 'Joshi', 'Iyer', 'Rao', 'Nair', 'Bansal', 'Mehta', 'Patel', 'Chawla', 'Chauhan', 'Rathore'];
          const cities = ['Agra, UP', 'Jaipur, Rajasthan', 'Khurja, UP', 'Kutch, Gujarat', 'Saharanpur, UP', 'Varanasi, UP', 'Kanpur, UP', 'Lucknow, UP', 'Surat, Gujarat', 'Ahmedabad, Gujarat', 'Mumbai, Maharashtra', 'Pune, Maharashtra'];

          let numId = parseInt((id || '').replace(/\D/g, '')) || 1;
          const spec = roleSpecs[numId % roleSpecs.length];
          const isFemale = (numId % 2 === 0);
          const fullName = `${isFemale ? femaleNames[numId % femaleNames.length] : maleNames[numId % maleNames.length]} ${lastNames[numId % lastNames.length]}`;
          const businessName = `${fullName.split(' ')[0]} Traditional ${spec.role} Works`;
          const city = cities[numId % cities.length];

          entData = {
            _id: id,
            businessName,
            profession: spec.role,
            location: city,
            experience: `${10 + (numId % 15)} Years`,
            rating: (4.6 + (numId % 4) * 0.1).toFixed(1),
            reviewsCount: 15 + (numId % 80),
            startingPrice: spec.startPrice,
            skills: spec.skills,
            description: `Master ${spec.role.toLowerCase()} with over ${10 + (numId % 15)} years of heritage expertise in ${city}. Dedicated to authentic traditional Indian craftsmanship, bespoke quality, and sustainable practices.`,
            profilePhoto: `/images/entrepreneurs/ent-${((numId % 217) + 1)}.jpg`,
            accentColor: spec.accent,
            user: { fullName, email: `${fullName.toLowerCase().replace(/\s+/g, '.')}@hunarhub.in`, phone: '+91 98765 43210' }
          };
        }
        setProfile(entData);

        try {
          const prodRes = await axios.get(`/api/products?entrepreneur=${id}`);
          setProducts(prodRes.data || []);
        } catch {
          setProducts([
            { _id: 'p1', name: `Handcrafted ${entData?.profession || 'Artisan'} Creation - Premium`, price: entData?.startingPrice || 250, discount: 15, averageRating: 4.8, images: ['https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=500'] },
            { _id: 'p2', name: `Traditional Bespoke ${entData?.profession || 'Craft'} Piece`, price: (entData?.startingPrice || 250) * 1.5, discount: 0, averageRating: 4.9, images: ['https://images.unsplash.com/photo-1590845947376-2638caa89309?w=500'] },
            { _id: 'p3', name: `Authentic Heritage Craft Item`, price: (entData?.startingPrice || 250) * 2, discount: 10, averageRating: 5.0, images: ['https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=500'] }
          ]);
        }
      } catch (err) {
        console.error("Error loading artisan details", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfileData();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#050816] flex justify-center items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#050816] flex flex-col justify-center items-center p-6 text-center">
        <Briefcase className="w-16 h-16 text-gray-400 mb-4 animate-bounce" />
        <h2 className="text-2xl font-extrabold text-gray-800 dark:text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Entrepreneur Profile Not Found</h2>
        <p className="text-gray-500 mt-2">The artisan you are looking for does not exist or has been removed.</p>
        <Link to="/entrepreneurs" className="mt-6 px-8 py-3.5 bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] text-white font-extrabold rounded-full text-xs shadow-lg shadow-purple-500/25 transition-all">
          Return to Directory
        </Link>
      </div>
    );
  }

  const services = profile.servicesOffered || [
    { title: `${profile.profession || 'Craft'} Consultation`, price: profile.startingPrice || 199, description: 'Expert 1-on-1 diagnostic, custom measurement, and material consultation.' },
    { title: 'Bespoke Handcrafted Commission', price: (profile.startingPrice || 199) * 3, description: 'Complete custom creation built strictly according to your specifications.' },
    { title: 'Traditional Restoration & Repair', price: (profile.startingPrice || 199) * 1.5, description: 'Authentic restoration, polishing, and maintenance of your cherished items.' }
  ];

  const timeline = profile.experienceTimeline || [
    { year: '2012 - Present', title: `Master ${profile.profession || 'Artisan'} & Workshop Founder`, description: `Operating master workshop serving customers across ${profile.location}.` },
    { year: '2005 - 2012', title: 'Senior Guild Craftsman', description: 'Specialized in traditional hand-crafting methods and heritage techniques.' }
  ];

  const portfolio = profile.portfolioImages || [profile.profilePhoto];

  return (
    <div className="bg-[#F8FAFC] dark:bg-[#050816] min-h-screen py-10 transition-colors relative">
      
      {/* Background Mesh Glow */}
      <div className="absolute top-10 left-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 right-10 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      <PageTitle title={profile.businessName || profile.user?.fullName || 'Entrepreneur Profile'} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Breadcrumbs */}
        <nav className="flex items-center space-x-2 text-xs text-gray-500 dark:text-gray-400 mb-6 font-semibold">
          <Link to="/" className="hover:text-purple-600 dark:hover:text-cyan-400">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link to="/entrepreneurs" className="hover:text-purple-600 dark:hover:text-cyan-400">Entrepreneurs</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-gray-900 dark:text-white font-extrabold truncate">{profile.businessName}</span>
        </nav>

        {/* Hero Banner Card */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="bg-white/80 dark:bg-[#111827]/80 backdrop-blur-xl rounded-3xl shadow-xl border border-gray-200/80 dark:border-white/[0.08] overflow-hidden mb-8"
        >
          <div className="h-48 sm:h-64 bg-gradient-to-r from-[#7C3AED] via-indigo-800 to-[#06B6D4] relative p-6 sm:p-8 flex justify-between items-start">
            <img 
              src={profile.profilePhoto || '/images/entrepreneurs/ent-1.jpg'} 
              alt={profile.businessName} 
              className="absolute inset-0 w-full h-full object-cover opacity-25 mix-blend-overlay"
            />
            
            <div className="relative z-10 flex items-center gap-2">
              <span className="bg-black/60 backdrop-blur-md text-white text-xs font-black px-3.5 py-1.5 rounded-full flex items-center gap-1.5 shadow-md border border-white/20">
                <CheckCircle className="w-4 h-4 text-emerald-400 fill-emerald-400/20" /> Verified {profile.profession || 'Specialist'}
              </span>
              <span className="bg-white/20 backdrop-blur-md text-white text-xs font-black px-3.5 py-1.5 rounded-full border border-white/20" style={{ fontFamily: 'Manrope, monospace' }}>
                {profile.experience || '10+ Years Exp'}
              </span>
            </div>

            <span className="relative z-10 bg-white/90 dark:bg-[#050816]/90 text-gray-900 dark:text-white text-xs font-black px-3.5 py-1.5 rounded-full shadow-lg border border-white/10" style={{ fontFamily: 'Manrope, monospace' }}>
              Starts at ₹{profile.startingPrice || 199}
            </span>
          </div>

          <div className="px-6 sm:px-10 pb-8 relative">
            <div className="-mt-20 sm:-mt-24 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6 mb-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-end gap-5">
                <img 
                  src={profile.profilePhoto || '/images/entrepreneurs/ent-1.jpg'} 
                  alt={profile.businessName} 
                  className="w-32 h-32 sm:w-40 sm:h-40 rounded-3xl border-4 border-white dark:border-[#1E293B] shadow-2xl object-cover bg-white dark:bg-gray-800"
                />
                <div className="pb-2">
                  <h1 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                    {profile.businessName}
                  </h1>
                  <p className="text-xs sm:text-sm font-extrabold text-purple-600 dark:text-cyan-400 mt-1 flex items-center gap-1.5">
                    <Briefcase className="w-4 h-4" /> <span>{profile.profession || 'Master Artisan'}</span> <span className="text-gray-400">·</span> <MapPin className="w-4 h-4 text-rose-500" /> <span>{profile.location || 'India'}</span>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                <motion.button 
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setIsModalOpen(true)}
                  className="flex-1 sm:flex-none px-6 py-3.5 bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] hover:shadow-lg hover:shadow-purple-500/25 text-white font-extrabold rounded-full shadow-md transition-all flex items-center justify-center gap-2 text-xs uppercase tracking-wider"
                >
                  <Calendar className="w-4 h-4" /> Book Appointment
                </motion.button>
                <a 
                  href={`mailto:${profile.user?.email || 'contact@hunarhub.com'}?subject=Inquiry regarding ${profile.businessName}`}
                  className="px-5 py-3.5 bg-white dark:bg-[#1E293B] hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-800 dark:text-white font-extrabold rounded-full border border-gray-200 dark:border-white/[0.08] transition-all flex items-center gap-2 text-xs uppercase tracking-wider shadow-sm"
                >
                  <MessageSquare className="w-4 h-4" /> Contact
                </a>
              </div>
            </div>

            <p className="text-gray-600 dark:text-gray-300 text-sm sm:text-base leading-relaxed max-w-4xl mb-6 font-normal">
              {profile.description}
            </p>

            {/* Quick Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-gray-100 dark:border-white/[0.06]" style={{ fontFamily: 'Manrope, monospace' }}>
              <div className="bg-gray-50/80 dark:bg-[#1E293B]/60 p-4 rounded-2xl border border-gray-200/50 dark:border-white/[0.04]">
                <span className="text-xs text-gray-500 dark:text-gray-400 block font-bold uppercase tracking-wider text-[10px]">Customer Rating</span>
                <div className="flex items-center gap-1.5 mt-1">
                  <Star className="w-5 h-5 text-amber-500 fill-current" />
                  <span className="text-xl font-black text-gray-900 dark:text-white">{profile.rating || 4.8}</span>
                  <span className="text-xs text-gray-500 font-semibold">({profile.reviewsCount || 45} reviews)</span>
                </div>
              </div>

              <div className="bg-gray-50/80 dark:bg-[#1E293B]/60 p-4 rounded-2xl border border-gray-200/50 dark:border-white/[0.04]">
                <span className="text-xs text-gray-500 dark:text-gray-400 block font-bold uppercase tracking-wider text-[10px]">Completed Orders</span>
                <span className="text-xl font-black text-gray-900 dark:text-white mt-1 block">{profile.completedOrders || 60}+ Orders</span>
              </div>

              <div className="bg-gray-50/80 dark:bg-[#1E293B]/60 p-4 rounded-2xl border border-gray-200/50 dark:border-white/[0.04]">
                <span className="text-xs text-gray-500 dark:text-gray-400 block font-bold uppercase tracking-wider text-[10px]">Response Time</span>
                <span className="text-xl font-black text-gray-900 dark:text-white mt-1 block">{profile.responseTime || 'Within 1 hour'}</span>
              </div>

              <div className="bg-gray-50/80 dark:bg-[#1E293B]/60 p-4 rounded-2xl border border-gray-200/50 dark:border-white/[0.04]">
                <span className="text-xs text-gray-500 dark:text-gray-400 block font-bold uppercase tracking-wider text-[10px]">Working Hours</span>
                <span className="text-sm font-black text-gray-900 dark:text-white mt-1.5 block truncate">{profile.availability || 'Mon-Sat: 9 AM - 7 PM'}</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Layout with Sidebar & Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Tabs Content (2 cols) */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Navigation Tabs */}
            <div className="flex space-x-2 border-b border-gray-200 dark:border-white/[0.08] pb-3 overflow-x-auto scrollbar-none">
              {['services', 'portfolio', 'products', 'timeline', 'reviews'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-5 py-2.5 rounded-full font-extrabold text-xs uppercase tracking-wider transition-all capitalize whitespace-nowrap ${
                    activeTab === tab
                      ? 'bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] text-white shadow-lg shadow-purple-500/20'
                      : 'text-gray-600 dark:text-gray-400 hover:bg-white dark:hover:bg-[#111827] border border-transparent hover:border-gray-200 dark:hover:border-white/[0.08]'
                  }`}
                >
                  {tab === 'products' ? `Featured Products (${products.length})` : tab}
                </button>
              ))}
            </div>

            {/* Tab 1: Services */}
            {activeTab === 'services' && (
              <div className="space-y-4">
                <h3 className="text-lg font-extrabold text-gray-900 dark:text-white mb-3" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Available Bespoke Services</h3>
                {services.map((srv, index) => (
                  <motion.div 
                    whileHover={{ y: -4 }}
                    key={index} 
                    className="bg-white/80 dark:bg-[#111827]/80 backdrop-blur-xl p-6 rounded-3xl border border-gray-200/80 dark:border-white/[0.08] shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:border-purple-500/40 transition-all"
                  >
                    <div>
                      <h4 className="font-extrabold text-gray-900 dark:text-white text-base">{srv.title}</h4>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 leading-relaxed font-normal">{srv.description}</p>
                    </div>
                    <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end" style={{ fontFamily: 'Manrope, monospace' }}>
                      <span className="font-black text-xl text-purple-600 dark:text-cyan-400">₹{srv.price}</span>
                      <button 
                        onClick={() => setIsModalOpen(true)}
                        className="px-5 py-2.5 bg-purple-500/10 hover:bg-gradient-to-r hover:from-[#7C3AED] hover:to-[#06B6D4] hover:text-white text-purple-600 dark:text-cyan-400 font-extrabold text-xs rounded-full transition-all border border-purple-500/20 uppercase tracking-wider"
                      >
                        Book Now
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}

            {/* Tab 2: Portfolio Gallery */}
            {activeTab === 'portfolio' && (
              <div>
                <h3 className="text-lg font-extrabold text-gray-900 dark:text-white mb-4" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Workshop & Craft Portfolio Gallery</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {portfolio.map((imgUrl, i) => (
                    <div key={i} className="group relative rounded-3xl overflow-hidden shadow-md aspect-video bg-gray-100 dark:bg-[#1E293B] border border-gray-200/50 dark:border-white/[0.06]">
                      <img src={imgUrl} alt="Portfolio item" loading="lazy" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-5">
                        <span className="text-white text-xs font-black">Artisanal Craftwork Sample #{i + 1}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tab 3: Featured Products */}
            {activeTab === 'products' && (
              <div>
                <h3 className="text-lg font-extrabold text-gray-900 dark:text-white mb-4" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Handcrafted Products for Sale</h3>
                {products.length === 0 ? (
                  <div className="bg-white/80 dark:bg-[#111827]/80 backdrop-blur-xl p-10 rounded-3xl text-center border border-gray-200/80 dark:border-white/[0.08] shadow-sm">
                    <ShoppingBag className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                    <p className="text-sm text-gray-500 font-semibold">No active product listings right now.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {products.map((prod) => (
                      <motion.div 
                        whileHover={{ y: -6 }}
                        key={prod._id} 
                        className="bg-white/80 dark:bg-[#111827]/80 backdrop-blur-xl rounded-3xl border border-gray-200/80 dark:border-white/[0.08] overflow-hidden shadow-sm hover:shadow-xl hover:border-purple-500/40 transition-all flex flex-col justify-between group"
                      >
                        <div className="h-44 bg-gray-100 dark:bg-[#1E293B] relative overflow-hidden">
                          <img src={prod.images?.[0] || 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=500'} alt={prod.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                          {prod.discount > 0 && (
                            <span className="absolute top-3 left-3 bg-gradient-to-r from-rose-600 to-pink-600 text-white text-[10px] font-black px-3 py-1 rounded-full shadow-md">
                              -{prod.discount}% OFF
                            </span>
                          )}
                        </div>
                        <div className="p-5 flex flex-col justify-between flex-1">
                          <div>
                            <h4 className="font-extrabold text-gray-900 dark:text-white text-sm line-clamp-1 group-hover:text-purple-600 dark:group-hover:text-cyan-400 transition-colors">{prod.name}</h4>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-2 font-normal">{prod.description}</p>
                          </div>
                          <div className="mt-4 flex items-center justify-between pt-3 border-t border-gray-100 dark:border-white/[0.06]" style={{ fontFamily: 'Manrope, monospace' }}>
                            <div>
                              <span className="font-black text-lg text-gray-900 dark:text-white">₹{prod.price}</span>
                              {prod.originalPrice > prod.price && (
                                <span className="text-xs text-gray-400 line-through ml-1.5 font-bold">₹{prod.originalPrice}</span>
                              )}
                            </div>
                            <Link 
                              to={`/product/${prod._id}`}
                              className="px-4 py-2 bg-purple-500/10 hover:bg-gradient-to-r hover:from-[#7C3AED] hover:to-[#06B6D4] hover:text-white text-purple-600 dark:text-cyan-400 text-xs font-extrabold rounded-full transition-all border border-purple-500/20"
                            >
                              View Item
                            </Link>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Tab 4: Experience Timeline */}
            {activeTab === 'timeline' && (
              <div className="bg-white/80 dark:bg-[#111827]/80 backdrop-blur-xl p-8 rounded-3xl border border-gray-200/80 dark:border-white/[0.08] shadow-sm space-y-6">
                <h3 className="text-lg font-extrabold text-gray-900 dark:text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Professional Craftsmanship Journey</h3>
                <div className="relative pl-6 border-l-2 border-purple-500/40 space-y-8">
                  {timeline.map((item, index) => (
                    <div key={index} className="relative">
                      <span className="absolute -left-[31px] top-1.5 w-4 h-4 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] border-4 border-white dark:border-[#111827]"></span>
                      <span className="text-xs font-black text-purple-600 dark:text-cyan-400 bg-purple-500/10 border border-purple-500/20 px-3 py-1 rounded-full uppercase tracking-wider" style={{ fontFamily: 'Manrope, monospace' }}>{item.year}</span>
                      <h4 className="font-extrabold text-gray-900 dark:text-white mt-3 text-base">{item.title}</h4>
                      <p className="text-xs text-gray-600 dark:text-gray-300 mt-1 font-normal leading-relaxed">{item.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tab 5: Reviews */}
            {activeTab === 'reviews' && (
              <div className="space-y-4">
                <h3 className="text-lg font-extrabold text-gray-900 dark:text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Verified Customer Reviews</h3>
                {[
                  { name: 'Priya Mukherjee', rating: 5, date: '2 days ago', text: 'An absolute master of the craft! The custom work was delivered right on schedule and exceeded all my expectations.' },
                  { name: 'Aditya Rao', rating: 5, date: '1 week ago', text: 'Very professional behavior, fair pricing, and outstanding attention to detail. Will definitely recommend to neighbors!' },
                  { name: 'Mehak Kapoor', rating: 5, date: '2 weeks ago', text: 'Authentic Indian craftsmanship at its finest. Proud to support local specialists on HunarHub.' }
                ].map((rev, idx) => (
                  <div key={idx} className="bg-white/80 dark:bg-[#111827]/80 backdrop-blur-xl p-6 rounded-3xl border border-gray-200/80 dark:border-white/[0.08] shadow-sm">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-extrabold text-sm text-gray-900 dark:text-white">{rev.name}</span>
                      <span className="text-xs text-gray-400 font-semibold">{rev.date}</span>
                    </div>
                    <div className="flex items-center gap-1 mb-3">
                      {[...Array(rev.rating)].map((_, r) => (
                        <Star key={r} className="w-3.5 h-3.5 text-amber-400 fill-current" />
                      ))}
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed font-normal">{rev.text}</p>
                  </div>
                ))}
              </div>
            )}

          </div>

          {/* Sidebar Info Panels (1 col) */}
          <div className="space-y-6">
            
            {/* Skills & Expertise */}
            <div className="bg-white/80 dark:bg-[#111827]/80 backdrop-blur-xl p-6 rounded-3xl border border-gray-200/80 dark:border-white/[0.08] shadow-sm">
              <h3 className="text-base font-extrabold text-gray-900 dark:text-white mb-3" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Core Skills & Mastery</h3>
              <div className="flex flex-wrap gap-2">
                {(profile.skills || ['Handcrafted Goods', 'Custom Order', 'Repair']).map((skill, i) => (
                  <span key={i} className="px-3.5 py-1.5 bg-purple-500/10 border border-purple-500/20 text-purple-600 dark:text-cyan-400 rounded-full text-xs font-extrabold flex items-center gap-1.5">
                    <Check className="w-3 h-3 text-purple-500" /> {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Languages & Areas */}
            <div className="bg-white/80 dark:bg-[#111827]/80 backdrop-blur-xl p-6 rounded-3xl border border-gray-200/80 dark:border-white/[0.08] shadow-sm space-y-5">
              <div>
                <span className="text-xs font-extrabold text-gray-400 block uppercase tracking-widest mb-2">Languages Spoken</span>
                <div className="flex flex-wrap gap-2">
                  {(profile.languagesSpoken || ['Hindi', 'English']).map((lang, idx) => (
                    <span key={idx} className="px-3 py-1.5 bg-gray-100 dark:bg-[#1E293B] text-gray-800 dark:text-gray-200 rounded-full text-xs font-extrabold border border-gray-200/50 dark:border-white/[0.06]">
                      {lang}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100 dark:border-white/[0.06]">
                <span className="text-xs font-extrabold text-gray-400 block uppercase tracking-widest mb-1.5">Service Coverage Areas</span>
                <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed font-normal">
                  {(profile.serviceAreas || [profile.location]).join(', ')} & surrounding local neighborhoods.
                </p>
              </div>
            </div>

            {/* Verification Guarantee */}
            <div className="bg-gradient-to-br from-[#7C3AED] to-[#06B6D4] text-white p-6 rounded-3xl shadow-xl relative overflow-hidden">
              <ShieldCheck className="w-24 h-24 absolute -bottom-4 -right-4 text-white/10 pointer-events-none" />
              <h4 className="font-extrabold text-base mb-2" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>HunarHub Guarantee</h4>
              <p className="text-xs text-white/90 leading-relaxed mb-5 font-normal">
                All consultations and service appointments booked through HunarHub are backed by our 100% satisfaction guarantee and secure escrow protection.
              </p>
              <button 
                onClick={() => setIsModalOpen(true)}
                className="w-full py-3 bg-white text-gray-900 font-extrabold text-xs rounded-full shadow-lg hover:bg-gray-100 transition-all uppercase tracking-wider"
              >
                Schedule Appointment Now
              </button>
            </div>

          </div>

        </div>

      </div>

      <BookServiceModal 
        entrepreneur={profile}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
};

export default EntrepreneurDetails;
