import React, { useState, useEffect } from 'react';
import api from '../../lib/api';
import { formatCurrency } from '../../lib/format';
import { LineChartCard, BarChartCard } from '../../components/charts/Charts';
import {
  Users, CheckCircle, XCircle, Trash2, ShieldCheck, ShieldOff, AlertCircle,
  Package, Star, Store, ShoppingBag, IndianRupee, Clock, Flag,
} from 'lucide-react';

const Loading = ({ label = 'Loading…' }) => <div className="text-gray-500 py-8 text-center">{label}</div>;
const Card = ({ children, className = '' }) => (
  <div className={`bg-white shadow rounded-xl p-6 border border-gray-100 ${className}`}>{children}</div>
);
const Banner = ({ msg, onClose }) =>
  msg ? (
    <div className={`p-3 rounded-lg mb-4 text-sm flex justify-between items-center ${msg.type === 'error' ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-700'}`}>
      <span>{msg.text}</span>
      {onClose && <button onClick={onClose} className="opacity-60 hover:opacity-100">×</button>}
    </div>
  ) : null;

/* ------------------------------- Overview -------------------------------- */
const AdminOverview = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/admin/overview').then(({ data }) => setData(data)).catch(() => setData(null)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading />;
  if (!data) return <Card><Banner msg={{ type: 'error', text: 'Could not load overview.' }} /></Card>;

  const stats = [
    { label: 'Total Users', value: data.totalUsers, icon: Users, color: 'text-indigo-600 bg-indigo-50' },
    { label: 'Entrepreneurs', value: data.totalEntrepreneurs, icon: Store, color: 'text-purple-600 bg-purple-50' },
    { label: 'Products', value: data.totalProducts, icon: Package, color: 'text-cyan-600 bg-cyan-50' },
    { label: 'Orders', value: data.totalOrders, icon: ShoppingBag, color: 'text-emerald-600 bg-emerald-50' },
    { label: 'Revenue', value: formatCurrency(data.revenue), icon: IndianRupee, color: 'text-amber-600 bg-amber-50' },
    { label: 'Pending Approvals', value: data.pendingApprovals, icon: Clock, color: 'text-rose-600 bg-rose-50' },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Admin Overview</h2>
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="bg-white shadow rounded-xl p-5 border border-gray-100">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${s.color}`}><s.icon className="w-5 h-5" /></div>
            <div className="text-2xl font-extrabold text-gray-900">{s.value}</div>
            <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h3 className="font-bold text-gray-900 mb-4">Revenue (last 6 months)</h3>
          <LineChartCard data={data.growth} xKey="month" lineKey="revenue" label="₹" />
        </Card>
        <Card>
          <h3 className="font-bold text-gray-900 mb-4">New Registrations</h3>
          <BarChartCard data={data.growth} xKey="month" barKey="registrations" label="Users" />
        </Card>
      </div>

      <Card>
        <h3 className="font-bold text-gray-900 mb-4">Recent Activity</h3>
        <ul className="space-y-2">
          {data.activity.map((a, i) => (
            <li key={i} className="flex justify-between text-sm border-b border-gray-100 pb-2 last:border-0">
              <span className="text-gray-700">{a.text}</span>
              <span className="text-gray-400 text-xs">{a.amount ? formatCurrency(a.amount) : new Date(a.at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
};

/* ---------------------------- User Management ---------------------------- */
const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState(null);

  const load = () => api.get('/api/admin/users').then(({ data }) => setUsers(data || [])).catch(() => setUsers([])).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const suspend = async (id) => {
    try { const { data } = await api.put(`/api/admin/users/${id}/suspend`); setUsers((p) => p.map((u) => (u._id === id ? { ...u, isSuspended: data.isSuspended } : u))); }
    catch (e) { setMsg({ type: 'error', text: e.friendlyMessage }); }
  };
  const remove = async (id) => {
    if (!window.confirm('Delete this user permanently?')) return;
    try { await api.delete(`/api/admin/users/${id}`); setUsers((p) => p.filter((u) => u._id !== id)); }
    catch (e) { setMsg({ type: 'error', text: e.friendlyMessage }); }
  };

  if (loading) return <Loading />;
  return (
    <Card>
      <h2 className="text-2xl font-bold mb-6 text-gray-900">User Management</h2>
      <Banner msg={msg} onClose={() => setMsg(null)} />
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead><tr className="border-b bg-gray-50 text-gray-600 text-sm">
            <th className="py-3 px-4">Name</th><th className="py-3 px-4">Email</th><th className="py-3 px-4">Role</th><th className="py-3 px-4">Status</th><th className="py-3 px-4 text-right">Actions</th>
          </tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id} className="border-b hover:bg-gray-50">
                <td className="py-3 px-4 font-bold text-gray-800">{u.fullName}</td>
                <td className="py-3 px-4 text-gray-600">{u.email}</td>
                <td className="py-3 px-4"><span className="px-2.5 py-0.5 bg-indigo-100 text-indigo-800 rounded-full text-xs font-semibold">{u.role}</span></td>
                <td className="py-3 px-4">{u.isSuspended ? <span className="text-xs text-red-600 font-bold">Suspended</span> : <span className="text-xs text-emerald-600 font-bold">Active</span>}</td>
                <td className="py-3 px-4 text-right whitespace-nowrap">
                  {u.role !== 'Admin' && (
                    <>
                      <button onClick={() => suspend(u._id)} title={u.isSuspended ? 'Reactivate' : 'Suspend'} className="text-amber-500 hover:text-amber-700 p-1 mr-1">
                        {u.isSuspended ? <ShieldCheck className="w-4 h-4" /> : <ShieldOff className="w-4 h-4" />}
                      </button>
                      <button onClick={() => remove(u._id)} className="text-red-500 hover:text-red-700 p-1"><Trash2 className="w-4 h-4" /></button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
};

/* ----------------------------- Verification ------------------------------ */
const Verification = () => {
  const [ents, setEnts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState(null);

  const load = () => api.get('/api/admin/entrepreneurs').then(({ data }) => setEnts(data || [])).catch(() => setEnts([])).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const approve = async (id) => {
    try { await api.put(`/api/admin/entrepreneurs/${id}/approve`); setEnts((p) => p.map((e) => (e._id === id ? { ...e, user: { ...e.user, isApproved: true } } : e))); setMsg({ type: 'success', text: 'Entrepreneur approved.' }); }
    catch (e) { setMsg({ type: 'error', text: e.friendlyMessage }); }
  };

  if (loading) return <Loading />;
  const pending = ents.filter((e) => !e.user?.isApproved);
  return (
    <Card>
      <h2 className="text-2xl font-bold mb-6 text-gray-900">Entrepreneur Verification</h2>
      <Banner msg={msg} onClose={() => setMsg(null)} />
      {pending.length === 0 ? (
        <div className="text-gray-500 py-12 text-center border-2 border-dashed rounded-lg">No pending verification requests.</div>
      ) : (
        <div className="space-y-4">
          {pending.map((e) => (
            <div key={e._id} className="border border-gray-200 bg-gray-50 rounded-xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h4 className="font-bold text-gray-900">{e.businessName}</h4>
                <p className="text-sm text-gray-500">{e.user?.fullName} · {e.location || 'India'} · {e.profession}</p>
              </div>
              <button onClick={() => approve(e._id)} className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-1.5 rounded-lg font-bold text-sm flex items-center shadow"><CheckCircle className="w-4 h-4 mr-1" /> Approve</button>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};

/* --------------------------- Product Moderation -------------------------- */
const ProductModeration = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState(null);

  useEffect(() => { api.get('/api/products').then(({ data }) => setProducts(data || [])).catch(() => setProducts([])).finally(() => setLoading(false)); }, []);

  const remove = async (id) => {
    if (!window.confirm('Delete this listing?')) return;
    try { await api.delete(`/api/products/${id}`); setProducts((p) => p.filter((x) => x._id !== id)); }
    catch (e) { setMsg({ type: 'error', text: e.friendlyMessage }); }
  };

  if (loading) return <Loading />;
  return (
    <Card>
      <h2 className="text-2xl font-bold mb-6 text-gray-900">Manage Products</h2>
      <Banner msg={msg} onClose={() => setMsg(null)} />
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead><tr className="border-b bg-gray-50 text-gray-600 text-sm"><th className="py-3 px-4">Product</th><th className="py-3 px-4">Seller</th><th className="py-3 px-4">Price</th><th className="py-3 px-4 text-right">Actions</th></tr></thead>
          <tbody>
            {products.slice(0, 100).map((p) => (
              <tr key={p._id} className="border-b hover:bg-gray-50">
                <td className="py-3 px-4 font-bold text-gray-800">{p.name}</td>
                <td className="py-3 px-4 text-gray-600 text-sm">{p.entrepreneur?.businessName || '—'}</td>
                <td className="py-3 px-4 font-semibold text-gray-700">{formatCurrency(p.price)}</td>
                <td className="py-3 px-4 text-right"><button onClick={() => remove(p._id)} className="text-red-500 hover:text-red-700 p-1"><Trash2 className="w-4 h-4" /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
};

/* ---------------------------- Manage Categories -------------------------- */
const ManageCategories = () => {
  const [cats, setCats] = useState([]);
  const [name, setName] = useState('');
  const [msg, setMsg] = useState(null);

  const load = () => api.get('/api/categories').then(({ data }) => setCats(data || [])).catch(() => setCats([]));
  useEffect(() => { load(); }, []);

  const add = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    try { const { data } = await api.post('/api/categories', { name: name.trim() }); setCats((p) => [...p, data]); setName(''); }
    catch (err) { setMsg({ type: 'error', text: err.friendlyMessage }); }
  };
  const remove = async (id) => {
    try { await api.delete(`/api/categories/${id}`); setCats((p) => p.filter((c) => c._id !== id)); }
    catch (err) { setMsg({ type: 'error', text: err.friendlyMessage }); }
  };

  return (
    <Card>
      <h2 className="text-2xl font-bold mb-6 text-gray-900">Manage Categories</h2>
      <Banner msg={msg} onClose={() => setMsg(null)} />
      <form onSubmit={add} className="flex gap-3 mb-6 max-w-md">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="New category name…" className="border border-gray-200 rounded-lg px-3 py-2 flex-grow text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
        <button type="submit" className="bg-primary text-white font-bold px-4 py-2 rounded-lg text-sm shadow hover:opacity-90">Add</button>
      </form>
      <div className="flex flex-wrap gap-2">
        {cats.map((c) => (
          <span key={c._id} className="px-3 py-1.5 bg-gray-100 text-gray-800 rounded-lg text-sm font-semibold flex items-center border border-gray-200">
            {c.name}
            <button onClick={() => remove(c._id)} className="ml-2 text-gray-400 hover:text-red-500">×</button>
          </span>
        ))}
      </div>
    </Card>
  );
};

/* ---------------------------- Review Moderation -------------------------- */
const ReviewModeration = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState(null);

  const load = () => api.get('/api/admin/reviews').then(({ data }) => setReviews(data || [])).catch(() => setReviews([])).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const setStatus = async (id, status) => {
    try { const { data } = await api.put(`/api/admin/reviews/${id}/status`, { status }); setReviews((p) => p.map((r) => (r._id === id ? data : r))); }
    catch (e) { setMsg({ type: 'error', text: e.friendlyMessage }); }
  };
  const remove = async (id) => {
    if (!window.confirm('Delete this review?')) return;
    try { await api.delete(`/api/admin/reviews/${id}`); setReviews((p) => p.filter((r) => r._id !== id)); }
    catch (e) { setMsg({ type: 'error', text: e.friendlyMessage }); }
  };

  if (loading) return <Loading />;
  return (
    <Card>
      <h2 className="text-2xl font-bold mb-6 text-gray-900">Manage Reviews</h2>
      <Banner msg={msg} onClose={() => setMsg(null)} />
      {reviews.length === 0 ? <div className="text-gray-500 py-12 text-center border-2 border-dashed rounded-lg">No reviews.</div> : (
        <div className="space-y-3">
          {reviews.map((r) => (
            <div key={r._id} className={`border rounded-xl p-4 ${r.reported ? 'border-red-200 bg-red-50/40' : 'border-gray-200'}`}>
              <div className="flex justify-between items-start gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-amber-500 text-xs font-bold">{'★'.repeat(r.rating)}</span>
                    <span className="text-sm font-bold text-gray-800">{r.user?.fullName || 'User'}</span>
                    {r.reported && <span className="text-[10px] font-bold text-red-600 flex items-center gap-1"><Flag className="w-3 h-3" /> Reported</span>}
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">{r.status}</span>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">{r.comment}</p>
                  {r.reportReason && <p className="text-xs text-red-500 mt-1">Report: {r.reportReason}</p>}
                </div>
                <div className="flex gap-1 shrink-0">
                  {r.status !== 'Approved' && <button onClick={() => setStatus(r._id, 'Approved')} title="Approve" className="text-emerald-600 hover:text-emerald-800 p-1"><CheckCircle className="w-4 h-4" /></button>}
                  {r.status !== 'Rejected' && <button onClick={() => setStatus(r._id, 'Rejected')} title="Reject" className="text-amber-600 hover:text-amber-800 p-1"><XCircle className="w-4 h-4" /></button>}
                  <button onClick={() => remove(r._id)} title="Delete" className="text-red-500 hover:text-red-700 p-1"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};

/* -------------------------------- Reports -------------------------------- */
const Reports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState(null);

  const load = () => api.get('/api/admin/reports').then(({ data }) => setReports(data || [])).catch(() => setReports([])).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const resolve = async (id, status) => {
    try { const { data } = await api.put(`/api/admin/reports/${id}/resolve`, { status }); setReports((p) => p.map((r) => (r._id === id ? data : r))); }
    catch (e) { setMsg({ type: 'error', text: e.friendlyMessage }); }
  };

  if (loading) return <Loading />;
  return (
    <Card>
      <h2 className="text-2xl font-bold mb-6 text-gray-900">Reported Content & Complaints</h2>
      <Banner msg={msg} onClose={() => setMsg(null)} />
      {reports.length === 0 ? (
        <div className="p-5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-3">
          <ShieldCheck className="w-6 h-6 text-emerald-600" />
          <div><h4 className="font-bold text-emerald-900 text-sm">All clear</h4><p className="text-emerald-700 text-xs">No open reports or complaints.</p></div>
        </div>
      ) : (
        <div className="space-y-3">
          {reports.map((r) => (
            <div key={r._id} className="border border-gray-200 rounded-xl p-4 flex justify-between items-start gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-500" />
                  <span className="text-sm font-bold text-gray-800">{r.targetType} report</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">{r.status}</span>
                </div>
                <p className="text-sm text-gray-600 mt-1">{r.reason}</p>
                <p className="text-xs text-gray-400 mt-1">by {r.reporter?.fullName || 'user'}</p>
              </div>
              {r.status === 'Open' && (
                <div className="flex gap-2 shrink-0">
                  <button onClick={() => resolve(r._id, 'Resolved')} className="bg-emerald-500 hover:bg-emerald-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold">Resolve</button>
                  <button onClick={() => resolve(r._id, 'Dismissed')} className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-3 py-1.5 rounded-lg text-xs font-bold">Dismiss</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};

/* ------------------------------- Analytics ------------------------------- */
const Analytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { api.get('/api/admin/overview').then(({ data }) => setData(data)).catch(() => setData(null)).finally(() => setLoading(false)); }, []);
  if (loading) return <Loading />;
  if (!data) return <Card>Could not load analytics.</Card>;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Platform Analytics</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white shadow rounded-xl p-5 border border-gray-100"><div className="text-xs font-bold text-gray-400 uppercase">Users</div><div className="text-2xl font-extrabold text-gray-900 mt-1">{data.totalUsers}</div></div>
        <div className="bg-white shadow rounded-xl p-5 border border-gray-100"><div className="text-xs font-bold text-gray-400 uppercase">Revenue</div><div className="text-2xl font-extrabold text-gray-900 mt-1">{formatCurrency(data.revenue)}</div></div>
        <div className="bg-white shadow rounded-xl p-5 border border-gray-100"><div className="text-xs font-bold text-gray-400 uppercase">Products</div><div className="text-2xl font-extrabold text-gray-900 mt-1">{data.totalProducts}</div></div>
        <div className="bg-white shadow rounded-xl p-5 border border-gray-100"><div className="text-xs font-bold text-gray-400 uppercase">Entrepreneurs</div><div className="text-2xl font-extrabold text-gray-900 mt-1">{data.totalEntrepreneurs}</div></div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card><h3 className="font-bold text-gray-900 mb-4">Platform Revenue Growth</h3><LineChartCard data={data.growth} xKey="month" lineKey="revenue" label="₹" /></Card>
        <Card><h3 className="font-bold text-gray-900 mb-4">User Registrations</h3><BarChartCard data={data.growth} xKey="month" barKey="registrations" label="Users" /></Card>
      </div>
    </div>
  );
};

export { AdminOverview, UserManagement, Verification, ProductModeration, ManageCategories, ReviewModeration, Reports, Analytics };
