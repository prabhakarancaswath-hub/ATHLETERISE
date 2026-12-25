import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  Bell,
  Bookmark,
  BookmarkCheck,
  Bot,
  Camera,
  CheckCircle2,
  Clock,
  Globe2,
  GraduationCap,
  Handshake,
  HeartPulse,
  LineChart,
  MapPin,
  Radio,
  ShieldCheck,
  Trophy,
  UserCheck,
  Users,
  Watch,
  XCircle,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { useAppUI } from '../context/AppUIContext';
import { useSmartBand } from '../context/SmartBandContext';
import { apiFetch, ROLE_LABELS } from '../lib/api';
import {
  DEMO_TRAINING_SESSIONS,
  PERFORMANCE_EVENTS,
  SHOWCASE_LEADERBOARD,
} from '../data/sportsTechMockData';
import { DemoBadge, StatCard, VerifiedBadge } from '../components/UI';

const DEMO_UPCOMING_EVENTS = [
  { id: '9001', title: 'District Youth Track Showcase [DEMO]', date: '2027-01-18', deadline: '2027-01-10', loc: 'Madurai' },
  { id: '9002', title: 'Rural Talent Open Badminton Day [DEMO]', date: '2027-01-26', deadline: '2027-01-19', loc: 'Coimbatore' },
];

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const { notifications, isEventSaved, toggleSavedEvent, privacy } = useAppUI();
  const { band, startDemo, stopDemo } = useSmartBand();

  const [portfolio, setPortfolio] = useState<any>(null);
  const [requests, setRequests] = useState<any[]>([]);
  const [coaches, setCoaches] = useState<any[]>([]);
  const [adminOverview, setAdminOverview] = useState<any>(null);
  const [pendingResults, setPendingResults] = useState<any[]>([]);
  const [notice, setNotice] = useState('');

  const loadData = async () => {
    if (!user) return;
    try {
      const p = await apiFetch('/profile/me');
      setPortfolio(p);

      if (user.role === 'athlete') {
        const [c, r] = await Promise.all([apiFetch('/coaches'), apiFetch('/coaches/requests')]);
        setCoaches(c.coaches || []);
        setRequests(r.requests || []);
      }
      if (user.role === 'coach' || user.role === 'academy') {
        const r = await apiFetch('/coaches/requests');
        setRequests(r.requests || []);
      }
      if (user.role === 'organizer' || user.role === 'admin') {
        const pr = await apiFetch('/leaderboard/pending');
        setPendingResults(pr.results || []);
      }
      if (user.role === 'admin') {
        const ov = await apiFetch('/impact/admin/overview');
        setAdminOverview(ov);
      }
    } catch {
      // gracefully remain in demo preview mode if backend is offline
    }
  };

  useEffect(() => {
    loadData();
  }, [user?.id]);

  const handleCoachDecision = async (id: number, decision: 'accepted' | 'declined') => {
    await apiFetch(`/coaches/requests/${id}/decision?decision=${decision}`, { method: 'POST' });
    setNotice(`Request marked as ${decision}.`);
    loadData();
  };

  const handleConnectCoach = async (coachId: number, sport: string) => {
    const res = await apiFetch('/coaches/connect', {
      method: 'POST',
      body: JSON.stringify({ coach_id: coachId, sport_slug: sport, message: 'Interested in guidance via ATHLETIX.' }),
    });
    setNotice(res.message);
    loadData();
  };

  const handleVerifyResult = async (id: number, status: 'verified' | 'rejected') => {
    await apiFetch(`/leaderboard/${id}/verify?status=${status}`, { method: 'POST' });
    setNotice(`Result #${id} ${status}.`);
    loadData();
  };

  const handleVerifyAchievement = async (id: number, status: 'verified' | 'rejected') => {
    await apiFetch(`/profile/achievements/${id}/verify?status=${status}`, { method: 'POST' });
    setNotice(`Achievement #${id} ${status}.`);
    loadData();
  };

  const athleteName = user ? user.full_name.replace(' [DEMO]', '') : 'Arjun K. [DEMO Preview]';
  const primarySport = (user?.profile?.primary_sport || 'athletics').replace('-', ' ').toUpperCase();
  const locationText = user?.profile?.district || 'Madurai, Tamil Nadu (Demo)';
  const sampleEvent = PERFORMANCE_EVENTS[0]; // 100m Sprint demo progression
  const progressionData = sampleEvent.history.map((h) => ({
    label: h.month,
    time: h.value,
    benchmark: h.benchmark,
  }));
  const demoRank = SHOWCASE_LEADERBOARD.find((e) => e.region === 'State' && e.rank === 2);

  return (
    <div className="space-y-6">
      {/* Flagship Mission & Athlete Identity Hero */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="glass-panel rounded-3xl p-6 sm:p-8 relative overflow-hidden border-lime-400/20"
      >
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 85% 20%, var(--accent-primary), transparent 45%), radial-gradient(circle at 15% 80%, var(--accent-secondary), transparent 45%)',
          }}
        />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full accent-bg-soft border px-3 py-1 text-[11px] font-bold uppercase tracking-wider">
                <Globe2 className="w-3.5 h-3.5" /> UN SDG 10 · Reduced Inequalities
              </span>
              <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-slate-800/80 border border-slate-700 text-slate-200">
                {user ? ROLE_LABELS[user.role] : 'Demo Athlete Preview'}
              </span>
              {!user && <DemoBadge label="FRONTEND DEMO MODE" />}
            </div>

            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-white leading-tight">
              TALENT HAS NO <span className="accent-text">ECONOMIC BOUNDARY.</span>
            </h1>

            <p className="text-sm sm:text-base text-slate-300 max-w-2xl">
              “An athlete’s financial background should never determine how far their talent can go.”
            </p>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400 pt-1">
              <span>Athlete: <strong className="text-white">{athleteName}</strong></span>
              <span>Sport: <strong className="text-white">{primarySport}</strong></span>
              {privacy.showLocation && <span>Location: <strong className="text-white">{locationText}</strong></span>}
              <span>Profile: <strong className="text-emerald-300 uppercase">{privacy.profileVisibility}</strong></span>
            </div>
          </div>

          {/* Live SmartBand Snapshot Widget */}
          <div className="glass-panel rounded-2xl p-4 sm:min-w-[270px] border-slate-700/80 space-y-3 shrink-0">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-white">
                <Watch className="w-4 h-4 accent-text" /> SmartBand
              </span>
              <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${band.demoMode ? 'bg-lime-500/20 text-lime-300' : 'bg-slate-800 text-slate-400'}`}>
                {band.demoMode ? 'SIM LIVE' : band.status}
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <div>
                <p className="text-3xl font-bold font-mono text-white flex items-center gap-1.5">
                  <HeartPulse className={`w-6 h-6 text-rose-400 ${band.demoMode ? 'animate-pulse' : ''}`} />
                  {band.latestReading?.heartRateBpm ?? '--'}
                </p>
                <p className="text-[10px] text-amber-300 uppercase font-semibold">
                  {band.demoMode ? 'Simulated BPM' : 'Demo Standby'}
                </p>
              </div>
              <div className="text-right text-xs">
                <p className="font-semibold text-slate-200">{band.latestReading?.activityLevel ?? 'Resting'}</p>
                <p className="text-slate-400 font-mono">{band.device.batteryPct}% bat</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => (band.demoMode ? stopDemo() : startDemo())}
                className={band.demoMode ? 'btn-secondary flex-1 !py-1.5 !text-xs text-rose-300' : 'btn-primary flex-1 !py-1.5 !text-xs'}
              >
                <Radio className="w-3.5 h-3.5" />
                {band.demoMode ? 'Stop Demo' : 'Start Demo'}
              </button>
              <Link to="/smartband" className="btn-secondary !py-1.5 !px-3 !text-xs">
                Open
              </Link>
            </div>
          </div>
        </div>
      </motion.section>

      {notice && (
        <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/35 px-4 py-3 text-sm text-emerald-200 flex items-center justify-between">
          <span>{notice}</span>
          <button onClick={() => setNotice('')} className="text-xs underline">Dismiss</button>
        </div>
      )}

      {/* Key Signal KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Personal Best (100m Demo)"
          value={sampleEvent.personalBest}
          sublabel={sampleEvent.deltaLabel}
          icon={<Trophy className="w-5 h-5" />}
          accent="green"
        />
        <StatCard
          label="Sample Ranking"
          value={`#${demoRank?.rank ?? 2} State`}
          sublabel="Fictional Demo Showcase"
          icon={<Award className="w-5 h-5" />}
          accent="amber"
        />
        <StatCard
          label="Training Activity"
          value={`${portfolio?.stats?.total_training_minutes ?? 165} min`}
          sublabel={`${portfolio?.stats?.completed_sessions ?? DEMO_TRAINING_SESSIONS.length} sessions logged${user ? '' : ' (demo)'}`}
          icon={<Clock className="w-5 h-5" />}
          accent="blue"
        />
        <StatCard
          label="SmartBand Battery (Sim)"
          value={`${band.device.batteryPct}%`}
          sublabel={band.demoMode ? 'Streaming simulated readings' : 'Ready to pair simulator'}
          icon={<Watch className="w-5 h-5" />}
          accent="violet"
        />
      </div>

      {/* Role-specific Admin / Organizer verification panel (preserved when authenticated) */}
      {user && (user.role === 'organizer' || user.role === 'admin') && (
        <div className="glass-panel rounded-2xl p-6 border-sky-400/20">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              Pending Result Verifications ({pendingResults.length})
            </h2>
            <Link to="/competitions" className="text-xs font-semibold accent-text hover:underline">
              Manage Competitions →
            </Link>
          </div>
          {pendingResults.length === 0 ? (
            <p className="text-sm text-slate-400">All submitted results have been reviewed.</p>
          ) : (
            <div className="space-y-2.5">
              {pendingResults.map((r) => (
                <div key={r.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl bg-[var(--bg-elevated)] border border-slate-800 p-4">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-white">{r.athlete_name}</span>
                      <VerifiedBadge status={r.verification_status} />
                      {Boolean(r.is_demo) && <DemoBadge />}
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      {r.sport_slug.toUpperCase()} · {r.event_discipline} · <strong className="accent-text font-mono">{r.score_display}</strong>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => handleVerifyResult(r.id, 'verified')} className="btn-emerald !py-1.5 !px-3 !text-xs">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Verify
                    </button>
                    <button onClick={() => handleVerifyResult(r.id, 'rejected')} className="btn-secondary !py-1.5 !px-3 !text-xs text-rose-300">
                      <XCircle className="w-3.5 h-3.5" /> Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {user.role === 'admin' && adminOverview?.pending_achievements?.length > 0 && (
            <div className="mt-6 pt-5 border-t border-slate-800">
              <h3 className="text-sm font-bold text-white mb-3">
                Pending Achievement Certificates ({adminOverview.pending_achievements.length})
              </h3>
              <div className="space-y-2">
                {adminOverview.pending_achievements.map((a: any) => (
                  <div key={a.id} className="flex items-center justify-between gap-3 rounded-xl bg-[var(--bg-elevated)] border border-slate-800 p-3">
                    <div>
                      <p className="text-sm font-semibold text-white">{a.title} — {a.athlete_name}</p>
                      <p className="text-xs text-slate-400">{a.level} · {a.event_name || 'N/A'}</p>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => handleVerifyAchievement(a.id, 'verified')} className="btn-emerald !py-1 !px-2.5 !text-xs">Verify</button>
                      <button onClick={() => handleVerifyAchievement(a.id, 'rejected')} className="btn-secondary !py-1 !px-2.5 !text-xs">Reject</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Role-specific Coach / Academy Requests */}
      {user && (user.role === 'coach' || user.role === 'academy') && (
        <div className="glass-panel rounded-2xl p-6">
          <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-4">
            <Users className="w-5 h-5 text-sky-400" />
            Athlete Mentorship Requests ({requests.length})
          </h2>
          {requests.length === 0 ? (
            <p className="text-sm text-slate-400">No incoming requests yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {requests.map((req) => (
                <div key={req.id} className="rounded-xl bg-[var(--bg-elevated)] border border-slate-800 p-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-white text-sm">{req.athlete_name}</p>
                    <p className="text-xs text-slate-400">{req.district || 'Tamil Nadu'} · {req.primary_sport || req.sport_slug}</p>
                    <p className="text-[11px] text-emerald-400 mt-1 uppercase font-semibold">Status: {req.status}</p>
                  </div>
                  {req.status === 'pending' && (
                    <div className="flex gap-2">
                      <button onClick={() => handleCoachDecision(req.id, 'accepted')} className="btn-emerald !py-1 !px-2.5 !text-xs">Accept</button>
                      <button onClick={() => handleCoachDecision(req.id, 'declined')} className="btn-secondary !py-1 !px-2.5 !text-xs">Decline</button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Row 2: Performance Progression Chart + RiseCoach AI Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 glass-panel rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-lg font-bold text-white">100m Performance Progression [DEMO]</h2>
              <p className="text-xs text-slate-400">Lower times indicate faster runs · vs Fictional District Avg</p>
            </div>
            <Link to="/performance-lab" className="text-xs font-semibold accent-text hover:underline inline-flex items-center gap-1">
              Full Performance Lab <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={progressionData}>
                <defs>
                  <linearGradient id="dashPerfGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#a3e635" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#a3e635" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="label" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} domain={['auto', 'auto']} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '10px' }} />
                <Area type="monotone" dataKey="time" stroke="#a3e635" strokeWidth={2.5} fill="url(#dashPerfGrad)" name="Athlete (s)" />
                <Area type="monotone" dataKey="benchmark" stroke="#38bdf8" strokeWidth={1.5} strokeDasharray="4 4" fill="transparent" name="Demo Avg (s)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 glass-panel rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Bot className="w-5 h-5 accent-text" /> RiseCoach AI Tip
              </h2>
              <DemoBadge label="DEMO AI" />
            </div>
            <p className="text-xs text-slate-300 leading-relaxed bg-[var(--bg-elevated)] border border-slate-800 rounded-xl p-4">
              “Keep at least 1–2 dedicated rest days between sprint sessions, hydrate steadily with water, and review curve posture with your coach before adding extra speed volume.”
            </p>
            <p className="text-[10px] text-amber-300 mt-2 font-semibold uppercase tracking-wider">
              AI DEMONSTRATION MODE – NOT CONNECTED TO A LIVE AI MODEL.
            </p>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <Link to="/ai-coach" className="btn-primary !py-2 !text-xs">
              Ask RiseCoach
            </Link>
            <Link to="/training-programs" className="btn-secondary !py-2 !text-xs">
              Training Programs
            </Link>
          </div>
        </div>
      </div>

      {/* Row 3: Upcoming Competitions + Notifications + Journey Quick Links */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 glass-panel rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-white">Upcoming Competitions [DEMO]</h2>
            <Link to="/competitions" className="text-xs font-semibold accent-text hover:underline">View Calendar →</Link>
          </div>
          <div className="space-y-3">
            {DEMO_UPCOMING_EVENTS.map((ev) => {
              const saved = isEventSaved(ev.id);
              return (
                <div key={ev.id} className="rounded-xl bg-[var(--bg-elevated)] border border-slate-800 p-3.5 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-white">{ev.title}</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {ev.loc} · Meet: {ev.date} · <span className="text-amber-300">Due {ev.deadline}</span>
                    </p>
                  </div>
                  <button
                    onClick={() => toggleSavedEvent(ev.id, ev.title, ev.deadline)}
                    className="p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 transition"
                    aria-label={saved ? 'Remove bookmark' : 'Bookmark event'}
                  >
                    {saved ? <BookmarkCheck className="w-4 h-4 accent-text" /> : <Bookmark className="w-4 h-4 text-slate-300" />}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-4 glass-panel rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Bell className="w-4 h-4 accent-text" /> Latest Alerts
            </h2>
            <Link to="/notifications" className="text-xs font-semibold accent-text hover:underline">All Alerts →</Link>
          </div>
          <div className="space-y-2.5">
            {notifications.slice(0, 3).map((n) => (
              <div key={n.id} className="rounded-xl bg-[var(--bg-elevated)] border border-slate-800 p-3 text-xs">
                <p className="font-semibold text-white">{n.title}</p>
                <p className="text-slate-400 mt-0.5 line-clamp-2">{n.message}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-3 glass-panel rounded-2xl p-6">
          <h2 className="text-base font-bold text-white mb-4">Quick Navigation</h2>
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <Link to="/profile" className="rounded-xl bg-[var(--bg-elevated)] border border-slate-800 hover:border-slate-500 p-3 transition">
              <UserCheck className="w-4 h-4 accent-text mb-1.5" />
              <p className="font-semibold text-white">Profile</p>
            </Link>
            <Link to="/facilities" className="rounded-xl bg-[var(--bg-elevated)] border border-slate-800 hover:border-slate-500 p-3 transition">
              <MapPin className="w-4 h-4 text-emerald-400 mb-1.5" />
              <p className="font-semibold text-white">Facilities</p>
            </Link>
            <Link to="/sponsors" className="rounded-xl bg-[var(--bg-elevated)] border border-slate-800 hover:border-slate-500 p-3 transition">
              <Handshake className="w-4 h-4 text-sky-400 mb-1.5" />
              <p className="font-semibold text-white">Sponsors</p>
            </Link>
            <Link to="/mentors" className="rounded-xl bg-[var(--bg-elevated)] border border-slate-800 hover:border-slate-500 p-3 transition">
              <Users className="w-4 h-4 text-cyan-400 mb-1.5" />
              <p className="font-semibold text-white">Mentors</p>
            </Link>
            <Link to="/scholarships" className="rounded-xl bg-[var(--bg-elevated)] border border-slate-800 hover:border-slate-500 p-3 transition">
              <GraduationCap className="w-4 h-4 text-indigo-400 mb-1.5" />
              <p className="font-semibold text-white">Schemes</p>
            </Link>
            <Link to="/ai-coach?tab=video" className="rounded-xl bg-[var(--bg-elevated)] border border-slate-800 hover:border-slate-500 p-3 transition">
              <Camera className="w-4 h-4 text-amber-300 mb-1.5" />
              <p className="font-semibold text-white">Video AI</p>
            </Link>
          </div>
          <Link to="/leaderboard" className="btn-secondary w-full mt-3 !py-2 !text-xs">
            <LineChart className="w-3.5 h-3.5" /> View Rankings Podium
          </Link>
        </div>
      </div>

      {/* Preserve authenticated athlete coach directory */}
      {user?.role === 'athlete' && coaches.length > 0 && (
        <div className="glass-panel rounded-2xl p-6">
          <h2 className="text-lg font-bold text-white mb-4">Connected Directory Coaches</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {coaches.map((c) => {
              const existing = requests.find((r) => r.coach_id === c.id);
              return (
                <div key={c.id} className="rounded-xl bg-[var(--bg-elevated)] border border-slate-800 p-4 flex items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-white">{c.full_name}</p>
                      {Boolean(c.is_verified) && <VerifiedBadge status="verified" />}
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">{c.district || 'Tamil Nadu'} · {c.specialization || c.primary_sport}</p>
                  </div>
                  {existing ? (
                    <span className="text-xs font-semibold text-emerald-400 uppercase px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-400/30">
                      {existing.status}
                    </span>
                  ) : (
                    <button onClick={() => handleConnectCoach(c.id, user.profile?.primary_sport || 'athletics')} className="btn-secondary !py-1.5 !px-3 !text-xs">
                      Connect
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
