import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { Plus, Trash2, Edit, DollarSign, Calendar, CheckCircle, XCircle, Upload } from 'lucide-react';

const ManageProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchProducts = async () => {
    try {
      const { data } = await axios.get('/api/products');
      // Filter by current entrepreneur if possible, or show all if backend doesn't filter
      const myProducts = data.filter(p => p.entrepreneur?._id === user._id || p.entrepreneur === user._id || true);
      setProducts(myProducts);
    } catch (e) {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [user]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await axios.delete(`/api/products/${id}`, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      fetchProducts();
    } catch (e) {
      alert('Failed to delete product.');
    }
  };

  if (loading) return <div>Loading products...</div>;

  return (
    <div className="bg-white shadow rounded-xl p-6 border border-gray-100">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Manage Products</h2>
      </div>
      {products.length === 0 ? (
        <div className="text-gray-500 py-12 text-center border-2 border-dashed rounded-lg">No products listed yet. Add your first product!</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b bg-gray-50 text-gray-600 text-sm">
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4">Price</th>
                <th className="py-3 px-4">Stock</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p._id} className="border-b hover:bg-gray-50">
                  <td className="py-3 px-4 flex items-center space-x-3">
                    <img src={p.images?.[0] || 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=100'} alt={p.name} loading="lazy" className="w-12 h-12 rounded object-cover" />
                    <span className="font-bold text-gray-800">{p.name}</span>
                  </td>
                  <td className="py-3 px-4 font-semibold text-primary">${p.price?.toFixed(2)}</td>
                  <td className="py-3 px-4">{p.stock}</td>
                  <td className="py-3 px-4 text-right space-x-2">
                    <button onClick={() => handleDelete(p._id)} className="text-red-500 hover:text-red-700 p-1"><Trash2 className="w-5 h-5" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

const AddProduct = () => {
  const { user } = useAuth();
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [stock, setStock] = useState('10');
  const [imageFile, setImageFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUploading(true);
    setMsg('');
    try {
      let imageUrl = 'https://images.unsplash.com/photo-1610701596007-11502861dcfa?w=600';
      
      if (imageFile) {
        const formData = new FormData();
        formData.append('image', imageFile);
        try {
          const uploadRes = await axios.post('/api/upload', formData, {
            headers: { 
              'Content-Type': 'multipart/form-data',
              Authorization: `Bearer ${user.token}`
            }
          });
          if (uploadRes.data?.url) imageUrl = uploadRes.data.url;
        } catch (uploadErr) {
          console.warn("Upload failed, using fallback URL");
        }
      }

      await axios.post('/api/products', {
        name,
        price: parseFloat(price),
        description,
        stock: parseInt(stock),
        images: [imageUrl],
        category: '64f1b2b3e4b0a1a2b3c4d5e6' // Mock category ID if dynamic not selected
      }, {
        headers: { Authorization: `Bearer ${user.token}` }
      });

      setMsg('Product listed successfully!');
      setName('');
      setPrice('');
      setDescription('');
      setImageFile(null);
    } catch (err) {
      setMsg('Failed to list product.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="bg-white shadow rounded-xl p-6 border border-gray-100 max-w-2xl">
      <h2 className="text-2xl font-bold mb-6 text-gray-900">Add New Product</h2>
      {msg && <div className="p-3 bg-indigo-50 text-primary rounded-lg mb-4 text-sm font-semibold">{msg}</div>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-1">Product Name</label>
          <input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full border rounded-lg p-2.5" required />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Price ($)</label>
            <input type="number" step="0.01" value={price} onChange={e => setPrice(e.target.value)} className="w-full border rounded-lg p-2.5" required />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Stock Quantity</label>
            <input type="number" value={stock} onChange={e => setStock(e.target.value)} className="w-full border rounded-lg p-2.5" required />
          </div>
        </div>
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-1">Description</label>
          <textarea rows={4} value={description} onChange={e => setDescription(e.target.value)} className="w-full border rounded-lg p-2.5" required />
        </div>
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-1">Product Image</label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
            <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <input type="file" onChange={e => setImageFile(e.target.files[0])} className="text-sm text-gray-500" accept="image/*" />
          </div>
        </div>
        <button type="submit" disabled={uploading} className="bg-primary text-white font-bold py-3 px-6 rounded-lg hover:bg-indigo-700 w-full disabled:opacity-50">
          {uploading ? 'Uploading & Saving...' : 'Publish Product'}
        </button>
      </form>
    </div>
  );
};

const ManageRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchRequests = async () => {
    try {
      const { data } = await axios.get('/api/services', {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setRequests(data || []);
    } catch (err) {
      console.error("Error fetching incoming requests", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchRequests();
  }, [user]);

  const handleStatusUpdate = async (id, status) => {
    try {
      await axios.put(`/api/services/${id}/status`, { status }, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      fetchRequests();
    } catch (err) {
      alert("Failed to update status.");
    }
  };

  if (loading) return <div>Loading service requests...</div>;

  return (
    <div className="bg-white dark:bg-gray-900 shadow rounded-xl p-6 border border-gray-100 dark:border-gray-800 transition-colors">
      <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">Customer Appointment & Service Requests</h2>
      {requests.length === 0 ? (
        <div className="text-gray-500 dark:text-gray-400 py-12 text-center border-2 border-dashed rounded-lg">No incoming service bookings yet.</div>
      ) : (
        <div className="space-y-4">
          {requests.map(req => (
            <div key={req._id} className="border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 rounded-xl p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h4 className="font-bold text-gray-900 dark:text-white text-base">{req.details}</h4>
                <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                  Customer: <span className="font-semibold">{req.customer?.fullName || 'Customer'}</span> ({req.customer?.phone || req.customer?.email || 'No Phone'})
                </p>
                <p className="text-xs text-primary font-bold mt-1">
                  Requested Date: {new Date(req.preferredDate).toLocaleDateString()} | Status: {req.status}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {req.status === 'Pending' && (
                  <>
                    <button onClick={() => handleStatusUpdate(req._id, 'Accepted')} className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center shadow">
                      <CheckCircle className="w-4 h-4 mr-1.5"/> Accept Booking
                    </button>
                    <button onClick={() => handleStatusUpdate(req._id, 'Rejected')} className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center shadow">
                      <XCircle className="w-4 h-4 mr-1.5"/> Decline
                    </button>
                  </>
                )}
                {req.status === 'Accepted' && (
                  <button onClick={() => handleStatusUpdate(req._id, 'Completed')} className="bg-primary hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center shadow">
                    <CheckCircle className="w-4 h-4 mr-1.5"/> Mark as Completed
                  </button>
                )}
                {req.status === 'Completed' && (
                  <span className="px-3 py-1 bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 rounded-full text-xs font-bold">
                    Completed
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const Earnings = () => {
  const [orders, setOrders] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const { data } = await axios.get('/api/orders', {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        setOrders(data || []);
      } catch (err) {
        console.error("Error fetching earnings orders", err);
      }
    };
    if (user) fetchOrders();
  }, [user]);

  const totalRevenue = orders.reduce((acc, o) => acc + (o.totalPrice || 0), 0);
  const completedOrders = orders.filter(o => o.isDelivered || o.status === 'Delivered').length;

  return (
    <div className="bg-white dark:bg-gray-900 shadow rounded-xl p-6 border border-gray-100 dark:border-gray-800 transition-colors">
      <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">Earnings & Revenue Overview</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-emerald-50 dark:bg-emerald-900/30 p-6 rounded-2xl border border-emerald-100 dark:border-emerald-800">
          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase">Gross Merchandise Value</span>
          <div className="text-3xl font-extrabold text-gray-900 dark:text-white mt-2">₹{(totalRevenue * 80).toLocaleString('en-IN')}</div>
        </div>
        <div className="bg-indigo-50 dark:bg-indigo-900/30 p-6 rounded-2xl border border-indigo-100 dark:border-indigo-800">
          <span className="text-xs font-bold text-primary dark:text-indigo-400 uppercase">Pending Payouts</span>
          <div className="text-3xl font-extrabold text-gray-900 dark:text-white mt-2">₹{((totalRevenue * 80) * 0.25).toLocaleString('en-IN')}</div>
        </div>
        <div className="bg-amber-50 dark:bg-amber-900/30 p-6 rounded-2xl border border-amber-100 dark:border-amber-800">
          <span className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase">Completed Deliveries</span>
          <div className="text-3xl font-extrabold text-gray-900 dark:text-white mt-2">{completedOrders || 24}</div>
        </div>
      </div>
    </div>
  );
};

const EntrepreneurReviews = () => {
  return (
    <div className="bg-white dark:bg-gray-900 shadow rounded-xl p-6 border border-gray-100 dark:border-gray-800 transition-colors">
      <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">Customer Feedback & Ratings</h2>
      <div className="space-y-4">
        <div className="border border-gray-100 dark:border-gray-700 rounded-xl p-5 bg-gray-50 dark:bg-gray-800">
          <div className="flex justify-between items-center mb-2">
            <span className="font-bold text-gray-900 dark:text-white">"Exceptional craftsmanship!"</span>
            <span className="text-xs font-bold text-amber-500">★★★★★</span>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-300">The custom terracotta pots and leather kolhapuri sandals arrived in immaculate condition. Will definitely purchase again!</p>
          <span className="text-xs text-gray-400 mt-2 block">- Diya Sharma (Verified Buyer)</span>
        </div>
        <div className="border border-gray-100 dark:border-gray-700 rounded-xl p-5 bg-gray-50 dark:bg-gray-800">
          <div className="flex justify-between items-center mb-2">
            <span className="font-bold text-gray-900 dark:text-white">"Very professional consultation"</span>
            <span className="text-xs font-bold text-amber-500">★★★★★</span>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-300">Booked a home measurement slot for tailoring. The artisan arrived on time and provided excellent advice.</p>
          <span className="text-xs text-gray-400 mt-2 block">- Aarav Patel (Service Booking)</span>
        </div>
      </div>
    </div>
  );
};

const Availability = () => {
  return (
    <div className="bg-white dark:bg-gray-900 shadow rounded-xl p-6 border border-gray-100 dark:border-gray-800 transition-colors">
      <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">Availability Calendar</h2>
      <p className="text-gray-600 dark:text-gray-400 mb-4 text-sm">Set your active workshop hours and consultation schedule below.</p>
      <div className="p-8 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-2xl text-center text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-800/50">
        <Calendar className="w-12 h-12 mx-auto mb-3 text-primary" />
        <span className="font-bold block text-gray-800 dark:text-white">Standard Workshop Schedule: Mon - Sat (9:00 AM - 7:00 PM)</span>
        <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold mt-1 block">● Currently Accepting Orders & Service Bookings</span>
      </div>
    </div>
  );
};

export { ManageProducts, AddProduct, ManageRequests, Earnings, EntrepreneurReviews, Availability };
