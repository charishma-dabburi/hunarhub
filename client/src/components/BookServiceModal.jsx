import React, { useState } from 'react';
import { X, Calendar, Clock, MapPin, FileText, CheckCircle2 } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const BookServiceModal = ({ entrepreneur, isOpen, onClose }) => {
  const { user } = useAuth();
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTime, setPreferredTime] = useState('10:00 AM');
  const [address, setAddress] = useState('');
  const [details, setDetails] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen || !entrepreneur) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      setError('Please log in as a Customer to book artisan services.');
      return;
    }
    setLoading(true);
    setError('');

    try {
      await axios.post('/api/services', {
        entrepreneurId: entrepreneur._id,
        details: `[Slot: ${preferredTime}] [Address: ${address}] - ${details}`,
        preferredDate: new Date(preferredDate).toISOString()
      }, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to book service request. Please check if you are logged in.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden border border-gray-100 dark:border-gray-800">
        <div className="p-6 bg-gradient-to-r from-primary to-indigo-700 text-white flex justify-between items-center">
          <div>
            <h3 className="text-xl font-bold">Book Artisan Service</h3>
            <p className="text-xs text-indigo-100 mt-0.5">{entrepreneur.businessName || entrepreneur.user?.fullName}</p>
          </div>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-white/20 transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        {success ? (
          <div className="p-8 text-center space-y-4">
            <CheckCircle2 className="w-16 h-16 text-emerald-500 mx-auto" />
            <h4 className="text-2xl font-bold text-gray-900 dark:text-white">Booking Confirmed!</h4>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Your service request has been sent to <span className="font-semibold">{entrepreneur.businessName}</span>. You can track the booking status directly from your Customer Dashboard.
            </p>
            <button 
              onClick={onClose} 
              className="mt-6 w-full py-3 bg-primary text-white font-bold rounded-xl shadow hover:bg-indigo-700 transition-colors"
            >
              Close Window
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {error && (
              <div className="p-3 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-300 text-xs rounded-xl border border-red-200 dark:border-red-800">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1 flex items-center">
                <Calendar className="w-3.5 h-3.5 mr-1 text-primary" /> Preferred Appointment Date
              </label>
              <input 
                type="date" 
                required 
                value={preferredDate} 
                onChange={(e) => setPreferredDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-primary focus:outline-none" 
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1 flex items-center">
                <Clock className="w-3.5 h-3.5 mr-1 text-primary" /> Preferred Time Slot
              </label>
              <select 
                value={preferredTime} 
                onChange={(e) => setPreferredTime(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-primary focus:outline-none"
              >
                <option value="09:00 AM - 11:00 AM">Morning: 09:00 AM - 11:00 AM</option>
                <option value="11:00 AM - 01:00 PM">Midday: 11:00 AM - 01:00 PM</option>
                <option value="02:00 PM - 04:00 PM">Afternoon: 02:00 PM - 04:00 PM</option>
                <option value="05:00 PM - 07:00 PM">Evening: 05:00 PM - 07:00 PM</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1 flex items-center">
                <MapPin className="w-3.5 h-3.5 mr-1 text-primary" /> Service Address / Location
              </label>
              <input 
                type="text" 
                required 
                placeholder="Flat / House No, Area, City, Pincode"
                value={address} 
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-primary focus:outline-none" 
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1 flex items-center">
                <FileText className="w-3.5 h-3.5 mr-1 text-primary" /> Problem Description / Custom Instructions
              </label>
              <textarea 
                rows="3" 
                required
                placeholder="Describe what work needs to be done (e.g. sole replacement, custom saree stitching measurement, terracotta workshop setup)..."
                value={details} 
                onChange={(e) => setDetails(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-primary focus:outline-none" 
              />
            </div>

            <div className="pt-2">
              <button 
                type="submit" 
                disabled={loading}
                className="w-full py-3.5 bg-primary text-white font-bold rounded-xl shadow-lg hover:bg-indigo-700 transition-all disabled:opacity-50 text-sm flex items-center justify-center"
              >
                {loading ? 'Submitting Request...' : 'Confirm Appointment Request'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default BookServiceModal;
