import { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Package, Briefcase, Star, Settings } from 'lucide-react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';

const typeIcon = { order: Package, service: Briefcase, message: Star, system: Settings };

export default function NotificationBell() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const ref = useRef(null);

  const loadCount = useCallback(async () => {
    if (!user) return;
    try { const { data } = await api.get('/api/notifications/unread-count'); setUnread(data.count || 0); } catch { /* ignore */ }
  }, [user]);

  const loadList = useCallback(async () => {
    try { const { data } = await api.get('/api/notifications'); setItems(data || []); } catch { setItems([]); }
  }, []);

  useEffect(() => {
    if (!user) return;
    loadCount();
    const t = setInterval(loadCount, 60000); // poll every minute
    return () => clearInterval(t);
  }, [user, loadCount]);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const toggle = () => {
    const next = !open;
    setOpen(next);
    if (next) loadList();
  };

  const markRead = async (id) => {
    try { await api.put(`/api/notifications/${id}/read`); setItems((p) => p.map((n) => (n._id === id ? { ...n, read: true } : n))); setUnread((c) => Math.max(0, c - 1)); } catch { /* ignore */ }
  };
  const markAll = async () => {
    try { await api.put('/api/notifications/read-all'); setItems((p) => p.map((n) => ({ ...n, read: true }))); setUnread(0); } catch { /* ignore */ }
  };

  if (!user) {
    return (
      <Link to="/login" className="relative p-2.5 bg-gray-100/80 dark:bg-[#111827] border border-gray-200 dark:border-white/[0.08] hover:border-amber-500/50 text-gray-700 dark:text-gray-300 hover:text-amber-400 rounded-full transition-all shadow-sm">
        <Bell className="w-4 h-4" />
      </Link>
    );
  }

  return (
    <div className="relative" ref={ref}>
      <button onClick={toggle} aria-label="Notifications" className="relative p-2.5 bg-gray-100/80 dark:bg-[#111827] border border-gray-200 dark:border-white/[0.08] hover:border-amber-500/50 text-gray-700 dark:text-gray-300 hover:text-amber-400 rounded-full transition-all shadow-sm">
        <Bell className="w-4 h-4" />
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 flex items-center justify-center rounded-full bg-rose-500 text-[9px] font-black text-white">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-3 w-80 max-h-[26rem] overflow-y-auto bg-white dark:bg-[#111827] border border-gray-200 dark:border-white/[0.08] rounded-2xl shadow-2xl z-50">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-white/[0.08]">
            <span className="text-sm font-bold text-gray-900 dark:text-white">Notifications</span>
            {unread > 0 && <button onClick={markAll} className="text-xs font-semibold text-purple-600 dark:text-cyan-400">Mark all read</button>}
          </div>
          {items.length === 0 ? (
            <div className="px-4 py-8 text-center text-sm text-gray-400">No notifications yet.</div>
          ) : (
            <ul>
              {items.slice(0, 8).map((n) => {
                const Icon = typeIcon[n.type] || Bell;
                return (
                  <li key={n._id} onClick={() => !n.read && markRead(n._id)} className={`px-4 py-3 border-b border-gray-50 dark:border-white/[0.05] cursor-pointer hover:bg-gray-50 dark:hover:bg-white/[0.03] ${!n.read ? 'bg-purple-50/40 dark:bg-purple-500/5' : ''}`}>
                    <div className="flex gap-3">
                      <Icon className="w-4 h-4 text-purple-500 dark:text-cyan-400 mt-0.5 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-gray-900 dark:text-white">{n.title}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{n.message}</p>
                      </div>
                      {!n.read && <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0 mt-1" />}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
          <Link to="/dashboard/notifications" onClick={() => setOpen(false)} className="block text-center py-3 text-xs font-bold text-purple-600 dark:text-cyan-400 hover:underline">
            View all notifications
          </Link>
        </div>
      )}
    </div>
  );
}
