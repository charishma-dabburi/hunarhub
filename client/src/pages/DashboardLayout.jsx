import { useAuth } from '../context/AuthContext';
import { Navigate, Outlet, Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, User, ShoppingBag, Heart, Bell, Calendar, 
  Settings, Users, CheckCircle, PieChart, FileText, PlusCircle, Star, Briefcase, Sparkles, LogOut, ChevronRight, Store
} from 'lucide-react';
import { motion } from 'framer-motion';

const DashboardLayout = () => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <div className="min-h-[calc(100vh-64px)] bg-[#F8FAFC] dark:bg-[#050816] flex justify-center items-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div></div>;
  if (!user) return <Navigate to="/login" />;

  const getLinks = () => {
    switch (user.role) {
      case 'Customer':
        return [
          { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, exact: true },
          { name: 'Profile', path: '/dashboard/profile', icon: User },
          { name: 'My Orders', path: '/dashboard/orders', icon: ShoppingBag },
          { name: 'Wishlist', path: '/dashboard/wishlist', icon: Heart },
          { name: 'Service Requests', path: '/dashboard/services', icon: Calendar },
          { name: 'Notifications', path: '/dashboard/notifications', icon: Bell },
        ];
      case 'Entrepreneur':
        return [
          { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, exact: true },
          { name: 'Business Profile', path: '/dashboard/business-profile', icon: Store },
          { name: 'Add Product', path: '/dashboard/products/add', icon: PlusCircle },
          { name: 'Manage Products', path: '/dashboard/products', icon: ShoppingBag },
          { name: 'Manage Services', path: '/dashboard/manage-services', icon: Briefcase },
          { name: 'Earnings', path: '/dashboard/earnings', icon: PieChart },
          { name: 'Reviews', path: '/dashboard/reviews', icon: Star },
          { name: 'Calendar', path: '/dashboard/calendar', icon: Calendar },
        ];
      case 'Admin':
        return [
          { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, exact: true },
          { name: 'User Management', path: '/dashboard/admin/users', icon: Users },
          { name: 'Verification', path: '/dashboard/admin/verification', icon: CheckCircle },
          { name: 'Products', path: '/dashboard/admin/products', icon: ShoppingBag },
          { name: 'Reviews', path: '/dashboard/admin/reviews', icon: Star },
          { name: 'Categories', path: '/dashboard/admin/categories', icon: FileText },
          { name: 'Reports', path: '/dashboard/admin/reports', icon: PieChart },
          { name: 'Analytics', path: '/dashboard/admin/analytics', icon: Settings },
        ];
      default:
        return [];
    }
  };

  const links = getLinks();

  return (
    <div className="min-h-[calc(100vh-64px)] bg-[#F8FAFC] dark:bg-[#050816] flex transition-colors relative">
      
      {/* Background Mesh Glow */}
      <div className="absolute top-20 left-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Sidebar */}
      <aside className="w-72 bg-white/80 dark:bg-[#111827]/80 backdrop-blur-xl border-r border-gray-200/80 dark:border-white/[0.08] hidden md:flex flex-col z-10 shadow-lg">
        <div className="h-full px-4 py-8 flex flex-col justify-between">
          <div>
            {/* User Badge */}
            <div className="mb-8 px-4 py-4 bg-gradient-to-r from-purple-500/10 to-cyan-500/10 rounded-2xl border border-purple-500/20 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#7C3AED] to-[#06B6D4] flex items-center justify-center text-white font-extrabold text-sm shadow-md">
                {user.fullName ? user.fullName.charAt(0).toUpperCase() : 'U'}
              </div>
              <div className="overflow-hidden">
                <h4 className="font-extrabold text-sm text-gray-900 dark:text-white truncate" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>{user.fullName}</h4>
                <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-purple-600 dark:text-cyan-400 uppercase tracking-wider">
                  <Sparkles className="w-2.5 h-2.5" /> {user.role} Panel
                </span>
              </div>
            </div>

            <p className="text-[10px] font-extrabold text-gray-400 dark:text-gray-500 uppercase tracking-widest px-4 mb-3">
              Navigation Menu
            </p>

            <nav className="space-y-1.5">
              {links.map((link) => {
                const isActive = link.exact 
                  ? location.pathname === link.path 
                  : location.pathname.startsWith(link.path);
                
                return (
                  <Link
                    key={link.name}
                    to={link.path}
                    className={`flex items-center justify-between px-4 py-3 text-xs font-extrabold rounded-2xl transition-all ${
                      isActive 
                        ? 'bg-gradient-to-r from-purple-500/15 to-cyan-500/15 text-purple-600 dark:text-cyan-400 shadow-sm border border-purple-500/20' 
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/[0.04] hover:text-gray-900 dark:hover:text-white'
                    }`}
                  >
                    <div className="flex items-center">
                      <link.icon className={`mr-3.5 h-4 w-4 ${isActive ? 'text-purple-600 dark:text-cyan-400' : 'text-gray-400 dark:text-gray-500'}`} />
                      <span>{link.name}</span>
                    </div>
                    {isActive && <ChevronRight className="w-3.5 h-3.5 text-purple-600 dark:text-cyan-400" />}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Footer inside sidebar */}
          <div className="pt-6 border-t border-gray-200/60 dark:border-white/[0.06] px-4">
            <div className="bg-gray-50 dark:bg-[#1E293B]/50 p-3.5 rounded-2xl border border-gray-200/50 dark:border-white/[0.04] text-center">
              <span className="text-[10px] text-gray-400 dark:text-gray-500 font-bold block">HunarHub Enterprise v2.4</span>
              <span className="text-[9px] text-purple-600 dark:text-cyan-400 font-black tracking-widest uppercase mt-0.5 block">100% Secured Escrow</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main content area */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="max-w-6xl mx-auto"
        >
          <Outlet />
        </motion.div>
      </main>
    </div>
  );
};

export default DashboardLayout;
