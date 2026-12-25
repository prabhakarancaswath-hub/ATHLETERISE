import React, { useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Handshake,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { SPONSOR_OPPORTUNITIES, type SponsorOpportunity } from '../data/sportsTechMockData';
import { useAppUI } from '../context/AppUIContext';
import { DemoBadge, Modal, PageHeader } from '../components/UI';

const TYPES = ['All', 'Equipment Sponsorship', 'Training Assistance', 'Competition Travel', 'Scholarship Demo'];

export const SponsorsPage: React.FC = () => {
  const { savedSponsorIds, toggleSavedSponsor, addNotification } = useAppUI();
  const [typeFilter, setTypeFilter] = useState('All');
  const [q, setQ] = useState('');
  const [activeOpp, setActiveOpp] = useState<SponsorOpportunity | null>(null);
  const [appliedIds, setAppliedIds] = useState<string[]>([]);
  const [isUnder18, setIsUnder18] = useState(true);
  const [guardianEmail, setGuardianEmail] = useState('');
  const [guardianConsent, setGuardianConsent] = useState(false);
  const [note, setNote] = useState('');
  const [feedback, setFeedback] = useState('');

  const filtered = SPONSOR_OPPORTUNITIES.filter((sp) => {
    if (typeFilter !== 'All' && sp.type !== typeFilter) return false;
    if (q.trim()) {
      const s = q.toLowerCase();
      return (
        sp.title.toLowerCase().includes(s) ||
        sp.sponsorName.toLowerCase().includes(s) ||
        sp.summary.toLowerCase().includes(s)
      );
    }
    return true;
  });

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeOpp) return;
    if (isUnder18 && (!guardianConsent || !guardianEmail.trim())) return;

    setAppliedIds((prev) => (prev.includes(activeOpp.id) ? prev : [...prev, activeOpp.id]));
    addNotification({
      title: 'Demo Sponsorship Interest Sent',
      message: `Saved local request for "${activeOpp.title}"${isUnder18 ? ' with guardian contact safeguard.' : '.'}`,
      type: 'safeguard',
    });
    setFeedback(`Demo interest logged for "${activeOpp.title}" (local frontend state only).`);
    setActiveOpp(null);
    setNote('');
    setGuardianConsent(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Fictional Demo Profiles · Privacy & Guardian Safeguards"
        title="Sponsor & Support Discovery"
        description="Explore demonstration pathways for equipment grants, training assistance, travel stipends, and youth scholarships. Real official government portals are linked separately in Scholarships."
      />

      {feedback && (
        <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/35 px-4 py-3 text-sm text-emerald-200 flex justify-between">
          <span>{feedback}</span>
          <button onClick={() => setFeedback('')} className="text-xs underline">Dismiss</button>
        </div>
      )}

      <div className="rounded-2xl bg-sky-500/10 border border-sky-400/25 p-4 flex items-start gap-3 text-xs text-sky-200">
        <ShieldCheck className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
        <p>
          <strong>Guardian Safeguard & Honesty Notice:</strong> All sponsors below are fictional demonstration organizations (not real corporate offers). Athletes under 18 must provide guardian confirmation before submitting interest.
        </p>
      </div>

      <div className="glass-panel rounded-2xl p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search equipment, travel, scholarship demos..." className="input-dark pl-10" />
        </div>
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="input-dark sm:w-64">
          {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((sp) => {
          const isSaved = savedSponsorIds.includes(sp.id);
          const isApplied = appliedIds.includes(sp.id);
          return (
            <div key={sp.id} className="glass-panel glass-panel-hover rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex flex-wrap gap-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full accent-bg-soft border">
                      {sp.type}
                    </span>
                    <DemoBadge label="DEMO" />
                  </div>
                  <button
                    onClick={() => toggleSavedSponsor(sp.id, sp.title)}
                    className="p-2 rounded-lg bg-slate-800/70 hover:bg-slate-700 text-slate-300 transition"
                    aria-label="Bookmark opportunity"
                  >
                    {isSaved ? <BookmarkCheck className="w-4 h-4 accent-text" /> : <Bookmark className="w-4 h-4" />}
                  </button>
                </div>

                <h3 className="text-lg font-bold text-white flex items-start gap-2">
                  <Handshake className="w-5 h-5 accent-text shrink-0 mt-0.5" />
                  {sp.title}
                </h3>
                <p className="text-xs font-semibold text-sky-300 mt-1">{sp.sponsorName} · {sp.locationScope}</p>
                <p className="text-xs text-slate-300 mt-3 leading-relaxed">{sp.summary}</p>
                <div className="mt-4 space-y-1.5 text-xs text-slate-400">
                  <p><strong className="text-slate-200">Support:</strong> {sp.supportDetails}</p>
                  <p><strong className="text-slate-200">Eligibility:</strong> {sp.eligibility}</p>
                  <p className="text-amber-300"><strong>Timeline:</strong> {sp.deadlineLabel}</p>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-800 flex items-center justify-between gap-2">
                <span className="text-[11px] text-emerald-300 inline-flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> U-18 Guardian Gate
                </span>
                {isApplied ? (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-300 px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-400/30">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Interest Logged
                  </span>
                ) : (
                  <button onClick={() => setActiveOpp(sp)} className="btn-primary !py-2 !px-4 !text-xs">
                    Request Info (Demo)
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <Modal open={Boolean(activeOpp)} onClose={() => setActiveOpp(null)} title={activeOpp?.title || 'Opportunity Request'}>
        <form onSubmit={handleApply} className="space-y-4 text-sm">
          <p className="text-xs text-slate-400">
            Simulated frontend interest form for <strong>{activeOpp?.sponsorName}</strong>. No personal data leaves your browser.
          </p>
          <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
            <input type="checkbox" checked={isUnder18} onChange={(e) => setIsUnder18(e.target.checked)} />
            Athlete is under 18 years old (enables mandatory guardian safeguards)
          </label>
          {isUnder18 && (
            <div className="rounded-xl bg-emerald-500/10 border border-emerald-400/25 p-3 space-y-2.5">
              <input
                type="email"
                required
                value={guardianEmail}
                onChange={(e) => setGuardianEmail(e.target.value)}
                placeholder="Parent / Guardian Email (required for U-18)"
                className="input-dark !text-xs"
              />
              <label className="flex items-start gap-2 text-[11px] text-emerald-200 cursor-pointer">
                <input type="checkbox" required checked={guardianConsent} onChange={(e) => setGuardianConsent(e.target.checked)} />
                I confirm a parent, guardian, or school teacher has approved this demo sponsorship inquiry.
              </label>
            </div>
          )}
          <textarea
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Briefly describe your sport & goals (never share sensitive ID numbers or home address here)"
            className="input-dark"
          />
          <button type="submit" className="btn-primary w-full">Submit Demo Interest</button>
        </form>
      </Modal>
    </div>
  );
};
