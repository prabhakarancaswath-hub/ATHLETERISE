import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BellRing,
  Bookmark,
  BookmarkCheck,
  Calendar,
  CalendarDays,
  CheckCircle2,
  LayoutGrid,
  MapPin,
  Plus,
  Search,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useAppUI } from '../context/AppUIContext';
import { apiFetch } from '../lib/api';
import type { Competition, DistrictEntry, Sport } from '../types';
import { DemoBadge, EmptyState, LoadingState, Modal, PageHeader } from '../components/UI';

const LEVELS = ['village', 'school', 'college', 'taluk', 'district', 'regional', 'state', 'national', 'international'];

// Sample fallback competitions so the calendar/bookmark UX works even in frontend-only preview
const SAMPLE_FALLBACK_COMPETITIONS: Competition[] = [
  {
    id: 9001,
    name: 'District Youth Track Showcase [SAMPLE DEMO]',
    sport_slug: 'athletics',
    level: 'district',
    state: 'Tamil Nadu',
    district: 'Madurai',
    venue: 'Community Track Arena (Demo)',
    event_date: '2027-01-18',
    registration_deadline: '2027-01-10',
    eligibility: 'School & college athletes with age proof',
    age_category: 'U-19',
    gender_category: 'Open',
    fee_amount: 0,
    is_demo: true,
    status: 'upcoming',
    registration_count: 18,
  },
  {
    id: 9002,
    name: 'Rural Talent Open Badminton Day [SAMPLE DEMO]',
    sport_slug: 'badminton',
    level: 'taluk',
    state: 'Tamil Nadu',
    district: 'Coimbatore',
    venue: 'Pollachi Indoor Hall (Demo)',
    event_date: '2027-01-26',
    registration_deadline: '2027-01-19',
    eligibility: 'Taluk residents U-19',
    age_category: 'U-19',
    gender_category: 'All Categories',
    fee_amount: 0,
    is_demo: true,
    status: 'upcoming',
    registration_count: 24,
  },
  {
    id: 9003,
    name: 'Coastal Aquatics Friendly Trial [SAMPLE DEMO]',
    sport_slug: 'swimming',
    level: 'regional',
    state: 'Tamil Nadu',
    district: 'Chennai',
    venue: 'Public Aquatic Pool (Demo)',
    event_date: '2027-02-08',
    registration_deadline: '2027-01-31',
    eligibility: 'District swimmers',
    age_category: 'U-21',
    gender_category: 'Open',
    fee_amount: 0,
    is_demo: true,
    status: 'upcoming',
    registration_count: 12,
  },
];

export const CompetitionsPage: React.FC = () => {
  const { user } = useAuth();
  const { savedEventIds, toggleSavedEvent, isEventSaved } = useAppUI();

  const [competitions, setCompetitions] = useState<Competition[]>([]);
  const [sports, setSports] = useState<Sport[]>([]);
  const [districts, setDistricts] = useState<DistrictEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'calendar'>('grid');
  const [savedOnly, setSavedOnly] = useState(false);

  // Filters
  const [sport, setSport] = useState('all');
  const [level, setLevel] = useState('all');
  const [district, setDistrict] = useState('all');
  const [freeOnly, setFreeOnly] = useState(false);
  const [q, setQ] = useState('');

  // Organizer modals
  const [showCreate, setShowCreate] = useState(false);
  const [regModalComp, setRegModalComp] = useState<Competition | null>(null);
  const [regList, setRegList] = useState<any[]>([]);
  const [newComp, setNewComp] = useState({
    name: '',
    sport_slug: 'athletics',
    level: 'district',
    district: 'Madurai',
    taluk: '',
    venue: '',
    event_date: '2027-06-15',
    registration_deadline: '2027-06-05',
    eligibility: 'Open to eligible athletes with age proof',
    age_category: 'U-19',
    gender_category: 'Open',
    fee_amount: 0,
    fee_notes: 'Free entry',
    description: '',
  });

  useEffect(() => {
    apiFetch<{ sports: Sport[] }>('/sports').then((r) => setSports(r.sports)).catch(() => {});
    apiFetch<{ districts: DistrictEntry[] }>('/locations/tamil-nadu').then((r) => setDistricts(r.districts)).catch(() => {});
  }, []);

  const load = async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (sport !== 'all') qs.set('sport', sport);
      if (level !== 'all') qs.set('level', level);
      if (district !== 'all') qs.set('district', district);
      if (freeOnly) qs.set('free_only', 'true');
      if (q.trim()) qs.set('q', q.trim());
      const res = await apiFetch(`/competitions?${qs.toString()}`);
      setCompetitions(res.competitions || []);
    } catch {
      setCompetitions(SAMPLE_FALLBACK_COMPETITIONS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(load, 150);
    return () => clearTimeout(t);
  }, [sport, level, district, freeOnly, q, user?.id]);

  const displayed = useMemo(() => {
    return competitions.filter((c) => {
      if (savedOnly && !isEventSaved(String(c.id)) && !isEventSaved(`demo-evt-${c.id}`)) return false;
      return true;
    });
  }, [competitions, savedOnly, savedEventIds]);

  const groupedByMonth = useMemo(() => {
    const map: Record<string, Competition[]> = {};
    displayed.forEach((c) => {
      const key = (c.event_date || 'TBA').slice(0, 7);
      if (!map[key]) map[key] = [];
      map[key].push(c);
    });
    return Object.entries(map).sort(([a], [b]) => a.localeCompare(b));
  }, [displayed]);

  const registerComp = async (comp: Competition) => {
    if (!user) {
      setNotice('Please sign in first to register for competitions, or bookmark events locally.');
      return;
    }
    try {
      const res = await apiFetch(`/competitions/${comp.id}/register`, {
        method: 'POST',
        body: JSON.stringify({ category: comp.age_category }),
      });
      setNotice(`Registered for ${res.competition}! Status: ${res.registration_status.toUpperCase()}.`);
      load();
    } catch {
      setNotice('Saved demo registration notice locally (backend offline).');
    }
  };

  const createCompetition = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/competitions', {
      method: 'POST',
      body: JSON.stringify({ ...newComp, fee_amount: Number(newComp.fee_amount) }),
    });
    setShowCreate(false);
    setNotice('Competition published successfully.');
    load();
  };

  const openOrganizerRegs = async (comp: Competition) => {
    setRegModalComp(comp);
    const res = await apiFetch(`/competitions/${comp.id}/registrations`);
    setRegList(res.registrations || []);
  };

  const updateRegStatus = async (regId: number, status: 'approved' | 'waitlisted' | 'rejected') => {
    await apiFetch(`/competitions/registrations/${regId}/status?status=${status}`, { method: 'POST' });
    if (regModalComp) openOrganizerRegs(regModalComp);
  };

  const canOrganize = user && ['organizer', 'admin'].includes(user.role);
  const savedCount = competitions.filter((c) => isEventSaved(String(c.id))).length;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Village → National → International · Sample Calendar"
        title="Sports Competitions & Events"
        description="Discover sample grassroots and championship meets, switch between Card and Calendar layouts, bookmark events for deadline alerts, and track registrations."
        action={
          <div className="flex flex-wrap gap-2">
            <div className="inline-flex p-1 rounded-xl bg-slate-900 border border-slate-800">
              <button
                onClick={() => setViewMode('grid')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  viewMode === 'grid' ? 'accent-bg-soft border' : 'text-slate-400 hover:text-white'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" /> Cards
              </button>
              <button
                onClick={() => setViewMode('calendar')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  viewMode === 'calendar' ? 'accent-bg-soft border' : 'text-slate-400 hover:text-white'
                }`}
              >
                <CalendarDays className="w-3.5 h-3.5" /> Calendar
              </button>
            </div>
            {canOrganize && (
              <button onClick={() => setShowCreate(true)} className="btn-emerald !text-xs">
                <Plus className="w-4 h-4" /> Host Competition
              </button>
            )}
          </div>
        }
      />

      {/* Saved / Deadline alert strip */}
      <div className="rounded-2xl bg-sky-500/10 border border-sky-400/25 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-sky-200">
        <span className="inline-flex items-center gap-2">
          <BellRing className="w-4 h-4 text-sky-400" />
          <strong>Deadline Alerts:</strong> Bookmark any sample event below to add a reminder to your top-bar notification bell. Currently saved: <strong>{savedCount}</strong> visible event(s).
        </span>
        <DemoBadge label="SAMPLE EVENTS" />
      </div>

      {notice && (
        <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/35 px-4 py-3 text-sm text-emerald-200 flex justify-between">
          <span>{notice}</span>
          <button onClick={() => setNotice('')} className="text-xs underline">Dismiss</button>
        </div>
      )}

      <div className="glass-panel rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        <div className="relative lg:col-span-2">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search meets or venues..." className="input-dark pl-10" />
        </div>
        <select value={sport} onChange={(e) => setSport(e.target.value)} className="input-dark">
          <option value="all">All Sports</option>
          {sports.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}
        </select>
        <select value={level} onChange={(e) => setLevel(e.target.value)} className="input-dark">
          <option value="all">All Levels</option>
          {LEVELS.map((l) => <option key={l} value={l}>{l.toUpperCase()}</option>)}
        </select>
        <select value={district} onChange={(e) => setDistrict(e.target.value)} className="input-dark">
          <option value="all">All Districts</option>
          {districts.map((d) => <option key={d.district} value={d.district}>{d.district}</option>)}
        </select>
        <div className="flex gap-2">
          <label className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500/10 border border-emerald-400/25 px-2 text-[11px] font-semibold text-emerald-300 cursor-pointer">
            <input type="checkbox" checked={freeOnly} onChange={(e) => setFreeOnly(e.target.checked)} />
            Free
          </label>
          <label className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-800 border border-slate-700 px-2 text-[11px] font-semibold text-slate-200 cursor-pointer">
            <input type="checkbox" checked={savedOnly} onChange={(e) => setSavedOnly(e.target.checked)} />
            Saved
          </label>
        </div>
      </div>

      {loading ? (
        <LoadingState label="Fetching competitions..." />
      ) : displayed.length === 0 ? (
        <EmptyState
          icon={<Award className="w-6 h-6" />}
          title="No competitions match these filters"
          description="Try clearing Saved Only or widening your district, sport, or level filters."
        />
      ) : viewMode === 'calendar' ? (
        <div className="space-y-6">
          {groupedByMonth.map(([monthKey, evts]) => {
            const label = monthKey === 'TBA' ? 'Date TBA' : new Date(`${monthKey}-01T00:00:00`).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
            return (
              <div key={monthKey} className="glass-panel rounded-2xl p-6">
                <h3 className="text-lg font-bold text-white flex items-center gap-2 mb-4">
                  <CalendarDays className="w-5 h-5 accent-text" />
                  {label}
                  <span className="text-xs font-normal text-slate-400">({evts.length} sample meets)</span>
                </h3>
                <div className="space-y-3">
                  {evts.map((c) => {
                    const saved = isEventSaved(String(c.id));
                    return (
                      <div key={c.id} className="rounded-xl bg-[var(--bg-elevated)] border border-slate-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-start gap-4">
                          <div className="w-14 h-14 rounded-xl accent-bg-soft border flex flex-col items-center justify-center shrink-0">
                            <span className="text-lg font-bold font-mono leading-none">{c.event_date.slice(8, 10)}</span>
                            <span className="text-[10px] uppercase font-semibold">{label.slice(0, 3)}</span>
                          </div>
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="font-bold text-white text-sm">{c.name}</p>
                              {c.is_demo && <DemoBadge label="DEMO" />}
                            </div>
                            <p className="text-xs text-slate-400 mt-1">
                              {c.level.toUpperCase()} · {c.sport_slug} · {c.venue}, {c.district}
                            </p>
                            <p className="text-[11px] text-amber-300 mt-1">
                              Registration Deadline: <strong className="font-mono">{c.registration_deadline}</strong> · {c.age_category}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={() => toggleSavedEvent(String(c.id), c.name, c.registration_deadline)}
                            className="btn-secondary !py-2 !px-3 !text-xs"
                          >
                            {saved ? <BookmarkCheck className="w-4 h-4 accent-text" /> : <Bookmark className="w-4 h-4" />}
                            {saved ? 'Saved' : 'Save'}
                          </button>
                          <button onClick={() => registerComp(c)} className="btn-primary !py-2 !px-3.5 !text-xs">
                            Register
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {displayed.map((c) => {
            const saved = isEventSaved(String(c.id));
            return (
              <div key={c.id} className="glass-panel glass-panel-hover rounded-2xl p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex flex-wrap gap-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-sky-500/15 border border-sky-400/30 text-sky-300">
                        {c.level}
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300">
                        {c.sport_slug}
                      </span>
                      {c.fee_amount === 0 && (
                        <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">
                          FREE ENTRY
                        </span>
                      )}
                      {c.is_demo && <DemoBadge label="DEMO" />}
                    </div>
                    <button
                      onClick={() => toggleSavedEvent(String(c.id), c.name, c.registration_deadline)}
                      className="p-2 rounded-lg bg-slate-800/70 hover:bg-slate-700 text-slate-300 transition"
                      aria-label={saved ? 'Remove bookmark' : 'Bookmark event'}
                    >
                      {saved ? <BookmarkCheck className="w-4 h-4 accent-text" /> : <Bookmark className="w-4 h-4" />}
                    </button>
                  </div>
                  <h3 className="text-lg font-bold text-white mt-2">{c.name}</h3>
                  <p className="text-xs text-slate-400 mt-1 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-sky-400" />
                    {c.venue}, {c.district}
                  </p>
                  <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded-lg bg-[var(--bg-elevated)] p-2.5 border border-slate-800">
                      <p className="text-slate-500 flex items-center gap-1"><Calendar className="w-3 h-3" /> Event Date</p>
                      <p className="text-slate-100 font-semibold font-mono mt-0.5">{c.event_date}</p>
                    </div>
                    <div className="rounded-lg bg-[var(--bg-elevated)] p-2.5 border border-slate-800">
                      <p className="text-slate-500">Reg Deadline</p>
                      <p className="text-amber-300 font-semibold font-mono mt-0.5">{c.registration_deadline}</p>
                    </div>
                  </div>
                  <p className="text-xs text-slate-400 mt-3">
                    Category: <strong className="text-slate-200">{c.age_category} · {c.gender_category}</strong> · Eligibility: <span className="text-slate-300">{c.eligibility || 'Open'}</span>
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-slate-400 inline-flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" /> {c.registration_count || 0} registered
                  </span>
                  <div className="flex gap-2">
                    {canOrganize && (
                      <button onClick={() => openOrganizerRegs(c)} className="btn-secondary !py-1.5 !px-3 !text-xs">
                        Manage Entries
                      </button>
                    )}
                    {c.my_registration_status ? (
                      <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-xs font-bold text-emerald-300 uppercase">
                        <CheckCircle2 className="w-3.5 h-3.5" /> {c.my_registration_status}
                      </span>
                    ) : (
                      <button onClick={() => registerComp(c)} className="btn-primary !py-1.5 !px-4 !text-xs">
                        Register Now
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Competition Modal */}
      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Publish New Competition">
        <form onSubmit={createCompetition} className="space-y-3 text-sm">
          <input required placeholder="Competition Name" value={newComp.name} onChange={(e) => setNewComp({ ...newComp, name: e.target.value })} className="input-dark" />
          <div className="grid grid-cols-2 gap-3">
            <select value={newComp.sport_slug} onChange={(e) => setNewComp({ ...newComp, sport_slug: e.target.value })} className="input-dark">
              {sports.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}
            </select>
            <select value={newComp.level} onChange={(e) => setNewComp({ ...newComp, level: e.target.value })} className="input-dark">
              {LEVELS.map((l) => <option key={l} value={l}>{l.toUpperCase()}</option>)}
            </select>
            <select value={newComp.district} onChange={(e) => setNewComp({ ...newComp, district: e.target.value })} className="input-dark">
              {districts.map((d) => <option key={d.district} value={d.district}>{d.district}</option>)}
            </select>
            <input required placeholder="Venue" value={newComp.venue} onChange={(e) => setNewComp({ ...newComp, venue: e.target.value })} className="input-dark" />
            <div>
              <label className="text-[11px] text-slate-400">Event Date</label>
              <input type="date" required value={newComp.event_date} onChange={(e) => setNewComp({ ...newComp, event_date: e.target.value })} className="input-dark" />
            </div>
            <div>
              <label className="text-[11px] text-slate-400">Deadline</label>
              <input type="date" required value={newComp.registration_deadline} onChange={(e) => setNewComp({ ...newComp, registration_deadline: e.target.value })} className="input-dark" />
            </div>
          </div>
          <input placeholder="Eligibility" value={newComp.eligibility} onChange={(e) => setNewComp({ ...newComp, eligibility: e.target.value })} className="input-dark" />
          <input type="number" min={0} placeholder="Participation Fee (₹0 for free)" value={newComp.fee_amount} onChange={(e) => setNewComp({ ...newComp, fee_amount: Number(e.target.value) })} className="input-dark" />
          <button type="submit" className="btn-emerald w-full">Publish Competition</button>
        </form>
      </Modal>

      <Modal open={Boolean(regModalComp)} onClose={() => setRegModalComp(null)} title={`Registrations — ${regModalComp?.name || ''}`}>
        <div className="space-y-3">
          {regList.length === 0 ? (
            <p className="text-sm text-slate-400">No athletes registered yet.</p>
          ) : (
            regList.map((r) => (
              <div key={r.id} className="rounded-xl bg-[var(--bg-elevated)] border border-slate-800 p-3 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-white">{r.athlete_name}</p>
                  <p className="text-xs text-slate-400">{r.district || 'TN'} · {r.age || '—'}y · {r.gender || '—'} · Status: {r.status}</p>
                </div>
                <div className="flex gap-1.5">
                  <button onClick={() => updateRegStatus(r.id, 'approved')} className="btn-emerald !py-1 !px-2 !text-xs">Approve</button>
                  <button onClick={() => updateRegStatus(r.id, 'waitlisted')} className="btn-secondary !py-1 !px-2 !text-xs">Waitlist</button>
                  <button onClick={() => updateRegStatus(r.id, 'rejected')} className="btn-secondary !py-1 !px-2 !text-xs text-rose-300">Reject</button>
                </div>
              </div>
            ))
          )}
        </div>
      </Modal>
    </div>
  );
};
