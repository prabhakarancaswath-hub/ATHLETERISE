import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  MapPin,
  Search,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { MENTOR_PROFILES, type MentorProfile } from '../data/sportsTechMockData';
import { useAppUI } from '../context/AppUIContext';
import { DemoBadge, Modal, PageHeader } from '../components/UI';

export const MentorsPage: React.FC = () => {
  const { addNotification } = useAppUI();
  const [sportFilter, setSportFilter] = useState('All');
  const [q, setQ] = useState('');
  const [activeMentor, setActiveMentor] = useState<MentorProfile | null>(null);
  const [requestedIds, setRequestedIds] = useState<string[]>([]);
  const [isUnder18, setIsUnder18] = useState(true);
  const [guardianName, setGuardianName] = useState('');
  const [guardianApproval, setGuardianApproval] = useState(false);
  const [goalNote, setGoalNote] = useState('');
  const [notice, setNotice] = useState('');

  const filtered = MENTOR_PROFILES.filter((m) => {
    if (sportFilter !== 'All' && !m.sport.toLowerCase().includes(sportFilter.toLowerCase())) return false;
    if (q.trim()) {
      const s = q.toLowerCase();
      return (
        m.name.toLowerCase().includes(s) ||
        m.specialization.toLowerCase().includes(s) ||
        m.district.toLowerCase().includes(s)
      );
    }
    return true;
  });

  const handleRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMentor) return;
    if (isUnder18 && (!guardianApproval || !guardianName.trim())) return;

    setRequestedIds((prev) => (prev.includes(activeMentor.id) ? prev : [...prev, activeMentor.id]));
    addNotification({
      title: 'Mentorship Request Saved (Demo)',
      message: `Sent mock mentorship request to ${activeMentor.name}${isUnder18 ? ' with guardian approval noted.' : '.'}`,
      type: 'safeguard',
    });
    setNotice(`Demo mentorship request submitted for ${activeMentor.name} (local state only).`);
    setActiveMentor(null);
    setGoalNote('');
    setGuardianApproval(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Fictional Demo Profiles · Youth Privacy Protected"
        title="Coach & Mentor Discovery"
        description="Browse fictional sample coaches across specializations, qualifications, and regional languages. Youth safeguarding rules require guardian approval for athletes under 18."
      />

      {notice && (
        <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/35 px-4 py-3 text-sm text-emerald-200 flex justify-between">
          <span>{notice}</span>
          <button onClick={() => setNotice('')} className="text-xs underline">Dismiss</button>
        </div>
      )}

      <div className="rounded-2xl bg-emerald-500/10 border border-emerald-400/25 p-4 flex items-start gap-3 text-xs text-emerald-200">
        <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
        <p>
          <strong>Safe Sport Policy:</strong> Direct private messaging is disabled for minors. All demonstration mentorship requests below operate locally in the browser and enforce parent/guardian awareness fields for athletes under 18.
        </p>
      </div>

      <div className="glass-panel rounded-2xl p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search specialization, coach name, or district..." className="input-dark pl-10" />
        </div>
        <select value={sportFilter} onChange={(e) => setSportFilter(e.target.value)} className="input-dark sm:w-56">
          <option value="All">All Sports</option>
          <option value="Athletics">Athletics</option>
          <option value="Badminton">Badminton</option>
          <option value="Swimming">Swimming</option>
          <option value="Weightlifting">Weightlifting</option>
          <option value="Kabaddi">Kabaddi</option>
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((m) => {
          const requested = requestedIds.includes(m.id);
          return (
            <div key={m.id} className="glass-panel glass-panel-hover rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl accent-bg-soft border flex items-center justify-center shrink-0">
                      <UserCheck className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white leading-snug">{m.name}</h3>
                      <p className="text-xs text-sky-300 font-medium">{m.role}</p>
                    </div>
                  </div>
                  <DemoBadge label="DEMO" />
                </div>

                <p className="text-xs text-slate-300 leading-relaxed mb-4">{m.bio}</p>

                <div className="grid grid-cols-2 gap-2.5 text-xs mb-4">
                  <div className="rounded-xl bg-[var(--bg-elevated)] border border-slate-800 p-3">
                    <p className="text-slate-500">Experience</p>
                    <p className="text-white font-semibold font-mono mt-0.5">{m.experienceYears} years (Demo)</p>
                  </div>
                  <div className="rounded-xl bg-[var(--bg-elevated)] border border-slate-800 p-3">
                    <p className="text-slate-500 flex items-center gap-1"><MapPin className="w-3 h-3" /> District</p>
                    <p className="text-white font-semibold mt-0.5">{m.district}</p>
                  </div>
                </div>

                <div className="space-y-1.5 text-xs text-slate-400">
                  <p className="flex items-start gap-1.5">
                    <Award className="w-3.5 h-3.5 accent-text shrink-0 mt-0.5" />
                    <span><strong className="text-slate-200">Qualification:</strong> {m.qualifications}</span>
                  </p>
                  <p><strong className="text-slate-200">Specialization:</strong> {m.specialization}</p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {m.languages.map((l) => (
                      <span key={l} className="px-2 py-0.5 rounded-md bg-slate-800 text-[11px] text-slate-200">
                        {l}
                      </span>
                    ))}
                    {m.youthFriendly && (
                      <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-[11px] text-emerald-300 font-semibold">
                        Guardian-Friendly
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-800 flex items-center justify-between gap-2">
                <span className="text-[11px] text-slate-400">Demo profile · No direct DM</span>
                {requested ? (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-300 px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-400/30">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Request Sent
                  </span>
                ) : (
                  <button onClick={() => setActiveMentor(m)} className="btn-primary !py-2 !px-4 !text-xs">
                    Request Mentorship
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <Modal open={Boolean(activeMentor)} onClose={() => setActiveMentor(null)} title={`Mentorship Request — ${activeMentor?.name || ''}`}>
        <form onSubmit={handleRequest} className="space-y-4 text-sm">
          <div className="rounded-xl bg-sky-500/10 border border-sky-400/25 p-3 text-xs text-sky-200">
            Privacy reminder: Never share home addresses, phone numbers, or ID documents in initial mentorship requests.
          </div>
          <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
            <input type="checkbox" checked={isUnder18} onChange={(e) => setIsUnder18(e.target.checked)} />
            Athlete is under 18 years old (mandatory guardian safeguard)
          </label>
          {isUnder18 && (
            <div className="rounded-xl bg-emerald-500/10 border border-emerald-400/25 p-3 space-y-2.5">
              <input
                required
                value={guardianName}
                onChange={(e) => setGuardianName(e.target.value)}
                placeholder="Parent / Guardian Full Name"
                className="input-dark !text-xs"
              />
              <label className="flex items-start gap-2 text-[11px] text-emerald-200 cursor-pointer">
                <input type="checkbox" required checked={guardianApproval} onChange={(e) => setGuardianApproval(e.target.checked)} />
                Parent/guardian is aware and agrees to supervised communication only.
              </label>
            </div>
          )}
          <textarea
            rows={3}
            required
            value={goalNote}
            onChange={(e) => setGoalNote(e.target.value)}
            placeholder="Share your sport, training goals, and questions for this mentor..."
            className="input-dark"
          />
          <button type="submit" className="btn-primary w-full">Send Supervised Demo Request</button>
        </form>
      </Modal>
    </div>
  );
};
