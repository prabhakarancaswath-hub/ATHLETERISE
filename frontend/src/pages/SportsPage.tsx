import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Compass,
  ExternalLink,
  MapPin,
  Search,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import { apiFetch } from '../lib/api';
import type { Sport } from '../types';
import { DemoBadge, EmptyState, LoadingState, Modal, PageHeader } from '../components/UI';

export const SportsPage: React.FC = () => {
  const [sports, setSports] = useState<Sport[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCat, setSelectedCat] = useState('all');
  const [olympicOnly, setOlympicOnly] = useState(false);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [activeOpp, setActiveOpp] = useState<any>(null);

  const loadSports = async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (selectedCat !== 'all') qs.set('category', selectedCat);
      if (olympicOnly) qs.set('olympic_only', 'true');
      if (query.trim()) qs.set('q', query.trim());
      const res = await apiFetch(`/sports?${qs.toString()}`);
      setSports(res.sports || []);
      setCategories(res.categories || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(loadSports, 150);
    return () => clearTimeout(t);
  }, [selectedCat, olympicOnly, query]);

  const openOpportunities = async (slug: string) => {
    const res = await apiFetch(`/sports/${slug}/opportunities`);
    setActiveOpp(res);
  };

  return (
    <div>
      <PageHeader
        eyebrow="31+ Olympic & Recognized Disciplines"
        title="Sports Discovery"
        description="Choose your sport to unlock personalized free facilities, upcoming competitions, beginner tips, essential gear lists, coaches, and official federation record portals."
      />

      {/* Search & Filter bar */}
      <div className="glass-panel rounded-2xl p-4 mb-6 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Athletics, Swimming, Kabaddi, Archery, Surfing..."
              className="input-dark pl-10"
            />
          </div>
          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--bg-elevated)] border border-slate-700/70 text-xs font-semibold text-slate-200 cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={olympicOnly}
              onChange={(e) => setOlympicOnly(e.target.checked)}
            />
            Olympic / Paralympic Only
          </label>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => setSelectedCat('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition ${
              selectedCat === 'all'
                ? 'bg-sky-500 text-white'
                : 'bg-slate-800/70 text-slate-300 hover:bg-slate-700'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCat(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition ${
                selectedCat === cat
                  ? 'bg-sky-500 text-white'
                  : 'bg-slate-800/70 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <LoadingState label="Loading sports catalog..." />
      ) : sports.length === 0 ? (
        <EmptyState
          icon={<Compass className="w-6 h-6" />}
          title="No matching sports found"
          description="Try clearing your search or category filter to explore all 31 disciplines."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {sports.map((sport) => (
            <div
              key={sport.slug}
              className="glass-panel glass-panel-hover rounded-2xl p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <span
                      className="inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border mb-2"
                      style={{
                        color: sport.accent_color,
                        borderColor: `${sport.accent_color}55`,
                        backgroundColor: `${sport.accent_color}18`,
                      }}
                    >
                      {sport.olympic_status}
                    </span>
                    <h3 className="text-xl font-bold text-white">{sport.name}</h3>
                    <p className="text-xs text-slate-400">{sport.category}</p>
                  </div>
                  <span className="text-[11px] font-mono bg-slate-800/80 text-slate-300 px-2 py-1 rounded-lg border border-slate-700">
                    {sport.scoring_type.toUpperCase()} ({sport.scoring_unit})
                  </span>
                </div>

                <p className="text-sm text-slate-300 leading-relaxed">{sport.description}</p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {sport.disciplines.slice(0, 4).map((d) => (
                    <span key={d} className="text-[11px] px-2 py-0.5 rounded-md bg-[var(--bg-elevated)] border border-slate-800 text-slate-300">
                      {d}
                    </span>
                  ))}
                  {sport.disciplines.length > 4 && (
                    <span className="text-[11px] px-2 py-0.5 rounded-md text-slate-500">
                      +{sport.disciplines.length - 4} more
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-800/80 flex items-center justify-between gap-2">
                <button
                  onClick={() => openOpportunities(sport.slug)}
                  className="btn-primary !py-2 !px-3.5 !text-xs flex-1"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Personalized Pathway
                </button>
                <Link
                  to={`/leaderboard?sport=${sport.slug}`}
                  className="btn-secondary !py-2 !px-3 !text-xs"
                  title="Open sport leaderboard"
                >
                  <Trophy className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Sport Opportunities Modal */}
      <Modal
        open={Boolean(activeOpp)}
        onClose={() => setActiveOpp(null)}
        title={activeOpp ? `${activeOpp.sport.name} — Opportunities & Starter Guide` : ''}
        maxWidth="max-w-2xl"
      >
        {activeOpp && (
          <div className="space-y-5 text-sm">
            <div className="rounded-xl bg-emerald-500/10 border border-emerald-400/25 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-300 mb-1">Beginner Tip</p>
              <p className="text-slate-200">{activeOpp.sport.beginner_tip}</p>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Essential Starter Equipment</h4>
              <div className="flex flex-wrap gap-2">
                {activeOpp.sport.equipment_needed.map((eq: string) => (
                  <span key={eq} className="px-2.5 py-1 rounded-lg bg-[var(--bg-elevated)] border border-slate-700 text-xs text-slate-200">
                    {eq}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-sky-400" /> Facilities Supporting {activeOpp.sport.name}
              </h4>
              {activeOpp.facilities.length === 0 ? (
                <p className="text-xs text-slate-500">No facilities tagged yet. Browse the Facilities map to discover multi-sport grounds.</p>
              ) : (
                <div className="space-y-2">
                  {activeOpp.facilities.map((f: any) => (
                    <div key={f.id} className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-elevated)] border border-slate-800">
                      <div>
                        <p className="font-semibold text-white text-xs">{f.name}</p>
                        <p className="text-[11px] text-slate-400">{f.facility_type} · {f.district}</p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {Boolean(f.is_free) && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">FREE</span>
                        )}
                        {Boolean(f.is_demo) && <DemoBadge label="DEMO" />}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-emerald-400" /> Coaches & Academies
              </h4>
              {activeOpp.coaches.length === 0 ? (
                <p className="text-xs text-slate-500">Connect with coaches via the Athlete Dashboard.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {activeOpp.coaches.map((c: any) => (
                    <div key={c.id} className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-slate-800">
                      <p className="font-semibold text-white text-xs">{c.full_name}</p>
                      <p className="text-[11px] text-slate-400">{c.district || 'TN'} · {c.specialization || c.primary_sport}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2.5 pt-3 border-t border-slate-800">
              <Link to={`/ai-coach?sport=${activeOpp.sport.slug}`} className="btn-primary !text-xs">
                Generate AI Training Plan <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link to={`/facilities?sport=${activeOpp.sport.slug}`} className="btn-emerald !text-xs">
                View on Map
              </Link>
              {activeOpp.sport.official_records_url && (
                <a
                  href={activeOpp.sport.official_records_url}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary !text-xs"
                >
                  Official Federation <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
