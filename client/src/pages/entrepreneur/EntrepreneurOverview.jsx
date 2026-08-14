import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../../lib/api';
import { StatCard, Spinner, Alert, Button, StarRating } from '../../components/ui';
import { ShoppingBag, Package, IndianRupee, Star, Briefcase, PlusCircle, Clock, CheckCircle } from 'lucide-react';

const inr = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

export default function EntrepreneurOverview({ user }) {
  const [loading, setLoading] = useState(true);
  const [profileMissing, setProfileMissing] = useState(false);
  const [data, setData] = useState({ products: [], orders: [], requests: [], reviews: [] });

  useEffect(() => {
    let active = true;
    (async () => {
      const results = { products: [], orders: [], requests: [], reviews: [] };

      // Own profile (also gives the entrepreneur id used to load reviews).
      let profileId = null;
      try {
        const { data: profile } = await api.get('/api/entrepreneurs/me/profile');
        profileId = profile?._id || null;
      } catch (err) {
        if (err.response?.data?.code === 'NO_PROFILE') setProfileMissing(true);
      }

      const [prod, ords, reqs] = await Promise.allSettled([
        api.get('/api/products'),
        api.get('/api/orders/entrepreneur'),
        api.get('/api/services'),
      ]);
      if (prod.status === 'fulfilled') {
        results.products = (prod.value.data || []).filter(
          (p) => p.entrepreneur?.user?._id === user._id || p.entrepreneur?.user === user._id
        );
      }
      if (ords.status === 'fulfilled') results.orders = ords.value.data || [];
      if (reqs.status === 'fulfilled') results.requests = reqs.value.data || [];

      if (profileId) {
        try {
          const { data: revs } = await api.get(`/api/reviews/${profileId}`);
          results.reviews = revs || [];
        } catch { /* ignore */ }
      }

      if (active) { setData(results); setLoading(false); }
    })();
    return () => { active = false; };
  }, [user._id]);

  if (loading) return <Spinner fullScreen />;

  const { products, orders, requests, reviews } = data;
  const revenue = orders.filter((o) => o.status === 'Delivered' || o.isDelivered).reduce((s, o) => s + (o.totalPrice || 0), 0);
  const pending = requests.filter((r) => r.status === 'Pending');
  const avgRating = reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : '—';

  // Recent activity: newest orders + requests merged.
  const activity = [
    ...orders.slice(0, 5).map((o) => ({ type: 'order', at: o.createdAt, text: `Order ${o._id.slice(-6)} — ${o.status}`, amount: o.totalPrice })),
    ...requests.slice(0, 5).map((r) => ({ type: 'request', at: r.createdAt, text: `Service request — ${r.status}`, who: r.customer?.fullName })),
  ].sort((a, b) => new Date(b.at || 0) - new Date(a.at || 0)).slice(0, 6);

  return (
    <div className="py-6 space-y-8">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass-panel rounded-3xl p-8">
        <h1 className="text-3xl font-bold text-white">Welcome back, {user.fullName?.split(' ')[0]} 👋</h1>
        <p className="text-sm text-slate-400 mt-2">Here's how your business is doing on HunarHub.</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link to="/dashboard/products/add"><Button icon={PlusCircle} size="sm">Add Product</Button></Link>
          <Link to="/dashboard/business-profile"><Button icon={Briefcase} size="sm" variant="secondary">Edit Business Profile</Button></Link>
        </div>
      </motion.div>

      {profileMissing && (
        <Alert variant="info" message="You haven't set up your business profile yet. Add it so customers can find and book you." />
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard label="Active Products" value={products.length} icon={ShoppingBag} color="cyan" trend="Listed in the marketplace" />
        <StatCard label="Orders" value={orders.length} icon={Package} color="purple" trend={`${orders.filter((o) => o.status === 'Delivered').length} delivered`} />
        <StatCard label="Revenue" value={inr(revenue)} icon={IndianRupee} color="emerald" trend="From delivered orders" />
        <StatCard label="Avg. Rating" value={avgRating} icon={Star} color="amber" trend={`${reviews.length} reviews`} />
        <StatCard label="Pending Requests" value={pending.length} icon={Clock} color="rose" trend="Awaiting your response" />
        <StatCard label="Total Reviews" value={reviews.length} icon={CheckCircle} color="purple" trend="From verified buyers" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent activity */}
        <div className="glass-panel rounded-2xl p-6">
          <h3 className="text-lg font-bold text-white mb-4">Recent Activity</h3>
          {activity.length === 0 ? (
            <p className="text-sm text-slate-400">No recent activity yet.</p>
          ) : (
            <ul className="space-y-3">
              {activity.map((a, i) => (
                <li key={i} className="flex items-center justify-between text-sm border-b border-white/[0.06] pb-2 last:border-0">
                  <div className="flex items-center gap-2 text-slate-300">
                    {a.type === 'order' ? <Package className="w-4 h-4 text-purple-400" /> : <Briefcase className="w-4 h-4 text-cyan-400" />}
                    <span>{a.text}{a.who ? ` · ${a.who}` : ''}</span>
                  </div>
                  <span className="text-xs text-slate-500">{a.amount ? inr(a.amount) : (a.at ? new Date(a.at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '')}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Pending requests + latest reviews */}
        <div className="glass-panel rounded-2xl p-6">
          <h3 className="text-lg font-bold text-white mb-4">Pending Requests</h3>
          {pending.length === 0 ? (
            <p className="text-sm text-slate-400 mb-6">No pending service requests.</p>
          ) : (
            <ul className="space-y-2 mb-6">
              {pending.slice(0, 4).map((r) => (
                <li key={r._id} className="text-sm text-slate-300 flex items-center justify-between">
                  <span className="truncate">{r.details}</span>
                  <Link to="/dashboard/manage-services" className="text-xs text-purple-400 font-semibold shrink-0 ml-2">Review →</Link>
                </li>
              ))}
            </ul>
          )}
          <h3 className="text-lg font-bold text-white mb-3">Latest Reviews</h3>
          {reviews.length === 0 ? (
            <p className="text-sm text-slate-400">No reviews yet.</p>
          ) : (
            <ul className="space-y-3">
              {reviews.slice(0, 3).map((r) => (
                <li key={r._id} className="text-sm">
                  <div className="flex items-center gap-2"><StarRating value={r.rating} size="sm" /><span className="text-slate-400 text-xs">{r.user?.fullName}</span></div>
                  <p className="text-slate-300 mt-1">{r.comment}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
