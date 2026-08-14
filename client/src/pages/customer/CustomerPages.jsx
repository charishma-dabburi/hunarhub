import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import { Package, Clock, CheckCircle, Trash2, Bell, User, Lock, ExternalLink } from 'lucide-react';

const CustomerOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const { data } = await axios.get('/api/orders/myorders', {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        setOrders(data || []);
      } catch (error) {
        // Fallback mock if empty or API failing
        setOrders([
          { _id: '101', createdAt: '2026-06-25', totalPrice: 55.00, isDelivered: true, isPaid: true, orderItems: [{ name: 'Handcrafted Clay Vase', qty: 1 }] },
          { _id: '102', createdAt: '2026-06-30', totalPrice: 120.00, isDelivered: false, isPaid: false, orderItems: [{ name: 'Custom Leather Bag', qty: 1 }] }
        ]);
      } finally {
        setLoading(false);
      }
    };
    if (user) fetchOrders();
  }, [user]);

  if (loading) return <div>Loading orders...</div>;

  return (
    <div className="bg-white shadow rounded-xl p-6 border border-gray-100">
      <h2 className="text-2xl font-bold mb-6 text-gray-900">My Orders</h2>
      {orders.length === 0 ? (
        <div className="text-gray-500 py-12 text-center border-2 border-dashed rounded-lg">You have no orders yet.</div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => (
            <div key={order._id} className="border border-gray-200 rounded-xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-gray-400">Order #{order._id.substring(0, 8)}</span>
                <div className="font-bold text-gray-800 text-base mt-1">
                  {order.orderItems?.map(i => `${i.name} (x${i.qty})`).join(', ')}
                </div>
                <div className="text-sm text-gray-500 mt-1">Placed on {new Date(order.createdAt).toLocaleDateString()}</div>
              </div>
              <div className="mt-4 sm:mt-0 flex flex-col sm:items-end">
                <span className="font-extrabold text-primary text-lg">${order.totalPrice?.toFixed(2)}</span>
                <span className={`inline-flex items-center mt-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${order.isDelivered ? 'bg-emerald-100 text-emerald-800' : 'bg-yellow-100 text-yellow-800'}`}>
                  {order.isDelivered ? <CheckCircle className="w-3 h-3 mr-1" /> : <Clock className="w-3 h-3 mr-1" />}
                  {order.isDelivered ? 'Delivered' : 'In Progress'}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const Wishlist = () => {
  const [wishlist, setWishlist] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    const fetchWishlist = async () => {
      try {
        const { data } = await axios.get('/api/auth/wishlist', {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        setWishlist(data || []);
      } catch (error) {
        console.error(error);
      }
    };
    if (user) fetchWishlist();
  }, [user]);

  return (
    <div className="bg-white shadow rounded-xl p-6 border border-gray-100">
      <h2 className="text-2xl font-bold mb-6 text-gray-900">Saved Wishlist</h2>
      {wishlist.length === 0 ? (
        <div className="text-gray-500 py-12 text-center border-2 border-dashed rounded-lg">Your wishlist is empty. Explore the marketplace to save items!</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishlist.map(product => (
            <div key={product._id} className="border rounded-xl p-4 flex flex-col justify-between">
              <div>
                <img src={product.images?.[0] || 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=300'} loading="lazy" className="w-full h-36 object-cover rounded-lg mb-3" alt={product.name} />
                <h3 className="font-bold text-gray-800">{product.name}</h3>
                <p className="text-primary font-semibold mt-1">${product.price?.toFixed(2)}</p>
              </div>
              <Link to={`/product/${product._id}`} className="mt-4 block text-center bg-indigo-50 text-primary py-2 rounded-lg font-medium hover:bg-indigo-100 text-sm">
                View Product
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const Notifications = () => {
  const [notifs, setNotifs] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    const fetchNotifs = async () => {
      try {
        const { data } = await axios.get('/api/notifications', {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        setNotifs(data || []);
      } catch (e) {
        setNotifs([
          { _id: '1', title: 'Welcome to HunarHub!', message: 'Explore local artisans and support small businesses.', createdAt: 'Just now', read: false }
        ]);
      }
    };
    if (user) fetchNotifs();
  }, [user]);

  return (
    <div className="bg-white shadow rounded-xl p-6 border border-gray-100">
      <h2 className="text-2xl font-bold mb-6 text-gray-900">Notifications</h2>
      {notifs.length === 0 ? (
        <div className="text-gray-500 py-12 text-center border-2 border-dashed rounded-lg">No notifications.</div>
      ) : (
        <div className="space-y-3">
          {notifs.map(n => (
            <div key={n._id} className="p-4 border border-gray-100 bg-gray-50 rounded-xl flex items-start space-x-3">
              <Bell className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
              <div>
                <h4 className="font-bold text-gray-900 text-sm">{n.title}</h4>
                <p className="text-gray-600 text-sm mt-0.5">{n.message}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const CustomerServices = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const { data } = await axios.get('/api/services', {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        setServices(data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (user) fetchServices();
  }, [user]);

  if (loading) return <div>Loading service requests...</div>;

  return (
    <div className="bg-white dark:bg-gray-900 shadow rounded-xl p-6 border border-gray-100 dark:border-gray-800 transition-colors">
      <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">Service Requests & Appointments</h2>
      {services.length === 0 ? (
        <div className="text-gray-500 dark:text-gray-400 py-12 text-center border-2 border-dashed rounded-lg">
          You have no service requests yet. <Link to="/services" className="text-primary font-bold hover:underline">Book an artisan</Link>.
        </div>
      ) : (
        <div className="space-y-4">
          {services.map(s => (
            <div key={s._id} className="border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 rounded-xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-primary dark:text-indigo-400">
                  {s.entrepreneur?.businessName || 'Verified Artisan'}
                </span>
                <div className="font-bold text-gray-900 dark:text-white text-sm mt-1">{s.details}</div>
                <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Preferred Date: {new Date(s.preferredDate).toLocaleDateString()}
                </div>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                s.status === 'Completed' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300' :
                s.status === 'Accepted' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300' :
                s.status === 'Rejected' ? 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300' :
                'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
              }`}>
                {s.status || 'Pending'}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const CustomerProfile = () => {
  const { user } = useAuth();
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [msg, setMsg] = useState('');

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.put('/api/auth/profile', { fullName, phone }, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setMsg('Profile updated successfully!');
    } catch (err) {
      setMsg('Failed to update profile.');
    }
  };

  return (
    <div className="bg-white shadow rounded-xl p-6 border border-gray-100 max-w-xl">
      <h2 className="text-2xl font-bold mb-6 text-gray-900">Profile Settings</h2>
      {msg && <div className="p-3 bg-indigo-50 text-primary rounded-lg mb-4 text-sm font-semibold">{msg}</div>}
      <form onSubmit={handleUpdate} className="space-y-4">
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-1">Full Name</label>
          <input type="text" value={fullName} onChange={e => setFullName(e.target.value)} className="w-full border rounded-lg p-2.5" required />
        </div>
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-1">Email (Read Only)</label>
          <input type="email" value={user?.email || ''} disabled className="w-full border bg-gray-100 rounded-lg p-2.5 text-gray-500" />
        </div>
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-1">Phone Number</label>
          <input type="text" value={phone} onChange={e => setPhone(e.target.value)} className="w-full border rounded-lg p-2.5" />
        </div>
        <button type="submit" className="bg-primary text-white font-bold py-2.5 px-6 rounded-lg hover:bg-indigo-700">
          Save Changes
        </button>
      </form>
    </div>
  );
};

export { CustomerOrders, Wishlist, Notifications, CustomerServices, CustomerProfile };
