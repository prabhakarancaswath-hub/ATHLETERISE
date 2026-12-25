import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Crown,
  ExternalLink,
  Medal,
  Minus,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../lib/api';
import { SHOWCASE_LEADERBOARD, type ShowcaseRankEntry } from '../data/sportsTechMockData';
import type { DistrictEntry, LeaderboardRow, Sport } from '../types';
import { DemoBadge, EmptyState, LoadingState, Modal, PageHeader, VerifiedBadge } from '../components/UI';

const RECORD_TIERS = [
  { value: 'all', label: 'All Record Tiers' },
  { value: 'personal_best', label: 'Personal Best' },
  { value: 'local_record', label: 'Local Record' },
  { value: 'district_record', label: 'District Record' },
  { value: 'state_record', label: 'State Record' },
  { value: 'national_record', label: 'National Record' },
  { value: 'world_record', label: 'World Record' },
  { value: 'olympic_record', label: 'Olympic Record' },
];

const MovementBadge: React.FC<{ entry: ShowcaseRankEntry }> = ({ entry }) => {
  if (entry.movement === 'up') {
    return (
      <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-lime-300 bg-lime-500/15 px-2 py-0.5 rounded-full">
        <ArrowUpRight className="w-3 h-3" /> +{entry.movementDelta}
      </span>
    );
  }
  if (entry.movement === 'down') {
    return (
      <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-rose-300 bg-rose-500/15 px-2 py-0.5 rounded-full">
        <ArrowDownRight className="w-3 h-3" /> -{entry.movementDelta}
      </span>
    );
  }
  if (entry.movement === 'new') {
    return (
      <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-sky-300 bg-sky-500/15 px-2 py-0.5 rounded-full uppercase">
        <Sparkles className="w-3 h-3" /> New
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-slate-400">
      <Minus className="w-3 h-3" /> —
    </span>
  );
};

export const LeaderboardPage: React.FC = () => {
  const { user } = useAuth();
  const [params] = useSearchParams();

  // Mode toggle: Competitive Demo Showcase (gaming podium) vs Live Database Records
  const [boardMode, setBoardMode] = useState<'showcase' | 'live'>('showcase');

  // Showcase states
  const [regionTab, setRegionTab] = useState<'Regional' | 'State' | 'National' | 'International'>('Regional');
  const [eventFilter, setEventFilter] = useState('All');
  const [ageFilter, setAgeFilter] = useState('All');
  const [searchAthlete, setSearchAthlete] = useState('');

  // Live backend leaderboard states (preserved intact)
  const [sports, setSports] = useState<Sport[]>([]);
  const [districts, setDistricts] = useState<DistrictEntry[]>([]);
  const [sport, setSport] = useState(params.get('sport') || 'athletics');
  const [discipline, setDiscipline] = useState('all');
  const [level, setLevel] = useState('all');
  const [district, setDistrict] = useState('all');
  const [taluk, setTaluk] = useState('all');
  const [gender, setGender] = useState('all');
  const [ageCat, setAgeCat] = useState('all');
  const [season, setSeason] = useState('all');
  const [recordTier, setRecordTier] = useState('all');
  const [tab, setTab] = useState<'verified' | 'unverified'>('verified');

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [showSubmit, setShowSubmit] = useState(false);
  const [submitMsg, setSubmitMsg] = useState('');
  const [form, setForm] = useState({
    sport_slug: 'athletics',
    event_discipline: '100m Sprint',
    score_value: '',
    level: 'village',
    district: 'Madurai',
    taluk: '',
    gender_category: 'Male',
    age_category: 'U-20',
    season: '2026',
    notes: '',
  });

  useEffect(() => {
    apiFetch<{ sports: Sport[] }>('/sports').then((r) => setSports(r.sports)).catch(() => {});
    apiFetch<{ districts: DistrictEntry[] }>('/locations/tamil-nadu').then((r) => setDistricts(r.districts)).catch(() => {});
  }, []);

  const loadBoard = async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ sport, verification_tab: 'all_separated' });
      if (discipline !== 'all') qs.set('discipline', discipline);
      if (level !== 'all') qs.set('level', level);
      if (district !== 'all') qs.set('district', district);
      if (taluk !== 'all') qs.set('taluk', taluk);
      if (gender !== 'all') qs.set('gender', gender);
      if (ageCat !== 'all') qs.set('age_category', ageCat);
      if (season !== 'all') qs.set('season', season);
      if (recordTier !== 'all') qs.set('record_tier', recordTier);
      const res = await apiFetch(`/leaderboard?${qs.toString()}`);
      setData(res);
    } catch {
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (boardMode === 'live') {
      loadBoard();
    }
  }, [boardMode, sport, discipline, level, district, taluk, gender, ageCat, season, recordTier]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch('/leaderboard/submit', {
      method: 'POST',
      body: JSON.stringify({ ...form, score_value: Number(form.score_value) }),
    });
    setShowSubmit(false);
    setSubmitMsg(`Submitted! Status: ${res.verification_status}. Unofficial submissions stay separated until verified by an organizer.`);
    setBoardMode('live');
    setTab('unverified');
    loadBoard();
  };

  const showcaseRows = useMemo(() => {
    return SHOWCASE_LEADERBOARD.filter((entry) => {
      if (entry.region !== regionTab) return false;
      if (eventFilter !== 'All' && entry.event !== eventFilter) return false;
      if (ageFilter !== 'All' && entry.ageCategory !== ageFilter) return false;
      if (searchAthlete.trim()) {
        const q = searchAthlete.toLowerCase();
        if (!entry.name.toLowerCase().includes(q) && !entry.district.toLowerCase().includes(q)) return false;
      }
      return true;
    }).sort((a, b) => a.rank - b.rank);
  }, [regionTab, eventFilter, ageFilter, searchAthlete]);

  const podiumTop3 = useMemo(() => {
    const first = showcaseRows[0];
    const second = showcaseRows[1];
    const third = showcaseRows[2];
    return [second, first, third].filter(Boolean) as ShowcaseRankEntry[];
  }, [showcaseRows]);

  const selectedDistrict = districts.find((d) => d.district === district);
  const rows: LeaderboardRow[] = tab === 'verified' ? data?.verified_results || [] : data?.unverified_submissions || [];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Competitive Rankings · Fair & Verified Play"
        title="Sports Leaderboard"
        description="Explore the animated Regional-to-International demo podium or switch to the live database view with strict separation of officially verified records."
        action={
          <div className="flex flex-wrap gap-2">
            {user && (
              <button onClick={() => setShowSubmit(true)} className="btn-primary !text-xs">
                <Plus className="w-4 h-4" /> Submit Performance
              </button>
            )}
          </div>
        }
      />

      {/* Mode Switcher */}
      <div className="inline-flex p-1.5 rounded-2xl bg-slate-900/90 border border-slate-800 gap-1">
        <button
          onClick={() => setBoardMode('showcase')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
            boardMode === 'showcase' ? 'accent-bg-soft border' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Trophy className="w-4 h-4" /> Podium Showcase [DEMO]
        </button>
        <button
          onClick={() => setBoardMode('live')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
            boardMode === 'live' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          <ShieldCheck className="w-4 h-4" /> Live DB Records (Verified)
        </button>
      </div>

      {submitMsg && (
        <div className="rounded-xl bg-amber-500/15 border border-amber-400/35 px-4 py-3 text-sm text-amber-200">
          {submitMsg}
        </div>
      )}

      {/* ---------------- GAMING-INSPIRED PODIUM SHOWCASE [DEMO] ---------------- */}
      {boardMode === 'showcase' && (
        <div className="space-y-6">
          <div className="rounded-xl bg-amber-500/10 border border-amber-400/25 px-4 py-2.5 text-xs text-amber-200 flex items-center justify-between flex-wrap gap-2">
            <span>
              <strong>Fictional Demo Rankings:</strong> All athletes and scores below are illustrative placeholders celebrating healthy, safe progression.
            </span>
            <DemoBadge label="FICTIONAL DEMO" />
          </div>

          {/* Tier tabs + Filters */}
          <div className="glass-panel rounded-2xl p-4 space-y-3">
            <div className="flex flex-wrap gap-2">
              {(['Regional', 'State', 'National', 'International'] as const).map((reg) => (
                <button
                  key={reg}
                  onClick={() => setRegionTab(reg)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                    regionTab === reg ? 'btn-primary !py-2 !px-4 !text-xs' : 'bg-slate-800/80 text-slate-300 hover:text-white'
                  }`}
                >
                  {reg}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  value={searchAthlete}
                  onChange={(e) => setSearchAthlete(e.target.value)}
                  placeholder="Search athlete or district..."
                  className="input-dark pl-10 !text-xs"
                />
              </div>
              <select value={eventFilter} onChange={(e) => setEventFilter(e.target.value)} className="input-dark !text-xs">
                <option value="All">All Events</option>
                <option value="100m Sprint">100m Sprint</option>
                <option value="200m Sprint">200m Sprint</option>
                <option value="400m Run">400m Run</option>
              </select>
              <select value={ageFilter} onChange={(e) => setAgeFilter(e.target.value)} className="input-dark !text-xs">
                <option value="All">All Age Categories</option>
                <option value="U-19">U-19</option>
                <option value="U-20">U-20</option>
                <option value="U-21">U-21</option>
                <option value="Open">Open</option>
              </select>
            </div>
          </div>

          {/* Animated Top-3 Podium */}
          {podiumTop3.length > 0 && (
            <div className="glass-panel rounded-3xl p-6 sm:p-8">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Crown className="w-5 h-5 text-amber-400" />
                  {regionTab} Top-3 Podium [DEMO]
                </h3>
                <span className="text-xs text-slate-400">Healthy progress beats unsafe intensity</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                {podiumTop3.map((entry) => {
                  const isFirst = entry.rank === 1;
                  const isSecond = entry.rank === 2;
                  const pedestalHeight = isFirst ? 'sm:h-44' : isSecond ? 'sm:h-32' : 'sm:h-24';
                  const ringColor = isFirst
                    ? 'border-amber-400/60 bg-gradient-to-t from-amber-500/20 via-amber-500/5 to-transparent'
                    : isSecond
                    ? 'border-slate-300/40 bg-gradient-to-t from-slate-300/15 to-transparent'
                    : 'border-orange-400/40 bg-gradient-to-t from-orange-500/15 to-transparent';

                  return (
                    <motion.div
                      key={entry.id}
                      initial={{ opacity: 0, y: 24 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.45, delay: isFirst ? 0.1 : 0.2 }}
                      className={`flex flex-col items-center text-center ${isFirst ? 'order-1 sm:order-2' : isSecond ? 'order-2 sm:order-1' : 'order-3'}`}
                    >
                      <div className="mb-3">
                        {isFirst && <Crown className="w-7 h-7 text-amber-400 mx-auto mb-1" />}
                        <div className={`w-14 h-14 rounded-2xl mx-auto flex items-center justify-center font-bold font-mono text-lg border-2 ${isFirst ? 'bg-amber-500/20 border-amber-400 text-amber-200' : isSecond ? 'bg-slate-700 border-slate-300 text-white' : 'bg-orange-500/20 border-orange-400 text-orange-200'}`}>
                          #{entry.rank}
                        </div>
                        <p className="font-bold text-white text-sm mt-2">{entry.name.replace(' [Fictional DEMO]', '')}</p>
                        <p className="text-[11px] text-slate-400">{entry.district} · {entry.event}</p>
                        <p className="font-mono text-base font-bold accent-text mt-1">{entry.score}</p>
                        <div className="mt-1"><MovementBadge entry={entry} /></div>
                      </div>
                      <div className={`w-full rounded-t-2xl border-t border-x p-3 flex flex-col justify-center ${pedestalHeight} ${ringColor}`}>
                        <p className="font-mono font-bold text-white text-lg">{entry.points} pts</p>
                        <p className="text-[10px] uppercase tracking-wider text-slate-300">{entry.badge}</p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Athlete Profile Ranking Cards */}
          {showcaseRows.length === 0 ? (
            <EmptyState
              icon={<Trophy className="w-6 h-6" />}
              title="No matching demo athletes"
              description="Try clearing your search or switching event/age filters."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {showcaseRows.map((entry) => (
                <div key={entry.id} className="glass-panel glass-panel-hover rounded-2xl p-5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-11 h-11 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center font-mono font-bold text-white shrink-0">
                      #{entry.rank}
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-white text-sm truncate">{entry.name}</p>
                      <p className="text-xs text-slate-400 truncate">
                        {entry.district} · {entry.event} · {entry.ageCategory}
                      </p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <MovementBadge entry={entry} />
                        <span className="text-[10px] text-slate-400">{entry.badge}</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono font-bold accent-text text-sm">{entry.score}</p>
                    <p className="text-[11px] text-slate-400 font-mono">{entry.points} pts</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ---------------- LIVE BACKEND DATABASE RECORDS (PRESERVED) ---------------- */}
      {boardMode === 'live' && (
        <div className="space-y-5">
          <div className="glass-panel rounded-2xl p-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            <select value={sport} onChange={(e) => { setSport(e.target.value); setDiscipline('all'); }} className="input-dark">
              {sports.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}
            </select>
            <select value={discipline} onChange={(e) => setDiscipline(e.target.value)} className="input-dark">
              <option value="all">All Disciplines</option>
              {(data?.available_disciplines || []).map((d: string) => <option key={d} value={d}>{d}</option>)}
            </select>
            <select value={level} onChange={(e) => setLevel(e.target.value)} className="input-dark">
              <option value="all">All Geo Levels</option>
              <option value="village">Village Level</option>
              <option value="taluk">Taluk Level</option>
              <option value="district">District Level</option>
              <option value="regional">Regional Level</option>
              <option value="state">State Level</option>
              <option value="national">National Level</option>
              <option value="international">International Level</option>
            </select>
            <select value={district} onChange={(e) => { setDistrict(e.target.value); setTaluk('all'); }} className="input-dark">
              <option value="all">All 38 TN Districts</option>
              {districts.map((d) => <option key={d.district} value={d.district}>{d.district}</option>)}
            </select>
            <select value={taluk} onChange={(e) => setTaluk(e.target.value)} className="input-dark" disabled={district === 'all'}>
              <option value="all">{district === 'all' ? 'Pick District for Taluk' : 'All Taluks'}</option>
              {(selectedDistrict?.taluks || []).map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <select value={gender} onChange={(e) => setGender(e.target.value)} className="input-dark">
              <option value="all">All Genders</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Open">Open</option>
            </select>
            <select value={ageCat} onChange={(e) => setAgeCat(e.target.value)} className="input-dark">
              <option value="all">All Ages</option>
              <option value="U-17">U-17</option>
              <option value="U-19">U-19</option>
              <option value="U-20">U-20</option>
              <option value="U-21">U-21</option>
              <option value="Open">Open</option>
            </select>
            <select value={season} onChange={(e) => setSeason(e.target.value)} className="input-dark">
              <option value="all">All Seasons</option>
              <option value="2026">2026</option>
              <option value="2025">2025</option>
            </select>
            <select value={recordTier} onChange={(e) => setRecordTier(e.target.value)} className="input-dark sm:col-span-2">
              {RECORD_TIERS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="inline-flex p-1 rounded-xl bg-slate-900 border border-slate-800">
              <button
                onClick={() => setTab('verified')}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition ${
                  tab === 'verified' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                <ShieldCheck className="w-4 h-4" />
                Verified ({data?.verified_results?.length || 0})
              </button>
              <button
                onClick={() => setTab('unverified')}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition ${
                  tab === 'unverified' ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                <AlertTriangle className="w-4 h-4" />
                Self-Submitted ({data?.unverified_submissions?.length || 0})
              </button>
            </div>

            {data?.official_records_url && (
              <a href={data.official_records_url} target="_blank" rel="noreferrer" className="text-xs font-semibold text-sky-400 hover:underline inline-flex items-center gap-1">
                Verify Official Records Portal <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>

          {data?.official_notice && (
            <div className="rounded-xl bg-sky-500/10 border border-sky-400/30 p-4 text-sm text-sky-200">
              {data.official_notice}
            </div>
          )}

          {loading ? (
            <LoadingState label="Ranking database performances..." />
          ) : rows.length === 0 ? (
            <EmptyState
              icon={<Trophy className="w-6 h-6" />}
              title="No live DB records for this filter"
              description="Start the ATHLETIX FastAPI backend to browse database records, or switch to the Podium Showcase [DEMO] tab above."
            />
          ) : (
            <div className="glass-panel rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-[var(--bg-elevated)] border-b border-slate-800 text-xs uppercase tracking-wider text-slate-400">
                    <tr>
                      <th className="px-5 py-3.5">{tab === 'verified' ? 'Rank' : 'Status'}</th>
                      <th className="px-5 py-3.5">Athlete</th>
                      <th className="px-5 py-3.5">Discipline</th>
                      <th className="px-5 py-3.5">Score</th>
                      <th className="px-5 py-3.5">Location & Level</th>
                      <th className="px-5 py-3.5">Tier</th>
                      <th className="px-5 py-3.5">Verification</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {rows.map((r) => (
                      <tr key={r.id} className="hover:bg-slate-800/40 transition">
                        <td className="px-5 py-4 font-mono font-bold">
                          {tab === 'verified' ? (
                            <span className="inline-flex items-center gap-1.5">
                              {r.rank && r.rank <= 3 && (
                                <Medal className={`w-4 h-4 ${r.rank === 1 ? 'text-amber-400' : r.rank === 2 ? 'text-slate-300' : 'text-orange-400'}`} />
                              )}
                              #{r.rank}
                            </span>
                          ) : (
                            <span className="text-amber-300 text-xs uppercase">—</span>
                          )}
                        </td>
                        <td className="px-5 py-4">
                          {r.share_slug ? (
                            <Link to={`/p/${r.share_slug}`} className="font-semibold text-white hover:underline">
                              {r.athlete_name}
                            </Link>
                          ) : (
                            <span className="font-semibold text-white">{r.athlete_name}</span>
                          )}
                          <div className="flex items-center gap-1.5 mt-1">
                            {r.is_rural && <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 font-semibold">Rural</span>}
                            {r.is_demo && <DemoBadge label="DEMO" />}
                          </div>
                        </td>
                        <td className="px-5 py-4 text-slate-300">
                          <p>{r.event_discipline}</p>
                          <p className="text-xs text-slate-500">{r.gender_category} · {r.age_category}</p>
                        </td>
                        <td className="px-5 py-4 font-mono font-bold accent-text text-base">{r.score_display}</td>
                        <td className="px-5 py-4 text-xs text-slate-300">
                          <p className="font-semibold uppercase text-slate-200">{r.level}</p>
                          <p className="text-slate-400">{r.taluk ? `${r.taluk}, ` : ''}{r.district || 'TN'}</p>
                        </td>
                        <td className="px-5 py-4 text-xs uppercase font-semibold text-slate-300">
                          {r.record_tier.replace('_', ' ')}
                        </td>
                        <td className="px-5 py-4"><VerifiedBadge status={r.verification_status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      <Modal open={showSubmit} onClose={() => setShowSubmit(false)} title="Submit Performance Mark">
        <form onSubmit={handleSubmit} className="space-y-3 text-sm">
          <p className="text-xs text-amber-300 bg-amber-500/10 border border-amber-400/25 rounded-lg p-3">
            Athlete submissions are tagged <strong>Self-Submitted</strong> and never overwrite verified records until confirmed by an authorized organizer.
          </p>
          <select value={form.sport_slug} onChange={(e) => setForm({ ...form, sport_slug: e.target.value })} className="input-dark">
            {sports.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}
          </select>
          <input required placeholder="Discipline (e.g. 100m Sprint)" value={form.event_discipline} onChange={(e) => setForm({ ...form, event_discipline: e.target.value })} className="input-dark" />
          <input type="number" step="0.01" required placeholder="Numeric Score" value={form.score_value} onChange={(e) => setForm({ ...form, score_value: e.target.value })} className="input-dark" />
          <div className="grid grid-cols-2 gap-3">
            <select value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })} className="input-dark">
              <option value="village">Village</option>
              <option value="taluk">Taluk</option>
              <option value="district">District</option>
              <option value="state">State</option>
            </select>
            <select value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} className="input-dark">
              {districts.map((d) => <option key={d.district} value={d.district}>{d.district}</option>)}
            </select>
          </div>
          <button type="submit" className="btn-primary w-full">Submit as Personal Best</button>
        </form>
      </Modal>
    </div>
  );
};
