import { useAuth } from '../context/AuthContext';
import { Navigate, Link } from 'react-router-dom';
import { Sparkles, ShoppingBag, Briefcase, Star, ArrowRight, TrendingUp, ShieldCheck, Clock } from 'lucide-react';
import { motion } from 'framer-motion';
import EntrepreneurOverview from './entrepreneur/EntrepreneurOverview';
import { AdminOverview } from './admin/AdminPages';
import CustomerOverview from './customer/CustomerOverview';

const Dashboard = () => {
  const { user, loading } = useAuth();

  if (loading) return <div className="text-center mt-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div></div>;

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (user.role === 'Entrepreneur') {
    return <EntrepreneurOverview user={user} />;
  }

  if (user.role === 'Admin') {
    return <div className="py-6"><AdminOverview /></div>;
  }

  if (user.role === 'Customer') {
    return <CustomerOverview user={user} />;
  }

  return (
    <div className="py-6 space-y-8">
      {/* Welcome Banner */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="bg-white/80 dark:bg-[#111827]/80 backdrop-blur-xl shadow-2xl shadow-purple-500/5 rounded-3xl p-8 border border-gray-200/80 dark:border-white/[0.08] relative overflow-hidden"
      >
        <div className="absolute -top-24 -right-24 w-72 h-72 bg-gradient-to-br from-purple-500/20 to-cyan-500/20 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-purple-600 dark:text-cyan-400 uppercase tracking-widest bg-purple-500/10 border border-purple-500/20 px-3.5 py-1 rounded-full mb-3">
              <Sparkles className="w-3.5 h-3.5" /> Welcome to your workspace
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white leading-tight" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
              Hello, <span className="text-gradient">{user.fullName}</span>! 👋
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-2 font-normal">
              You are logged in as <span className="font-bold text-gray-900 dark:text-gray-200">{user.role}</span>. Manage your activities, bookings, and profile settings below.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link 
              to="/marketplace" 
              className="px-6 py-3.5 bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] text-white rounded-full text-xs font-extrabold shadow-lg shadow-purple-500/20 transition-all flex items-center gap-2 uppercase tracking-wider"
            >
              <span>Explore Market</span> <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </motion.div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6" style={{ fontFamily: 'Manrope, monospace' }}>
        
        <motion.div 
          whileHover={{ y: -6 }}
          className="bg-white/80 dark:bg-[#111827]/80 backdrop-blur-xl rounded-3xl p-6 border border-gray-200/80 dark:border-white/[0.08] shadow-sm relative overflow-hidden group"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-xl group-hover:bg-purple-500/20 transition-all" />
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-extrabold text-gray-400 uppercase tracking-widest">Account Status</span>
            <div className="w-10 h-10 rounded-2xl bg-purple-500/10 flex items-center justify-center text-purple-600 dark:text-cyan-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
          </div>
          <h3 className="text-2xl font-black text-gray-900 dark:text-white">{user.role}</h3>
          <span className="text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-2.5 py-0.5 rounded-full mt-2 inline-block">
            Verified Member
          </span>
        </motion.div>
        
        {user.role === 'Entrepreneur' ? (
          <>
            <motion.div 
              whileHover={{ y: -6 }}
              className="bg-white/80 dark:bg-[#111827]/80 backdrop-blur-xl rounded-3xl p-6 border border-gray-200/80 dark:border-white/[0.08] shadow-sm relative overflow-hidden group"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 rounded-full blur-xl group-hover:bg-cyan-500/20 transition-all" />
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-extrabold text-gray-400 uppercase tracking-widest">Active Listings</span>
                <div className="w-10 h-10 rounded-2xl bg-cyan-500/10 flex items-center justify-center text-cyan-600 dark:text-cyan-400">
                  <ShoppingBag className="w-5 h-5" />
                </div>
              </div>
              <h3 className="text-3xl font-black text-gray-900 dark:text-white">12</h3>
              <span className="text-[10px] font-bold text-cyan-600 dark:text-cyan-400 mt-2 inline-block">
                +3 added this month
              </span>
            </motion.div>

            <motion.div 
              whileHover={{ y: -6 }}
              className="bg-white/80 dark:bg-[#111827]/80 backdrop-blur-xl rounded-3xl p-6 border border-gray-200/80 dark:border-white/[0.08] shadow-sm relative overflow-hidden group"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-xl group-hover:bg-amber-500/20 transition-all" />
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-extrabold text-gray-400 uppercase tracking-widest">Average Rating</span>
                <div className="w-10 h-10 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500">
                  <Star className="w-5 h-5 fill-current" />
                </div>
              </div>
              <h3 className="text-3xl font-black text-gray-900 dark:text-white">4.9</h3>
              <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 mt-2 inline-block">
                Based on 45 verified reviews
              </span>
            </motion.div>
          </>
        ) : (
          <>
            <motion.div 
              whileHover={{ y: -6 }}
              className="bg-white/80 dark:bg-[#111827]/80 backdrop-blur-xl rounded-3xl p-6 border border-gray-200/80 dark:border-white/[0.08] shadow-sm relative overflow-hidden group"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-xl group-hover:bg-blue-500/20 transition-all" />
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-extrabold text-gray-400 uppercase tracking-widest">Recent Orders</span>
                <div className="w-10 h-10 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-600 dark:text-blue-400">
                  <ShoppingBag className="w-5 h-5" />
                </div>
              </div>
              <h3 className="text-3xl font-black text-gray-900 dark:text-white">3</h3>
              <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 mt-2 inline-block">
                All delivered securely
              </span>
            </motion.div>

            <motion.div 
              whileHover={{ y: -6 }}
              className="bg-white/80 dark:bg-[#111827]/80 backdrop-blur-xl rounded-3xl p-6 border border-gray-200/80 dark:border-white/[0.08] shadow-sm relative overflow-hidden group"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-xl group-hover:bg-emerald-500/20 transition-all" />
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-extrabold text-gray-400 uppercase tracking-widest">Service Bookings</span>
                <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                  <Clock className="w-5 h-5" />
                </div>
              </div>
              <h3 className="text-3xl font-black text-gray-900 dark:text-white">1</h3>
              <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 mt-2 inline-block">
                Upcoming consultation this week
              </span>
            </motion.div>
          </>
        )}
      </div>

      {/* Info Section */}
      <div className="bg-white/60 dark:bg-[#1E293B]/40 backdrop-blur-md rounded-3xl p-8 border border-gray-200/60 dark:border-white/[0.04] text-center">
        <h3 className="text-lg font-extrabold text-gray-900 dark:text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Need Assistance or Custom Configuration?</h3>
        <p className="text-xs text-gray-500 dark:text-gray-400 max-w-xl mx-auto mt-2 font-normal">
          Our dedicated 24/7 support team is here to help you get the most out of HunarHub. Reach out via email or check our comprehensive documentation.
        </p>
        <div className="mt-6 flex justify-center gap-4">
          <Link to="/contact" className="px-6 py-2.5 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-full text-xs font-extrabold shadow-sm transition-all hover:opacity-90">
            Contact Support
          </Link>
          <Link to="/faq" className="px-6 py-2.5 bg-white dark:bg-[#111827] text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-white/[0.08] rounded-full text-xs font-extrabold shadow-sm transition-all">
            View FAQ
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
