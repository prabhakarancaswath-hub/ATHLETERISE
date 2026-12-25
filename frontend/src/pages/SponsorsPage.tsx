import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Handshake,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import {
  COACH_MENTOR_DIRECTORY,
  ECOSYSTEM_SPONSORS,
  GUARANTOR_CHECKLIST_ITEMS,
  GUARANTOR_ORGS,
  type EcosystemSponsor,
} from '../data/ecosystemData';
import { useEcosystem } from '../context/EcosystemContext';

export const SponsorsPage: React.FC = () => {
  const {
    sponsorApps,
    submitSponsorApp,
    guarantorRequestedIds,
    requestGuarantorInfo,
    checkedDocs,
    toggleDocCheck,
    coachRequestedIds,
    requestCoachConsultation,
  } = useEcosystem();

  const [tab, setTab] = useState<'Sponsors' | 'Guarantors' | 'Mentors'>('Sponsors');
  const [selectedSponsor, setSelectedSponsor] = useState<EcosystemSponsor | null>(null);
  const [note, setNote] = useState('');
  const [guardianOk, setGuardianOk] = useState(false);

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSponsor) return;
    submitSponsorApp({
      sponsorId: selectedSponsor.id,
      sponsorName: selectedSponsor.name,
      title: selectedSponsor.title,
      note,
    });
    setSelectedSponsor(null);
    setNote('');
    setGuardianOk(false);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Screen 4: Crimson & Tricolor Sponsors Hero */}
      <section className="relative rounded-3xl overflow-hidden shadow-burgundy burgundy-hero p-6 sm:p-9 min-h-[200px] flex items-center">
        <div className="absolute inset-0 tricolor-sweep opacity-50 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#680D17] via-[#8F1018]/90 to-transparent" />
        <div className="relative z-10 max-w-lg space-y-3">
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl leading-tight text-white">
            Partner with <span className="text-[#F5C451]">ATHLETIX</span>
          </h1>
          <p className="text-sm text-white/90">
            Support Athletes. Build a Better Future.
          </p>
          <button
            onClick={() => setTab('Sponsors')}
            className="btn-gold !py-2 !px-5 !text-xs"
          >
            Explore Sponsors <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Segmented Tabs: Sponsors | Guarantors | Mentors */}
      <div className="grid grid-cols-3 gap-2">
        {(['Sponsors', 'Guarantors', 'Mentors'] as const).map((t) => {
          const active = tab === t;
          return (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`py-2.5 rounded-full text-xs sm:text-sm font-bold transition ${
                active
                  ? 'bg-gradient-to-r from-[#9A1818] to-[#680D17] text-white shadow-burgundy'
                  : 'bg-[#F1E5D5] text-[#680D17] hover:bg-[#EAD8C1]'
              }`}
            >
              {t}
            </button>
          );
        })}
      </div>

      {/* SPONSORS TAB */}
      {tab === 'Sponsors' && (
        <div className="space-y-4">
          <p className="text-xs text-[#6E5B50] px-1">
            All partner cards below are <strong>fictional demonstration organizations</strong> — no verified real-world corporate partnership is claimed.
          </p>
          <div className="space-y-3">
            {ECOSYSTEM_SPONSORS.map((sp) => {
              const applied = sponsorApps.find((a) => a.sponsorId === sp.id);
              return (
                <div key={sp.id} className="ax-card ax-card-hover rounded-3xl p-4 sm:p-5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4 min-w-0">
                    <div
                      className="w-14 h-14 rounded-2xl flex items-center justify-center text-white font-display font-extrabold text-xl shrink-0 shadow-sm"
                      style={{ backgroundColor: sp.accent }}
                    >
                      {sp.monogram}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                        <h3 className="font-display font-bold text-base text-[#25201D] truncate">{sp.name}</h3>
                        <span className="text-[9px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#FEF3D6] text-[#9A5B08]">
                          Demo
                        </span>
                      </div>
                      <p className="text-xs text-[#6E5B50] truncate">{sp.title}</p>
                      <p className="text-[11px] text-[#8F1018] font-medium mt-0.5">
                        {sp.supportedSports.slice(0, 3).join(' · ')}
                      </p>
                    </div>
                  </div>
                  {applied ? (
                    <span className="inline-flex items-center gap-1 px-3 py-2 rounded-full bg-[#EAF5EE] text-[#166534] text-xs font-bold shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Applied
                    </span>
                  ) : (
                    <button onClick={() => setSelectedSponsor(sp)} className="btn-gold !py-2 !px-4 !text-xs shrink-0">
                      Apply <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* GUARANTORS TAB */}
      {tab === 'Guarantors' && (
        <div className="space-y-5">
          <div className="ax-card rounded-3xl p-5 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="rounded-2xl bg-[#FCE8E6] p-4">
              <Handshake className="w-5 h-5 text-[#8F1018] mb-1.5" />
              <p className="font-bold text-[#680D17]">Sponsor</p>
              <p className="text-[#6E5B50] mt-1">Provides equipment, travel, or funding support directly.</p>
            </div>
            <div className="rounded-2xl bg-[#FEF3D6] p-4">
              <ShieldCheck className="w-5 h-5 text-[#B47A12] mb-1.5" />
              <p className="font-bold text-[#680D17]">Guarantor</p>
              <p className="text-[#6E5B50] mt-1">Offers institutional endorsement or paperwork guidance — never assumed.</p>
            </div>
            <div className="rounded-2xl bg-[#EAF5EE] p-4">
              <UserCheck className="w-5 h-5 text-[#166534] mb-1.5" />
              <p className="font-bold text-[#166534]">Mentor</p>
              <p className="text-[#6E5B50] mt-1">Guides training rhythm, education balance, and career decisions.</p>
            </div>
          </div>

          <div className="space-y-3">
            {GUARANTOR_ORGS.map((g) => {
              const req = guarantorRequestedIds.includes(g.id);
              return (
                <div key={g.id} className="ax-card rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-[#680D17] text-[#F5C451] font-display font-extrabold flex items-center justify-center shrink-0">
                      {g.monogram}
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-base text-[#25201D]">{g.name}</h3>
                      <p className="text-xs text-[#8F1018] font-medium">{g.type} · {g.location}</p>
                      <p className="text-xs text-[#6E5B50] mt-1">{g.focus}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => requestGuarantorInfo(g.id, g.name)}
                    disabled={req}
                    className={req ? 'btn-secondary !py-2 !text-xs shrink-0' : 'btn-gold !py-2 !text-xs shrink-0'}
                  >
                    {req ? 'Info Requested' : 'Request Checklist'}
                  </button>
                </div>
              );
            })}
          </div>

          <div className="ax-card rounded-3xl p-5 space-y-2.5">
            <h3 className="font-display font-bold text-base text-[#25201D]">Document Readiness Checklist</h3>
            {GUARANTOR_CHECKLIST_ITEMS.map((item) => {
              const checked = checkedDocs.includes(item.id);
              return (
                <label key={item.id} className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-[#FFF5E8] cursor-pointer text-xs">
                  <input type="checkbox" checked={checked} onChange={() => toggleDocCheck(item.id)} className="mt-0.5 accent-[#8F1018] w-4 h-4" />
                  <div>
                    <p className={`font-semibold ${checked ? 'line-through text-[#8F7A6C]' : 'text-[#25201D]'}`}>{item.label}</p>
                    <p className="text-[11px] text-[#6E5B50]">{item.hint}</p>
                  </div>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* MENTORS TAB */}
      {tab === 'Mentors' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {COACH_MENTOR_DIRECTORY.map((m) => {
            const req = coachRequestedIds.includes(m.id);
            return (
              <div key={m.id} className="ax-card ax-card-hover rounded-3xl p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3.5">
                    <div
                      className="w-12 h-12 rounded-2xl text-white font-display font-bold text-lg flex items-center justify-center shrink-0"
                      style={{ backgroundColor: m.accent }}
                    >
                      {m.initials}
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-base text-[#25201D]">{m.name} [Demo]</h3>
                      <p className="text-xs text-[#8F1018] font-medium">{m.role} · {m.experienceYears} yrs · {m.location}</p>
                    </div>
                  </div>
                  <p className="text-xs font-semibold text-[#25201D] mt-3">{m.specialization}</p>
                  <p className="text-xs text-[#6E5B50] mt-1">{m.bio}</p>
                </div>
                <button
                  onClick={() => requestCoachConsultation(m.id, m.name)}
                  disabled={req}
                  className={req ? 'btn-secondary !py-2 !text-xs w-full' : 'btn-crimson !py-2 !text-xs w-full'}
                >
                  {req ? 'Consultation Requested' : 'Request Consultation'}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Bottom Need Support Callout matching mockup */}
      <button
        onClick={() => setTab(tab === 'Guarantors' ? 'Mentors' : 'Guarantors')}
        className="w-full text-left ax-card ax-card-hover rounded-3xl p-5 flex items-center justify-between gap-4 bg-gradient-to-r from-[#FFFDF8] to-[#FCE8E6]"
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#8F1018] text-[#F5C451] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-display font-bold text-base text-[#680D17]">Need Support?</h3>
            <p className="text-xs text-[#6E5B50]">Connect with guarantors and mentors today.</p>
          </div>
        </div>
        <span className="w-9 h-9 rounded-full bg-[#FEF3D6] text-[#8F1018] flex items-center justify-center shrink-0">
          <ArrowRight className="w-4 h-4" />
        </span>
      </button>

      {/* Expression of Interest Modal */}
      {selectedSponsor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#25201D]/55 backdrop-blur-[2px]" role="dialog" aria-modal="true">
          <form onSubmit={handleApply} className="w-full max-w-md bg-[#FFFDF8] rounded-3xl border border-[#EAD8C1] p-6 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#8F1018]">Expression of Interest [Demo]</p>
                <h3 className="font-display font-bold text-xl text-[#25201D]">{selectedSponsor.name}</h3>
              </div>
              <button type="button" onClick={() => setSelectedSponsor(null)} className="p-2 rounded-full bg-[#F1E5D5] text-[#680D17]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#6E5B50]">{selectedSponsor.eligibility}</p>
            <textarea
              required
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Briefly share your sport, training consistency & goals (no private ID numbers)..."
              className="input-warm"
            />
            <label className="flex items-start gap-2 text-xs text-[#6E5B50] cursor-pointer">
              <input type="checkbox" required checked={guardianOk} onChange={(e) => setGuardianOk(e.target.checked)} className="mt-0.5 accent-[#8F1018]" />
              If under 18, a parent or guardian has reviewed and approved this demo inquiry.
            </label>
            <button type="submit" className="btn-gold w-full">Submit Demo Application</button>
          </form>
        </div>
      )}
    </div>
  );
};
