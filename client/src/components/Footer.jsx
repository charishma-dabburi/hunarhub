import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, Globe, MessageSquare, Send, Heart, Sparkles, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import Logo from './Logo';

const Footer = () => {
  return (
    <footer className="bg-[#050816] text-white relative overflow-hidden border-t border-white/[0.08] mt-auto">
      
      {/* Animated Gradient Top Divider */}
      <div className="h-1 w-full bg-gradient-to-r from-[#7C3AED] via-[#06B6D4] to-[#F59E0B]" />

      {/* Subtle Background Mesh / Noise */}
      <div className="absolute inset-0 bg-mesh-dark opacity-50 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 mb-16">
          
          {/* Brand & About Column (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            <Logo className="w-11 h-11" textClassName="text-2xl" />
            <p className="text-gray-400 text-sm leading-relaxed max-w-sm">
              Empowering India's local micro-entrepreneurs by providing a next-generation digital marketplace. Bridging traditional heritage craftsmanship with modern global consumers.
            </p>
            
            {/* Glowing Social Icons */}
            <div className="flex items-center space-x-3 pt-2">
              {[
                { icon: Globe, label: 'Platform Website', href: '#' },
                { icon: MessageSquare, label: 'Community Forum', href: '#' },
                { icon: Mail, label: 'Direct Support', href: 'mailto:hello@hunarhub.in' },
                { icon: Phone, label: 'Helpline', href: 'tel:+919876543210' }
              ].map((social, idx) => {
                const Icon = social.icon;
                return (
                  <motion.a
                    key={idx}
                    href={social.href}
                    whileHover={{ scale: 1.1, y: -3 }}
                    whileTap={{ scale: 0.95 }}
                    className="w-10 h-10 rounded-full bg-[#111827] border border-white/[0.08] flex items-center justify-center text-gray-400 hover:text-cyan-400 hover:border-cyan-500/50 hover:shadow-lg hover:shadow-cyan-500/20 transition-all"
                    title={social.label}
                  >
                    <Icon className="w-4 h-4" />
                  </motion.a>
                );
              })}
            </div>
          </div>

          {/* Quick Links Column (2 cols) */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-xs font-extrabold uppercase tracking-widest text-amber-400 flex items-center gap-1.5" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
              <Sparkles className="w-3.5 h-3.5" /> Platform
            </h4>
            <ul className="space-y-2.5 font-medium text-sm">
              <li><Link to="/about" className="text-gray-400 hover:text-cyan-400 transition-colors flex items-center gap-1.5 group"><ArrowRight className="w-3 h-3 opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-0 transition-all text-purple-400" /> About Us</Link></li>
              <li><Link to="/marketplace" className="text-gray-400 hover:text-cyan-400 transition-colors flex items-center gap-1.5 group"><ArrowRight className="w-3 h-3 opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-0 transition-all text-purple-400" /> Marketplace</Link></li>
              <li><Link to="/services" className="text-gray-400 hover:text-cyan-400 transition-colors flex items-center gap-1.5 group"><ArrowRight className="w-3 h-3 opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-0 transition-all text-purple-400" /> Services</Link></li>
              <li><Link to="/entrepreneurs" className="text-gray-400 hover:text-cyan-400 transition-colors flex items-center gap-1.5 group"><ArrowRight className="w-3 h-3 opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-0 transition-all text-purple-400" /> Artisans</Link></li>
              <li><Link to="/faq" className="text-gray-400 hover:text-cyan-400 transition-colors flex items-center gap-1.5 group"><ArrowRight className="w-3 h-3 opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-0 transition-all text-purple-400" /> FAQ</Link></li>
            </ul>
          </div>

          {/* Categories Column (2 cols) */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-xs font-extrabold uppercase tracking-widest text-cyan-400" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
              Categories
            </h4>
            <ul className="space-y-2.5 font-medium text-sm">
              <li><Link to="/categories?filter=Artisan" className="text-gray-400 hover:text-white transition-colors">Handicrafts & Art</Link></li>
              <li><Link to="/categories?filter=Tailor" className="text-gray-400 hover:text-white transition-colors">Bespoke Tailoring</Link></li>
              <li><Link to="/categories?filter=Potter" className="text-gray-400 hover:text-white transition-colors">Pottery & Ceramics</Link></li>
              <li><Link to="/categories?filter=Cobbler" className="text-gray-400 hover:text-white transition-colors">Leather & Footwear</Link></li>
              <li><Link to="/categories?filter=SmallVendor" className="text-gray-400 hover:text-white transition-colors">Organic Produce</Link></li>
              <li><Link to="/categories?filter=Carpenter" className="text-gray-400 hover:text-white transition-colors">Custom Woodwork</Link></li>
            </ul>
          </div>

          {/* Newsletter Column (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
            <h4 className="text-xs font-extrabold uppercase tracking-widest text-purple-400" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
              Stay Connected
            </h4>
            <p className="text-gray-400 text-sm leading-relaxed">
              Subscribe to our startup newsletter for curated artisan drops, regional craft stories, and platform updates.
            </p>
            <form className="relative mt-2" onSubmit={(e) => e.preventDefault()}>
              <input 
                type="email" 
                placeholder="Enter your professional email..." 
                className="w-full pl-4 pr-32 py-3 bg-[#111827] border border-white/[0.08] rounded-full text-xs text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400/50 focus:ring-1 focus:ring-cyan-400 transition-all"
                required
              />
              <motion.button 
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                type="submit" 
                className="absolute right-1.5 top-1.5 bottom-1.5 px-5 bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] hover:opacity-95 text-white rounded-full text-xs font-bold transition-all shadow-md shadow-purple-500/20 flex items-center gap-1.5"
              >
                <span>Join</span>
                <Send className="w-3 h-3" />
              </motion.button>
            </form>
            
            <div className="pt-4 space-y-2 border-t border-white/[0.06]">
              <div className="flex items-center text-gray-400 text-xs">
                <Mail className="h-4 w-4 mr-2.5 text-purple-400" /> hello@hunarhub.in
              </div>
              <div className="flex items-center text-gray-400 text-xs">
                <MapPin className="h-4 w-4 mr-2.5 text-cyan-400" /> Bangalore • Delhi • Mumbai • Ahmedabad
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="border-t border-white/[0.08] pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-gray-500">
          <p className="flex items-center gap-1">
            &copy; {new Date().getFullYear()} HunarHub Technologies Pvt. Ltd. Crafted with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 inline" /> for India's Micro-Entrepreneurs.
          </p>
          <div className="flex space-x-6 font-medium">
            <Link to="/about" className="hover:text-cyan-400 transition-colors">Privacy Policy</Link>
            <Link to="/about" className="hover:text-cyan-400 transition-colors">Terms of Service</Link>
            <Link to="/about" className="hover:text-cyan-400 transition-colors">Security</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
