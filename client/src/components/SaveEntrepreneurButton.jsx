import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart } from 'lucide-react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';

export default function SaveEntrepreneurButton({ entrepreneurId }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user || !entrepreneurId) return;
    api.get('/api/auth/saved-entrepreneurs')
      .then(({ data }) => setSaved((data || []).some((e) => e._id === entrepreneurId)))
      .catch(() => {});
  }, [user, entrepreneurId]);

  if (!entrepreneurId) return null;

  const toggle = async () => {
    if (!user) return navigate('/login');
    setBusy(true);
    try {
      const { data } = await api.post(`/api/auth/saved-entrepreneurs/${entrepreneurId}`);
      setSaved((data || []).some((e) => e._id === entrepreneurId));
    } catch { /* ignore */ } finally { setBusy(false); }
  };

  return (
    <button
      onClick={toggle}
      disabled={busy}
      className="px-5 py-3.5 bg-white dark:bg-[#1E293B] hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-800 dark:text-white font-extrabold rounded-full border border-gray-200 dark:border-white/[0.08] transition-all flex items-center gap-2 text-xs uppercase tracking-wider shadow-sm disabled:opacity-50"
    >
      <Heart className={`w-4 h-4 ${saved ? 'fill-rose-500 text-rose-500' : ''}`} /> {saved ? 'Saved' : 'Save'}
    </button>
  );
}
