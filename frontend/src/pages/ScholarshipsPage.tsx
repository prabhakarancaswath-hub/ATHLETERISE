import React, { useEffect, useState } from 'react';
import { ExternalLink, GraduationCap, Plus, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../lib/api';
import type { Scholarship } from '../types';
import { LoadingState, Modal, PageHeader, VerifiedBadge } from '../components/UI';

export const ScholarshipsPage: React.FC = () => {
  const { user } = useAuth();
  const [items, setItems] = useState<Scholarship[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [ruralOnly, setRuralOnly] = useState(false);
  const [stateFilter, setStateFilter] = useState('all');
  const [catFilter, setCatFilter] = useState('all');
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    title: '',
    category: 'Government Scholarship',
    organization: '',
    eligibility: '',
    benefits: '',
    state_focus: 'Tamil Nadu',
    rural_priority: true,
    deadline_text: 'Verify active dates on official portal',
    application_url: '',
    source_url: '',
  });

  const load = async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (ruralOnly) qs.set('rural_only', 'true');
      if (stateFilter !== 'all') qs.set('state', stateFilter);
      if (catFilter !== 'all') qs.set('category', catFilter);
      if (q.trim()) qs.set('q', q.trim());
      const res = await apiFetch(`/scholarships?${qs.toString()}`);
      setItems(res.scholarships || []);
      setCategories(res.categories || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(load, 150);
    return () => clearTimeout(t);
  }, [ruralOnly, stateFilter, catFilter, q]);

  const publish = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/scholarships', { method: 'POST', body: JSON.stringify(form) });
    setShowAdd(false);
    load();
  };

  const canPublish = user && ['admin', 'organizer', 'academy'].includes(user.role);

  return (
    <div>
      <PageHeader
        eyebrow="Verified Official Government Portals"
        title="Scholarships, Hostels & Sponsorships"
        description="Direct links to Khelo India, SDAT Tamil Nadu Sports Hostels, SAI/TOPS, MYAS awards & NSP portals. Always check the official source link for live cycle deadlines."
        action={
          canPublish && (
            <button onClick={() => setShowAdd(true)} className="btn-emerald !text-xs">
              <Plus className="w-4 h-4" /> Publish Opportunity
            </button>
          )
        }
      />

      <div className="glass-panel rounded-2xl p-4 mb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search Khelo India, SDAT..." className="input-dark pl-10" />
        </div>
        <select value={stateFilter} onChange={(e) => setStateFilter(e.target.value)} className="input-dark">
          <option value="all">All India + Tamil Nadu</option>
          <option value="Tamil Nadu">Tamil Nadu Focus</option>
          <option value="All India">All India</option>
        </select>
        <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="input-dark">
          <option value="all">All Categories</option>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <label className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500/10 border border-emerald-400/25 px-3 text-xs font-semibold text-emerald-300 cursor-pointer">
          <input type="checkbox" checked={ruralOnly} onChange={(e) => setRuralOnly(e.target.checked)} />
          Rural & Equity Priority Only
        </label>
      </div>

      {loading ? (
        <LoadingState label="Loading scholarship portals..." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {items.map((s) => (
            <div key={s.id} className="glass-panel glass-panel-hover rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <VerifiedBadge status={s.verification_status} />
                  {s.rural_priority && (
                    <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300">
                      Rural Priority
                    </span>
                  )}
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                    {s.state_focus}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-white flex items-start gap-2">
                  <GraduationCap className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
                  {s.title}
                </h3>
                <p className="text-xs font-semibold text-sky-300 mt-1">{s.organization} · {s.category}</p>
                <div className="mt-3 space-y-2 text-xs text-slate-300">
                  <p><strong className="text-slate-100">Eligibility:</strong> {s.eligibility}</p>
                  <p><strong className="text-slate-100">Support:</strong> {s.benefits}</p>
                  <p className="text-amber-200"><strong>Timeline:</strong> {s.deadline_text}</p>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-800 flex flex-wrap gap-2">
                {s.application_url && (
                  <a href={s.application_url} target="_blank" rel="noreferrer" className="btn-primary !py-2 !px-4 !text-xs">
                    Official Application Portal <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
                {s.source_url && s.source_url !== s.application_url && (
                  <a href={s.source_url} target="_blank" rel="noreferrer" className="btn-secondary !py-2 !px-3.5 !text-xs">
                    Source Info <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Publish Scholarship / Opportunity">
        <form onSubmit={publish} className="space-y-3 text-sm">
          <input required placeholder="Programme Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input-dark" />
          <input required placeholder="Organization" value={form.organization} onChange={(e) => setForm({ ...form, organization: e.target.value })} className="input-dark" />
          <textarea required rows={2} placeholder="Eligibility Criteria" value={form.eligibility} onChange={(e) => setForm({ ...form, eligibility: e.target.value })} className="input-dark" />
          <textarea required rows={2} placeholder="Benefits & Financial Support" value={form.benefits} onChange={(e) => setForm({ ...form, benefits: e.target.value })} className="input-dark" />
          <input placeholder="Official Application URL" value={form.application_url} onChange={(e) => setForm({ ...form, application_url: e.target.value })} className="input-dark" />
          <input placeholder="Deadline Notice" value={form.deadline_text} onChange={(e) => setForm({ ...form, deadline_text: e.target.value })} className="input-dark" />
          <button type="submit" className="btn-emerald w-full">Publish Opportunity</button>
        </form>
      </Modal>
    </div>
  );
};
