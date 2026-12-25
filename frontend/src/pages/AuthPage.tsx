import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Info, Loader2, LogIn, ShieldCheck, UserPlus, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiFetch, ROLE_LABELS } from '../lib/api';
import type { DistrictEntry, Sport, UserRole } from '../types';

const ROLES: { value: UserRole; label: string; desc: string }[] = [
  { value: 'athlete', label: 'Athlete', desc: 'Train, compete, track records & discover scholarships' },
  { value: 'coach', label: 'Coach', desc: 'Mentor athletes & respond to coaching requests' },
  { value: 'academy', label: 'Sports Academy', desc: 'Manage trainees & list grassroots programmes' },
  { value: 'facility_owner', label: 'Facility Owner', desc: 'Publish tracks, grounds, pools & hostel info' },
  { value: 'organizer', label: 'Competition Organizer', desc: 'Host meets, approve entries & verify results' },
];

export const AuthPage: React.FC = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { login, register } = useAuth();

  const [mode, setMode] = useState<'login' | 'register'>(
    params.get('mode') === 'register' ? 'register' : 'login'
  );
  const [authCfg, setAuthCfg] = useState<any>(null);
  const [districts, setDistricts] = useState<DistrictEntry[]>([]);
  const [sports, setSports] = useState<Sport[]>([]);

  // Shared
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Register fields
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<UserRole>('athlete');
  const [age, setAge] = useState('18');
  const [gender, setGender] = useState('Female');
  const [district, setDistrict] = useState('Madurai');
  const [taluk, setTaluk] = useState('');
  const [village, setVillage] = useState('');
  const [isRural, setIsRural] = useState(true);
  const [economicCategory, setEconomicCategory] = useState('economically_disadvantaged');
  const [primarySport, setPrimarySport] = useState('athletics');
  const [trainingLevel, setTrainingLevel] = useState('beginner');

  useEffect(() => {
    apiFetch('/auth/config').then(setAuthCfg).catch(() => {});
    apiFetch<{ districts: DistrictEntry[] }>('/locations/tamil-nadu')
      .then((d) => setDistricts(d.districts))
      .catch(() => {});
    apiFetch<{ sports: Sport[] }>('/sports')
      .then((s) => setSports(s.sports))
      .catch(() => {});
  }, []);

  const selectedDistrictObj = districts.find((d) => d.district === district);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register({
          email,
          password,
          full_name: fullName,
          role,
          age: age ? Number(age) : null,
          gender,
          district,
          taluk,
          village,
          is_rural: isRural,
          economic_category: economicCategory,
          primary_sport: primarySport,
          training_level: trainingLevel,
        });
      }
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please check your details.');
    } finally {
      setBusy(false);
    }
  };

  const quickFillDemo = async (demoEmail: string) => {
    setMode('login');
    setEmail(demoEmail);
    setPassword('Athletix@123');
    setError('');
    setBusy(true);
    try {
      await login(demoEmail, 'Athletix@123');
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Demo login failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 py-4">
      {/* Left column: Form */}
      <div className="lg:col-span-7 glass-panel rounded-3xl p-6 sm:p-8 border-slate-700/60">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-emerald-500 flex items-center justify-center">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">
              {mode === 'login' ? 'Welcome back to ATHLETIX' : 'Create your ATHLETIX account'}
            </h1>
            <p className="text-xs text-slate-400">Free forever for athletes · SDG 10 Inclusive Access</p>
          </div>
        </div>

        {/* Toggle */}
        <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-900/90 border border-slate-800 mb-6">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`py-2 rounded-lg text-sm font-semibold transition ${
              mode === 'login' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`py-2 rounded-lg text-sm font-semibold transition ${
              mode === 'register' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Register Free
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-xl bg-rose-500/15 border border-rose-400/35 px-4 py-3 text-sm text-rose-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Full Name</label>
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="input-dark"
                  placeholder="Enter your full name"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Select Your Role</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {ROLES.map((r) => (
                    <button
                      type="button"
                      key={r.value}
                      onClick={() => setRole(r.value)}
                      className={`text-left p-2.5 rounded-xl border transition ${
                        role === r.value
                          ? 'bg-sky-500/15 border-sky-400 text-white'
                          : 'bg-[var(--bg-elevated)] border-slate-800 text-slate-400 hover:border-slate-600'
                      }`}
                    >
                      <p className="text-xs font-semibold">{r.label}</p>
                      <p className="text-[11px] opacity-75">{r.desc}</p>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-dark"
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-dark"
                placeholder="Minimum 6 characters"
              />
            </div>
          </div>

          {mode === 'register' && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Age</label>
                  <input
                    type="number"
                    min={6}
                    max={95}
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="input-dark"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Gender</label>
                  <select value={gender} onChange={(e) => setGender(e.target.value)} className="input-dark">
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Non-binary">Non-binary</option>
                    <option value="Prefer not to say">Prefer not to say</option>
                  </select>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Level</label>
                  <select
                    value={trainingLevel}
                    onChange={(e) => setTrainingLevel(e.target.value)}
                    className="input-dark"
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">District (Tamil Nadu)</label>
                  <select
                    value={district}
                    onChange={(e) => {
                      setDistrict(e.target.value);
                      setTaluk('');
                    }}
                    className="input-dark"
                  >
                    {districts.map((d) => (
                      <option key={d.district} value={d.district}>
                        {d.district}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Taluk</label>
                  <select value={taluk} onChange={(e) => setTaluk(e.target.value)} className="input-dark">
                    <option value="">Select Taluk</option>
                    {(selectedDistrictObj?.taluks || []).map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Primary Sport</label>
                  <select
                    value={primarySport}
                    onChange={(e) => setPrimarySport(e.target.value)}
                    className="input-dark"
                  >
                    {sports.map((s) => (
                      <option key={s.slug} value={s.slug}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Village / Town</label>
                  <input
                    value={village}
                    onChange={(e) => setVillage(e.target.value)}
                    className="input-dark"
                    placeholder="Optional village or area"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Background (SDG 10 Equity Priority)
                  </label>
                  <select
                    value={economicCategory}
                    onChange={(e) => setEconomicCategory(e.target.value)}
                    className="input-dark"
                  >
                    <option value="economically_disadvantaged">Economically Disadvantaged</option>
                    <option value="rural_scholarship_seeker">Rural Scholarship Seeker</option>
                    <option value="general">General</option>
                  </select>
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-sm text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isRural}
                  onChange={(e) => setIsRural(e.target.checked)}
                  className="rounded border-slate-600 bg-slate-900 text-emerald-500"
                />
                I am from a rural village or small-town community (helps prioritize free local grounds & scholarships)
              </label>
            </>
          )}

          <button type="submit" disabled={busy} className="btn-primary w-full !py-3">
            {busy ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : mode === 'login' ? (
              <LogIn className="w-4 h-4" />
            ) : (
              <UserPlus className="w-4 h-4" />
            )}
            {mode === 'login' ? 'Sign In to ATHLETIX' : 'Create Free Account'}
          </button>
        </form>

        {/* Google Sign-In Status */}
        <div className="mt-5 pt-5 border-t border-slate-800">
          <div className="rounded-xl bg-slate-900/70 border border-slate-800 p-3.5 flex items-start gap-2.5 text-xs text-slate-400">
            <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-slate-200">Google OAuth Sign-In</p>
              {authCfg?.google_enabled ? (
                <p className="mt-0.5 text-emerald-300">
                  Google Identity Services is enabled on this server (Client ID configured). Backend verifies ID tokens at <code>/api/auth/google</code>.
                </p>
              ) : (
                <p className="mt-0.5">
                  Endpoint ready at <code className="text-sky-300">POST /api/auth/google</code>. Add <code className="text-slate-300">GOOGLE_CLIENT_ID</code> in <code className="text-slate-300">backend/.env</code> and <code className="text-slate-300">VITE_GOOGLE_CLIENT_ID</code> in <code className="text-slate-300">frontend/.env</code> to activate live Google Sign-In.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Right column: Demo Quick Access across all 6 roles */}
      <div className="lg:col-span-5 space-y-4">
        <div className="glass-panel rounded-3xl p-6 border-amber-500/20">
          <div className="flex items-center gap-2 mb-2">
            <ShieldCheck className="w-5 h-5 text-amber-300" />
            <h2 className="text-lg font-bold text-white">Explore All 6 Role Experiences</h2>
          </div>
          <p className="text-xs text-slate-400 mb-4 leading-relaxed">
            Click any clearly labeled <strong className="text-amber-300">DEMO</strong> account below to test that role’s dedicated dashboard & permissions immediately. Password: <code className="text-slate-200 bg-slate-800 px-1.5 py-0.5 rounded">Athletix@123</code>
          </p>

          <div className="space-y-2">
            {(authCfg?.demo_accounts || [
              { role: 'athlete', label: 'Athlete [DEMO]', email: 'athlete@athletix.demo' },
              { role: 'coach', label: 'Coach [DEMO]', email: 'coach@athletix.demo' },
              { role: 'academy', label: 'Sports Academy [DEMO]', email: 'academy@athletix.demo' },
              { role: 'facility_owner', label: 'Facility Owner [DEMO]', email: 'facility@athletix.demo' },
              { role: 'organizer', label: 'Competition Organizer [DEMO]', email: 'organizer@athletix.demo' },
              { role: 'admin', label: 'Administrator [DEMO]', email: 'admin@athletix.demo' },
            ]).map((acc: any) => (
              <button
                key={acc.email}
                type="button"
                disabled={busy}
                onClick={() => quickFillDemo(acc.email)}
                className="w-full text-left flex items-center justify-between px-4 py-3 rounded-xl bg-[var(--bg-elevated)] border border-slate-800 hover:border-sky-400/50 hover:bg-slate-800/70 transition group"
              >
                <div>
                  <p className="text-sm font-semibold text-white group-hover:text-sky-300">
                    {ROLE_LABELS[acc.role] || acc.role}
                  </p>
                  <p className="text-xs text-slate-400 font-mono">{acc.email}</p>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-md bg-amber-500/15 text-amber-300 border border-amber-400/30">
                  Demo Login
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
