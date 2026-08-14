import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../../lib/api';
import { formatCurrency } from '../../lib/format';
import { StatCard, Spinner, StarRating } from '../../components/ui';
import { BarChartCard } from '../../components/charts/Charts';
import { ShoppingBag, IndianRupee, Heart, Calendar, Eye, Store, ArrowRight } from 'lucide-react';

const RECENT_KEY = 'hunarhub_recent';
const readRecent = () => { try { return JSON.parse(localStorage.getItem(RECENT_KEY) || '[]'); } catch { return []; } };

export default function CustomerOverview({ user }) {
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState([]);
  const [services, setServices] = useState([]);
  const [saved, setSaved] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const recent = readRecent();

  useEffect(() => {
    (async () => {
      const [o, s, sv, p] = await Promise.allSettled([
        api.get('/api/orders/myorders'),
        api.get('/api/services'),
        api.get('/api/auth/saved-entrepreneurs'),
        api.get('/api/products'),
      ]);
      if (o.status === 'fulfilled') setOrders(o.value.data || []);
      if (s.status === 'fulfilled') setServices(s.value.data || []);
      if (sv.status === 'fulfilled') setSaved(sv.value.data || []);
      if (p.status === 'fulfilled') {
        const list = (p.value.data || []).slice().sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0));
        setRecommended(list.slice(0, 6));
      }
      setLoading(false);
    })();
  }, []);

  const unsave = async (id) => {
    try { const { data } = await api.post(`/api/auth/saved-entrepreneurs/${id}`); setSaved(data || []); } catch { /* ignore */ }
  };

  if (loading) return <Spinner fullScreen />;

  const spending = orders.filter((o) => o.status !== 'Cancelled').reduce((s, o) => s + (o.totalPrice || 0), 0);
  const months = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) { const d = new Date(now.getFullYear(), now.getMonth() - i, 1); months.push({ key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`, label: d.toLocaleString('en-IN', { month: 'short' }) }); }
  const byMonth = {};
  orders.forEach((o) => { const d = new Date(o.createdAt); const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; byMonth[k] = (byMonth[k] || 0) + 1; });
  const chart = months.map((m) => ({ month: m.label, orders: byMonth[m.key] || 0 }));

  return (
    <div className="py-6 space-y-8">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass-panel rounded-3xl p-8">
        <h1 className="text-3xl font-bold text-white">Hello, {user.fullName?.split(' ')[0]} 👋</h1>
        <p className="text-sm text-slate-400 mt-2">Here's a snapshot of your HunarHub activity.</p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Orders" value={orders.length} icon={ShoppingBag} color="purple" trend={`${orders.filter((o) => o.status === 'Delivered').length} delivered`} />
        <StatCard label="Total Spending" value={formatCurrency(spending)} icon={IndianRupee} color="emerald" />
        <StatCard label="Saved Artisans" value={saved.length} icon={Heart} color="rose" />
        <StatCard label="Bookings" value={services.length} icon={Calendar} color="cyan" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-panel rounded-2xl p-6">
          <h3 className="text-lg font-bold text-white mb-4">Orders (last 6 months)</h3>
          <BarChartCard data={chart} xKey="month" barKey="orders" label="Orders" />
        </div>

        {/* Recently booked */}
        <div className="glass-panel rounded-2xl p-6">
          <h3 className="text-lg font-bold text-white mb-4">Recently Booked Services</h3>
          {services.length === 0 ? <p className="text-sm text-slate-400">No bookings yet.</p> : (
            <ul className="space-y-2">
              {services.slice(0, 5).map((s) => (
                <li key={s._id} className="flex items-center justify-between text-sm border-b border-white/[0.06] pb-2 last:border-0">
                  <span className="text-slate-300 truncate">{s.entrepreneur?.businessName || 'Artisan'} — {s.details}</span>
                  <span className="text-xs text-slate-500 shrink-0 ml-2">{s.status}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Recently viewed */}
      {recent.length > 0 && (
        <div>
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2"><Eye className="w-5 h-5 text-purple-400" /> Recently Viewed</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {recent.map((p) => (
              <Link key={p._id} to={`/product/${p._id}`} className="glass-panel rounded-xl p-3 hover:border-purple-500/40 transition-all">
                <img src={p.image || 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=200'} alt={p.name} className="w-full h-24 object-cover rounded-lg mb-2" />
                <p className="text-xs font-semibold text-white truncate">{p.name}</p>
                <p className="text-xs text-purple-300">{formatCurrency(p.price)}</p>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Saved entrepreneurs */}
      <div>
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2"><Store className="w-5 h-5 text-cyan-400" /> Saved Artisans</h3>
        {saved.length === 0 ? (
          <div className="glass-panel rounded-2xl p-6 text-sm text-slate-400">You haven't saved any artisans yet. Visit an artisan's profile and tap “Save”.</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {saved.map((e) => (
              <div key={e._id} className="glass-panel rounded-xl p-4 flex items-center justify-between">
                <div className="min-w-0">
                  <Link to={`/entrepreneur/${e._id}`} className="font-bold text-white text-sm hover:text-cyan-400 truncate block">{e.businessName}</Link>
                  <p className="text-xs text-slate-400 truncate">{e.profession} · {e.location}</p>
                </div>
                <button onClick={() => unsave(e._id)} className="text-rose-400 hover:text-rose-300 p-1 shrink-0" title="Remove"><Heart className="w-4 h-4 fill-current" /></button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recommended */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-white">Recommended For You</h3>
          <Link to="/marketplace" className="text-xs font-bold text-purple-400 flex items-center gap-1">Browse all <ArrowRight className="w-3 h-3" /></Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {recommended.map((p) => (
            <Link key={p._id} to={`/product/${p._id}`} className="glass-panel rounded-xl p-3 hover:border-purple-500/40 transition-all">
              <img src={p.images?.[0] || 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=200'} alt={p.name} className="w-full h-24 object-cover rounded-lg mb-2" />
              <p className="text-xs font-semibold text-white truncate">{p.name}</p>
              <div className="flex items-center justify-between mt-1">
                <span className="text-xs text-purple-300">{formatCurrency(p.price)}</span>
                <span className="flex items-center gap-0.5 text-[10px] text-amber-400"><StarRating value={p.averageRating || 0} size="sm" /></span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
