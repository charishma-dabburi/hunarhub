import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, User, LogOut, LayoutDashboard, ChevronDown, ShoppingBag, Sun, Moon, Bell, Heart, Search, Sparkles } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { motion, AnimatePresence } from 'framer-motion';
import Logo from './Logo';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { user, logout } = useAuth();
  const { cartItems } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (document.documentElement.classList.contains('dark')) {
      setDarkMode(true);
    }
  }, []);

  const toggleDarkMode = () => {
    const next = !darkMode;
    setDarkMode(next);
    document.documentElement.classList.toggle('dark', next);
    localStorage.setItem('hunarhub-theme', next ? 'dark' : 'light');
  };

  const handleLogout = () => {
    logout();
    setDropdownOpen(false);
    navigate('/login');
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setDropdownOpen(false);
        setIsOpen(false);
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/marketplace?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  const totalCartItems = cartItems.reduce((acc, item) => acc + item.qty, 0);

  const isActive = (path) => location.pathname === path;

  const navLinks = [
    { path: '/', label: 'Home' },
    { path: '/marketplace', label: 'Marketplace' },
    { path: '/services', label: 'Services' },
    { path: '/entrepreneurs', label: 'Entrepreneurs' },
    { path: '/about', label: 'About Us' },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/80 dark:bg-[#050816]/80 backdrop-blur-xl border-b border-gray-200/60 dark:border-white/[0.08] transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20 gap-4">
          
          {/* Brand Logo */}
          <Link to="/" className="flex-shrink-0">
            <Logo />
          </Link>

          {/* Glass Search Input Bar */}
          <form onSubmit={handleSearchSubmit} className="hidden md:flex flex-1 max-w-md mx-6 relative group" role="search">
            <label htmlFor="navbar-search-input" className="sr-only">Search talent, skills, or handmade products</label>
            <Search className="absolute left-4 top-3.5 h-4 w-4 text-gray-400 group-focus-within:text-cyan-400 transition-colors" aria-hidden="true" />
            <input
              id="navbar-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search talent, skills, handmade products..."
              className="w-full pl-11 pr-4 py-2.5 bg-gray-100/80 dark:bg-[#111827]/90 border border-gray-200 dark:border-white/[0.08] rounded-full text-xs font-medium text-gray-800 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-cyan-400/50 transition-all shadow-inner group-hover:border-purple-500/30"
            />
          </form>
          
          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center space-x-1" aria-label="Primary">
            {navLinks.map((link) => (
              <Link 
                key={link.path}
                to={link.path} 
                aria-current={isActive(link.path) ? 'page' : undefined}
                className={`relative px-4 py-2 text-sm font-semibold rounded-full transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 ${
                  isActive(link.path) 
                    ? 'text-purple-600 dark:text-cyan-400 font-bold' 
                    : 'text-gray-600 dark:text-gray-300 hover:text-purple-600 dark:hover:text-white hover:bg-gray-100/50 dark:hover:bg-white/[0.04]'
                }`}
              >
                {link.label}
                {isActive(link.path) && (
                  <motion.div 
                    layoutId="navbar-indicator"
                    className="absolute bottom-0 left-4 right-4 h-[2px] bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] rounded-full glow-purple"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </Link>
            ))}
          </nav>

          {/* Right Action Icons & Auth Section */}
          <div className="flex items-center space-x-3 sm:space-x-4">
            
            {/* Dark Mode Toggle */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={toggleDarkMode}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-pressed={darkMode}
              className="p-2.5 bg-gray-100/80 dark:bg-[#111827] border border-gray-200 dark:border-white/[0.08] text-gray-700 dark:text-amber-400 hover:border-purple-500/50 rounded-full transition-all shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#050816]"
              title="Toggle Theme"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" aria-hidden="true" /> : <Moon className="w-4 h-4 text-purple-600" aria-hidden="true" />}
            </motion.button>

            {/* Shopping Cart Icon */}
            <Link 
              to="/cart" 
              aria-label={totalCartItems > 0 ? `Shopping cart, ${totalCartItems} item${totalCartItems === 1 ? '' : 's'}` : 'Shopping cart, empty'}
              className="relative p-2.5 bg-gray-100/80 dark:bg-[#111827] border border-gray-200 dark:border-white/[0.08] hover:border-cyan-500/50 text-gray-700 dark:text-gray-300 hover:text-cyan-400 rounded-full transition-all shadow-sm group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#050816]"
            >
              <ShoppingBag className="w-4 h-4 group-hover:scale-110 transition-transform" aria-hidden="true" />
              {totalCartItems > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-gradient-to-r from-purple-600 to-cyan-500 text-[9px] font-black text-white shadow-md" aria-hidden="true">
                  {totalCartItems > 9 ? '9+' : totalCartItems}
                </span>
              )}
            </Link>

            {/* Wishlist */}
            <Link 
              to="/dashboard/wishlist" 
              aria-label="Wishlist"
              className="relative p-2.5 bg-gray-100/80 dark:bg-[#111827] border border-gray-200 dark:border-white/[0.08] hover:border-purple-500/50 text-gray-700 dark:text-gray-300 hover:text-purple-400 rounded-full transition-all shadow-sm hidden sm:flex group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#050816]"
            >
              <Heart className="w-4 h-4 group-hover:scale-110 transition-transform" aria-hidden="true" />
            </Link>

            {/* Notifications */}
            <Link 
              to="/dashboard/notifications" 
              aria-label="Notifications"
              className="relative p-2.5 bg-gray-100/80 dark:bg-[#111827] border border-gray-200 dark:border-white/[0.08] hover:border-amber-500/50 text-gray-700 dark:text-gray-300 hover:text-amber-400 rounded-full transition-all shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#050816]"
            >
              <Bell className="w-4 h-4" aria-hidden="true" />
              <span className="absolute top-0.5 right-0.5 h-2 w-2 rounded-full bg-amber-500 animate-ping" aria-hidden="true" />
              <span className="absolute top-0.5 right-0.5 h-2 w-2 rounded-full bg-amber-500" aria-hidden="true" />
            </Link>

            {/* Profile / Auth Section */}
            <div className="relative pl-2 sm:pl-3 border-l border-gray-200 dark:border-white/[0.08]" ref={dropdownRef}>
              {!user ? (
                <div className="flex items-center gap-2.5">
                  <Link 
                    to="/login" 
                    className="px-4 py-2 text-xs font-bold text-gray-700 dark:text-gray-200 hover:text-purple-600 dark:hover:text-cyan-400 transition-colors rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#050816]"
                  >
                    Log In
                  </Link>
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Link 
                      to="/register" 
                      className="px-5 py-2.5 text-xs font-extrabold text-white bg-gradient-to-r from-[#7C3AED] via-[#6366F1] to-[#06B6D4] rounded-full shadow-lg shadow-purple-500/25 hover:shadow-cyan-500/30 transition-all flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#050816]"
                    >
                      <Sparkles className="w-3.5 h-3.5" aria-hidden="true" /> Sign Up
                    </Link>
                  </motion.div>
                </div>
              ) : (
                <>
                  <button 
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                    aria-haspopup="menu"
                    aria-expanded={dropdownOpen}
                    aria-label={`Account menu for ${user.fullName}`}
                    className="flex items-center space-x-2.5 text-gray-800 dark:text-gray-200 hover:text-purple-600 dark:hover:text-cyan-400 group rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#050816]"
                  >
                    <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-purple-600 via-indigo-500 to-cyan-400 p-[2px] shadow-md group-hover:glow-purple transition-all">
                      <div className="w-full h-full bg-white dark:bg-[#050816] rounded-full flex items-center justify-center font-black text-xs text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-cyan-400">
                        {user.fullName.charAt(0)}
                      </div>
                    </div>
                    <span className="text-xs font-extrabold hidden xl:block tracking-tight">{user.fullName.split(' ')[0]}</span>
                    <ChevronDown className={`h-3.5 w-3.5 text-gray-400 transition-transform duration-200 ${dropdownOpen ? 'rotate-180 text-cyan-400' : ''}`} aria-hidden="true" />
                  </button>

                  <AnimatePresence>
                    {dropdownOpen && (
                      <motion.div 
                        role="menu"
                        aria-label="Account menu"
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 mt-4 w-56 bg-white dark:bg-[#111827] border border-gray-200 dark:border-white/[0.08] rounded-2xl shadow-2xl py-2 z-50 backdrop-blur-xl"
                      >
                        <div className="px-4 py-2.5 border-b border-gray-100 dark:border-white/[0.08] mb-1">
                          <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Signed in as</p>
                          <p className="text-xs font-black text-gray-900 dark:text-white truncate">{user.fullName}</p>
                        </div>
                        <Link 
                          to="/dashboard" 
                          role="menuitem"
                          className="flex items-center px-4 py-2.5 text-xs font-bold text-gray-700 dark:text-gray-200 hover:bg-purple-50 dark:hover:bg-purple-500/10 hover:text-purple-600 dark:hover:text-cyan-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 focus-visible:ring-inset"
                          onClick={() => setDropdownOpen(false)}
                        >
                          <LayoutDashboard className="h-4 w-4 mr-2.5 text-purple-500" aria-hidden="true" /> Dashboard
                        </Link>
                        <Link 
                          to="/dashboard/profile" 
                          role="menuitem"
                          className="flex items-center px-4 py-2.5 text-xs font-bold text-gray-700 dark:text-gray-200 hover:bg-purple-50 dark:hover:bg-purple-500/10 hover:text-purple-600 dark:hover:text-cyan-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 focus-visible:ring-inset"
                          onClick={() => setDropdownOpen(false)}
                        >
                          <User className="h-4 w-4 mr-2.5 text-cyan-500" aria-hidden="true" /> My Profile
                        </Link>
                        <div className="border-t border-gray-100 dark:border-white/[0.08] my-1" />
                        <button 
                          onClick={handleLogout}
                          role="menuitem"
                          className="flex items-center w-full text-left px-4 py-2.5 text-xs font-bold text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-inset"
                        >
                          <LogOut className="h-4 w-4 mr-2.5" aria-hidden="true" /> Log Out
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </>
              )}
            </div>

            {/* Mobile Menu Button */}
            <div className="flex items-center lg:hidden pl-1">
              <button
                onClick={() => setIsOpen(!isOpen)}
                aria-label={isOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={isOpen}
                aria-controls="mobile-nav-drawer"
                className="p-2.5 rounded-full bg-gray-100 dark:bg-[#111827] border border-gray-200 dark:border-white/[0.08] text-gray-600 dark:text-gray-400 hover:text-cyan-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#050816]"
              >
                {isOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            id="mobile-nav-drawer"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-white/95 dark:bg-[#050816]/95 border-t border-gray-200 dark:border-white/[0.08] px-6 py-6 space-y-3 backdrop-blur-2xl"
          >
            <form onSubmit={handleSearchSubmit} className="mb-4 relative" role="search">
              <label htmlFor="mobile-search-input" className="sr-only">Search talent, skills, or products</label>
              <Search className="absolute left-4 top-3 h-4 w-4 text-gray-400" aria-hidden="true" />
              <input
                id="mobile-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search talent, skills, products..."
                className="w-full pl-11 pr-4 py-2.5 bg-gray-100 dark:bg-[#111827] border border-gray-200 dark:border-white/[0.08] rounded-full text-xs font-medium text-gray-800 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
              />
            </form>
            {navLinks.map((link, idx) => (
              <motion.div
                key={link.path}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.25, delay: idx * 0.05 }}
              >
                <Link 
                  to={link.path} 
                  aria-current={isActive(link.path) ? 'page' : undefined}
                  className={`block px-4 py-3 rounded-2xl text-sm font-extrabold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 ${
                    isActive(link.path) 
                      ? 'bg-gradient-to-r from-purple-600/20 to-cyan-500/20 text-purple-600 dark:text-cyan-400 border border-purple-500/30' 
                      : 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#111827]'
                  }`}
                  onClick={() => setIsOpen(false)}
                >
                  {link.label}
                </Link>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
