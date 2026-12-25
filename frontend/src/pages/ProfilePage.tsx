import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Camera,
  Check,
  ExternalLink,
  Loader2,
  MapPin,
  Plus,
  Share2,
  Upload,
  UserCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiFetch, mediaUrl, ROLE_LABELS, uploadFile } from '../lib/api';
import type { DistrictEntry, Sport } from '../types';
import { DemoBadge, LoadingState, Modal, PageHeader, VerifiedBadge } from '../components/UI';

export const ProfilePage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const [portfolio, setPortfolio] = useState<any>(null);
  const [districts, setDistricts] = useState<DistrictEntry[]>([]);
  const [sports, setSports] = useState<Sport[]>([]);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [msg, setMsg] = useState('');
  const [showAchModal, setShowAchModal] = useState(false);

  // Editable form state
  const [form, setForm] = useState<any>({});
  const [achForm, setAchForm] = useState({
    title: '',
    sport_slug: 'athletics',
    event_name: '',
    level: 'district',
    date_achieved: '',
    medal: 'Gold',
    issuer: '',
    certificate_url: '',
  });

  const DEMO_PORTFOLIO = {
    user: { id: 0, full_name: 'Arjun K. [DEMO Preview]', role: 'athlete', avatar_url: null, phone: '' },
    profile: {
      age: 19,
      gender: 'Male',
      state: 'Tamil Nadu',
      district: 'Madurai',
      taluk: 'Melur',
      village: 'Keelavalavu',
      is_rural: true,
      economic_category: 'economically_disadvantaged',
      primary_sport: 'athletics',
      training_level: 'intermediate',
      school_or_club: 'Community Track Circle [DEMO]',
      bio: 'Fictional demo athlete profile showcasing ATHLETIX portfolio, privacy & guardian-safe sharing controls.',
      share_slug: 'arjun-k-demo',
    },
    achievements: [
      { id: 1, title: '100m Sprint Finalist [DEMO]', level: 'district', medal: 'Gold', date_achieved: '2026-08-14', verification_status: 'verified', is_demo: 1 },
    ],
    results: [],
    training_sessions: [],
    registrations: [],
  };

  const applyPortfolioToForm = (p: any) => {
    setPortfolio(p);
    setForm({
      full_name: p.user.full_name,
      phone: p.user.phone || '',
      age: p.profile?.age || '',
      gender: p.profile?.gender || 'Female',
      district: p.profile?.district || 'Madurai',
      taluk: p.profile?.taluk || '',
      village: p.profile?.village || '',
      is_rural: Boolean(p.profile?.is_rural),
      economic_category: p.profile?.economic_category || 'general',
      primary_sport: p.profile?.primary_sport || 'athletics',
      training_level: p.profile?.training_level || 'beginner',
      school_or_club: p.profile?.school_or_club || '',
      bio: p.profile?.bio || '',
      height_cm: p.profile?.height_cm || '',
      weight_kg: p.profile?.weight_kg || '',
      specialization: p.profile?.specialization || '',
    });
  };

  const load = async () => {
    if (!user) {
      applyPortfolioToForm(DEMO_PORTFOLIO);
      setDistricts([{ district: 'Madurai', lat: 9.9252, lng: 78.1198, region: 'South', taluks: ['Melur', 'Madurai North', 'Madurai South'] }]);
      setSports([{ id: 1, slug: 'athletics', name: 'Athletics', category: 'Track & Field', olympic_status: 'Olympic', scoring_type: 'time', scoring_unit: 's', higher_is_better: false, disciplines: [], equipment_needed: [], description: '', beginner_tip: '', icon_name: 'Zap', accent_color: '#a3e635' }]);
      return;
    }
    try {
      const [p, d, s] = await Promise.all([
        apiFetch('/profile/me'),
        apiFetch<{ districts: DistrictEntry[] }>('/locations/tamil-nadu'),
        apiFetch<{ sports: Sport[] }>('/sports'),
      ]);
      applyPortfolioToForm(p);
      setDistricts(d.districts);
      setSports(s.sports);
    } catch {
      applyPortfolioToForm(DEMO_PORTFOLIO);
    }
  };

  useEffect(() => {
    load();
  }, [user?.id]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    if (!user) {
      setPortfolio((prev: any) => ({
        ...prev,
        user: { ...prev.user, full_name: form.full_name },
        profile: { ...prev.profile, ...form },
      }));
      setMsg('Demo profile updated locally (sign in to persist changes to database).');
      setSaving(false);
      return;
    }
    try {
      const updated = await apiFetch('/profile/me', {
        method: 'PUT',
        body: JSON.stringify({
          ...form,
          age: form.age ? Number(form.age) : null,
          height_cm: form.height_cm ? Number(form.height_cm) : null,
          weight_kg: form.weight_kg ? Number(form.weight_kg) : null,
          preferred_sports: [form.primary_sport],
        }),
      });
      setPortfolio(updated);
      await refreshUser();
      setMsg('Profile saved successfully.');
    } catch (err: any) {
      setMsg(err.message || 'Could not save profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await uploadFile('avatars', file);
      await load();
      await refreshUser();
      setMsg('Profile photo updated.');
    } catch (err: any) {
      setMsg(err.message || 'Upload failed.');
    }
  };

  const handleCertUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await uploadFile('certificates', file);
      setAchForm((prev) => ({ ...prev, certificate_url: res.url }));
    } catch (err: any) {
      setMsg(err.message || 'Certificate upload failed.');
    }
  };

  const handleAddAchievement = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/profile/achievements', {
      method: 'POST',
      body: JSON.stringify(achForm),
    });
    setShowAchModal(false);
    setAchForm({
      title: '', sport_slug: form.primary_sport || 'athletics', event_name: '',
      level: 'district', date_achieved: '', medal: 'Gold', issuer: '', certificate_url: '',
    });
    setMsg('Achievement submitted for organizer/admin verification.');
    load();
  };

  const copyShareUrl = () => {
    const slug = portfolio?.profile?.share_slug;
    if (!slug) return;
    navigator.clipboard?.writeText(`${window.location.origin}/p/${slug}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!portfolio) return <LoadingState label="Loading sports portfolio..." />;

  const selectedDistrict = districts.find((d) => d.district === form.district);
  const slug = portfolio.profile?.share_slug;

  return (
    <div>
      <PageHeader
        eyebrow="Athlete Portfolio"
        title="Profile & Verified Achievements"
        description="Maintain your sports bio, upload profile photos & certificates, and share your public portfolio link with coaches or scholarship committees."
        action={
          slug && (
            <div className="flex gap-2">
              <button onClick={copyShareUrl} className="btn-secondary">
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
                {copied ? 'Link Copied!' : 'Copy Share Link'}
              </button>
              <Link to={`/p/${slug}`} className="btn-emerald">
                <ExternalLink className="w-4 h-4" />
                Public Portfolio
              </Link>
            </div>
          )
        }
      />

      {msg && (
        <div className="mb-6 rounded-xl bg-sky-500/15 border border-sky-400/35 px-4 py-3 text-sm text-sky-200">
          {msg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Avatar & Summary */}
        <div className="lg:col-span-4 space-y-6">
          <div className="glass-panel rounded-2xl p-6 text-center">
            <div className="relative w-28 h-28 mx-auto mb-4">
              {portfolio.user.avatar_url ? (
                <img
                  src={mediaUrl(portfolio.user.avatar_url)}
                  alt={portfolio.user.full_name}
                  className="w-28 h-28 rounded-2xl object-cover border-2 border-sky-400/40"
                />
              ) : (
                <div className="w-28 h-28 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center">
                  <UserCircle className="w-16 h-16 text-slate-500" />
                </div>
              )}
              <label className="absolute -bottom-2 -right-2 w-9 h-9 rounded-xl bg-blue-600 hover:bg-blue-500 flex items-center justify-center cursor-pointer shadow-lg transition">
                <Camera className="w-4 h-4 text-white" />
                <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
              </label>
            </div>
            <h2 className="text-xl font-bold text-white">{portfolio.user.full_name}</h2>
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400 mt-1">
              {ROLE_LABELS[portfolio.user.role]}
            </p>
            <p className="text-xs text-slate-400 mt-2 inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" />
              {portfolio.profile?.taluk ? `${portfolio.profile.taluk}, ` : ''}
              {portfolio.profile?.district || 'Tamil Nadu'}
            </p>
          </div>

          <div className="glass-panel rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-300" />
                Achievements ({portfolio.achievements.length})
              </h3>
              <button onClick={() => setShowAchModal(true)} className="btn-secondary !py-1 !px-2.5 !text-xs">
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
            {portfolio.achievements.length === 0 ? (
              <p className="text-xs text-slate-400">No achievements added yet. Upload certificates to request verification.</p>
            ) : (
              <div className="space-y-3">
                {portfolio.achievements.map((a: any) => (
                  <div key={a.id} className="rounded-xl bg-[var(--bg-elevated)] border border-slate-800 p-3.5">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <p className="text-sm font-semibold text-white">{a.title}</p>
                      <VerifiedBadge status={a.verification_status} />
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      {a.level?.toUpperCase()} · {a.medal || 'Participant'} · {a.date_achieved || 'Date not set'}
                    </p>
                    <div className="mt-2 flex items-center gap-2 flex-wrap">
                      {Boolean(a.is_demo) && <DemoBadge />}
                      {a.certificate_url && (
                        <a
                          href={mediaUrl(a.certificate_url)}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs text-sky-400 hover:underline inline-flex items-center gap-1"
                        >
                          View Certificate <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Edit Form */}
        <form onSubmit={handleSave} className="lg:col-span-8 glass-panel rounded-2xl p-6 space-y-5">
          <h3 className="text-lg font-bold text-white">Edit Sports Details</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Full Name</label>
              <input value={form.full_name || ''} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="input-dark" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Phone (Private)</label>
              <input value={form.phone || ''} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input-dark" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Age</label>
              <input type="number" value={form.age || ''} onChange={(e) => setForm({ ...form, age: e.target.value })} className="input-dark" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Gender</label>
              <select value={form.gender || 'Female'} onChange={(e) => setForm({ ...form, gender: e.target.value })} className="input-dark">
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Non-binary">Non-binary</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">District (Tamil Nadu)</label>
              <select value={form.district || 'Madurai'} onChange={(e) => setForm({ ...form, district: e.target.value, taluk: '' })} className="input-dark">
                {districts.map((d) => <option key={d.district} value={d.district}>{d.district}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Taluk</label>
              <select value={form.taluk || ''} onChange={(e) => setForm({ ...form, taluk: e.target.value })} className="input-dark">
                <option value="">Select Taluk</option>
                {(selectedDistrict?.taluks || []).map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Village / Town</label>
              <input value={form.village || ''} onChange={(e) => setForm({ ...form, village: e.target.value })} className="input-dark" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">School / College / Club</label>
              <input value={form.school_or_club || ''} onChange={(e) => setForm({ ...form, school_or_club: e.target.value })} className="input-dark" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Primary Sport</label>
              <select value={form.primary_sport || 'athletics'} onChange={(e) => setForm({ ...form, primary_sport: e.target.value })} className="input-dark">
                {sports.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Training Level</label>
              <select value={form.training_level || 'beginner'} onChange={(e) => setForm({ ...form, training_level: e.target.value })} className="input-dark">
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Height (cm)</label>
              <input type="number" step="0.1" value={form.height_cm || ''} onChange={(e) => setForm({ ...form, height_cm: e.target.value })} className="input-dark" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Weight (kg)</label>
              <input type="number" step="0.1" value={form.weight_kg || ''} onChange={(e) => setForm({ ...form, weight_kg: e.target.value })} className="input-dark" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Athlete / Coach Bio</label>
            <textarea rows={3} value={form.bio || ''} onChange={(e) => setForm({ ...form, bio: e.target.value })} className="input-dark" />
          </div>

          <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
            <input type="checkbox" checked={Boolean(form.is_rural)} onChange={(e) => setForm({ ...form, is_rural: e.target.checked })} />
            Rural village / small-town community athlete (SDG 10 inclusion indicator)
          </label>

          <button type="submit" disabled={saving} className="btn-primary">
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            Save Profile Changes
          </button>
        </form>
      </div>

      {/* Add Achievement Modal */}
      <Modal open={showAchModal} onClose={() => setShowAchModal(false)} title="Submit Achievement & Certificate">
        <form onSubmit={handleAddAchievement} className="space-y-4">
          <input required placeholder="Achievement Title (e.g. 200m Finalist)" value={achForm.title} onChange={(e) => setAchForm({ ...achForm, title: e.target.value })} className="input-dark" />
          <div className="grid grid-cols-2 gap-3">
            <select value={achForm.sport_slug} onChange={(e) => setAchForm({ ...achForm, sport_slug: e.target.value })} className="input-dark">
              {sports.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}
            </select>
            <select value={achForm.level} onChange={(e) => setAchForm({ ...achForm, level: e.target.value })} className="input-dark">
              <option value="village">Village</option>
              <option value="school">School</option>
              <option value="taluk">Taluk</option>
              <option value="district">District</option>
              <option value="state">State</option>
              <option value="national">National</option>
            </select>
          </div>
          <input placeholder="Event / Competition Name" value={achForm.event_name} onChange={(e) => setAchForm({ ...achForm, event_name: e.target.value })} className="input-dark" />
          <div className="grid grid-cols-2 gap-3">
            <input type="date" value={achForm.date_achieved} onChange={(e) => setAchForm({ ...achForm, date_achieved: e.target.value })} className="input-dark" />
            <input placeholder="Medal / Placing" value={achForm.medal} onChange={(e) => setAchForm({ ...achForm, medal: e.target.value })} className="input-dark" />
          </div>
          <label className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-slate-600 py-4 text-xs text-slate-300 cursor-pointer hover:border-sky-400">
            <Upload className="w-4 h-4 text-sky-400" />
            {achForm.certificate_url ? 'Certificate uploaded ✓' : 'Upload Certificate (PDF / PNG / JPG)'}
            <input type="file" accept=".pdf,.png,.jpg,.jpeg,.webp" className="hidden" onChange={handleCertUpload} />
          </label>
          <p className="text-[11px] text-amber-300">
            Note: Submitted achievements remain marked "Pending Verification" until checked by an organizer or administrator.
          </p>
          <button type="submit" className="btn-emerald w-full">Submit Achievement</button>
        </form>
      </Modal>
    </div>
  );
};
