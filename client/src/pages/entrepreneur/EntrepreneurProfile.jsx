import { useEffect, useState } from 'react';
import api from '../../lib/api';
import { Input, Textarea, Select, Button, Alert, Spinner, Avatar } from '../../components/ui';
import { UploadCloud, Store } from 'lucide-react';

const AVAILABILITY_OPTIONS = [
  'Mon–Sat, 9 AM – 7 PM', 'Tue–Sun, 10 AM – 8 PM', 'Mon–Fri, 8 AM – 6 PM',
  'All week, 9 AM – 9 PM', 'By appointment only',
];

export default function EntrepreneurProfile() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState([]);
  const [feedback, setFeedback] = useState(null);
  const [errors, setErrors] = useState({});
  const [photoFile, setPhotoFile] = useState(null);
  const [form, setForm] = useState({
    businessName: '', profession: '', description: '', experience: '',
    location: '', cityState: '', availability: AVAILABILITY_OPTIONS[0],
    skills: '', categories: [], profilePhoto: '',
  });

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  useEffect(() => {
    api.get('/api/categories').then(({ data }) => setCategories(data || [])).catch(() => setCategories([]));
    api.get('/api/entrepreneurs/me/profile')
      .then(({ data }) => {
        setForm({
          businessName: data.businessName || '',
          profession: data.profession || '',
          description: data.description || '',
          experience: data.experience || '',
          location: data.location || '',
          cityState: data.cityState || '',
          availability: data.availability || AVAILABILITY_OPTIONS[0],
          skills: (data.skills || []).join(', '),
          categories: data.categories || [],
          profilePhoto: data.profilePhoto || '',
        });
      })
      .catch(() => { /* no profile yet — start blank */ })
      .finally(() => setLoading(false));
  }, []);

  const toggleCategory = (name) => {
    setForm((p) => ({
      ...p,
      categories: p.categories.includes(name) ? p.categories.filter((c) => c !== name) : [...p.categories, name],
    }));
  };

  const validate = () => {
    const e = {};
    if (!form.businessName.trim()) e.businessName = 'Business name is required';
    if (!form.profession.trim()) e.profession = 'Profession is required';
    if (!form.location.trim()) e.location = 'Location is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    setFeedback(null);
    if (!validate()) return;
    setSaving(true);
    try {
      let profilePhoto = form.profilePhoto;
      if (photoFile) {
        const fd = new FormData();
        fd.append('image', photoFile);
        try {
          const { data } = await api.post('/api/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
          if (data?.url) profilePhoto = data.url;
        } catch { /* keep existing photo on upload failure */ }
      }

      const payload = {
        businessName: form.businessName,
        profession: form.profession,
        description: form.description,
        experience: form.experience,
        location: form.location,
        cityState: form.cityState || form.location,
        availability: form.availability,
        skills: form.skills.split(',').map((s) => s.trim()).filter(Boolean),
        categories: form.categories,
        profilePhoto,
      };
      const { data } = await api.post('/api/entrepreneurs', payload);
      set('profilePhoto', data.profilePhoto || profilePhoto);
      setPhotoFile(null);
      setFeedback({ variant: 'success', message: 'Your business profile has been saved.' });
    } catch (err) {
      setFeedback({ variant: 'error', message: err.friendlyMessage || 'Could not save your profile.' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner fullScreen />;

  return (
    <div className="max-w-3xl">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-11 h-11 rounded-xl bg-purple-500/15 flex items-center justify-center"><Store className="w-6 h-6 text-purple-400" /></div>
        <div>
          <h2 className="text-2xl font-bold text-white">Business Profile</h2>
          <p className="text-sm text-slate-400">Complete your profile so customers can discover and book you.</p>
        </div>
      </div>

      {feedback && <Alert variant={feedback.variant} message={feedback.message} className="mb-5" onClose={() => setFeedback(null)} />}

      <form onSubmit={submit} className="glass-panel rounded-2xl p-6 space-y-5" noValidate>
        {/* Photo */}
        <div className="flex items-center gap-4">
          {(photoFile || form.profilePhoto) ? (
            <img src={photoFile ? URL.createObjectURL(photoFile) : form.profilePhoto} alt="Profile" className="w-14 h-14 rounded-full object-cover border border-white/10" />
          ) : (
            <Avatar name={form.businessName || 'HH'} size="lg" />
          )}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Profile Photo</label>
            <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-white/[0.04] border border-white/10 text-xs text-slate-300 cursor-pointer hover:bg-white/[0.08]">
              <UploadCloud className="w-4 h-4" /> Upload image
              <input type="file" accept="image/*" className="hidden" onChange={(e) => setPhotoFile(e.target.files?.[0] || null)} />
            </label>
            {photoFile && <span className="ml-2 text-xs text-emerald-400">{photoFile.name}</span>}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="Business Name" value={form.businessName} onChange={(e) => set('businessName', e.target.value)} error={errors.businessName} placeholder="e.g. Meera's Pottery Studio" />
          <Input label="Profession" value={form.profession} onChange={(e) => set('profession', e.target.value)} error={errors.profession} placeholder="e.g. Potter, Tailor, Cobbler" />
        </div>

        <Textarea label="Bio" rows={4} value={form.description} onChange={(e) => set('description', e.target.value)} placeholder="Tell customers about your craft, story and specialities…" />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="Experience" value={form.experience} onChange={(e) => set('experience', e.target.value)} placeholder="e.g. 12 years" />
          <Input label="Location" value={form.location} onChange={(e) => set('location', e.target.value)} error={errors.location} placeholder="e.g. Jaipur, Rajasthan" />
        </div>

        <Input label="Skills (comma separated)" value={form.skills} onChange={(e) => set('skills', e.target.value)} hint="e.g. Wheel Throwing, Glaze Ceramics, Diya Making" />

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">Categories</label>
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => {
              const active = form.categories.includes(c.name);
              return (
                <button key={c._id} type="button" onClick={() => toggleCategory(c.name)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${active ? 'bg-purple-500/20 border-purple-500/40 text-purple-200' : 'bg-white/[0.03] border-white/10 text-slate-400 hover:border-white/20'}`}>
                  {c.name}
                </button>
              );
            })}
            {categories.length === 0 && <span className="text-xs text-slate-500">No categories available.</span>}
          </div>
        </div>

        <Select label="Availability" value={form.availability} onChange={(e) => set('availability', e.target.value)}>
          {AVAILABILITY_OPTIONS.map((a) => <option key={a} value={a}>{a}</option>)}
        </Select>

        <Button type="submit" loading={saving} size="lg" className="w-full">Save Business Profile</Button>
      </form>
    </div>
  );
}
