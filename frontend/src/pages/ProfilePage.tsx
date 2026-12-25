import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, MapPin, Settings, Trophy, X } from 'lucide-react';
import { useEcosystem } from '../context/EcosystemContext';

export const ProfilePage: React.FC = () => {
  const { athleteProfile, updateAthleteProfile } = useEcosystem();
  const [tab, setTab] = useState<'Posts' | 'Achievements' | 'Records'>('Posts');
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(athleteProfile);

  const saveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    updateAthleteProfile(draft);
    setEditing(false);
  };

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      {/* Screen 8: Stadium Cover + Overlapping Avatar + Gold Edit Pill */}
      <section className="ax-card rounded-3xl overflow-hidden">
        <div className="relative h-40 sm:h-48 burgundy-hero">
          <img
            src="/images/hero-athlete.jpg"
            alt="Stadium dusk cover"
            className="w-full h-full object-cover opacity-50 mix-blend-luminosity"
            onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
          />
          <Link
            to="/settings"
            aria-label="Profile settings"
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/20 hover:bg-white/30 text-white border border-white/25"
          >
            <Settings className="w-4 h-4" />
          </Link>
        </div>

        <div className="px-6 pb-6">
          <div className="flex items-end justify-between gap-4 -mt-12 relative z-10 mb-4">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#8F1018] to-[#680D17] border-4 border-[#FFFDF8] shadow-card flex items-center justify-center text-[#F5C451] font-display font-extrabold text-3xl">
              {athleteProfile.name.split(' ').map((p) => p[0]).slice(0, 2).join('')}
            </div>
            <button
              onClick={() => {
                setDraft(athleteProfile);
                setEditing(true);
              }}
              className="btn-gold !py-2 !px-5 !text-xs sm:!text-sm"
            >
              Edit Profile
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#25201D]">
              {athleteProfile.name}
            </h1>
            <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-[#FEF3D6] text-[#9A5B08]">
              {athleteProfile.isPublic ? 'Demo Public' : 'Private'}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#8F1018] font-semibold mt-1 inline-flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5" /> {athleteProfile.primarySport} · {athleteProfile.location}
          </p>
          <p className="text-xs sm:text-sm text-[#6E5B50] mt-2 max-w-2xl leading-relaxed">
            {athleteProfile.bio}
          </p>

          {/* 3-Column Stats Bar */}
          <div className="grid grid-cols-3 gap-3 mt-5 pt-5 border-t border-[#F1E5D5] text-center">
            <div>
              <p className="font-display font-extrabold text-xl text-[#25201D]">1.2K</p>
              <p className="text-[11px] text-[#6E5B50] font-medium">Followers (Demo)</p>
            </div>
            <div className="border-x border-[#F1E5D5]">
              <p className="font-display font-extrabold text-xl text-[#25201D]">423</p>
              <p className="text-[11px] text-[#6E5B50] font-medium">Following (Demo)</p>
            </div>
            <div>
              <p className="font-display font-extrabold text-xl text-[#25201D]">12</p>
              <p className="text-[11px] text-[#6E5B50] font-medium">Achievements (Demo)</p>
            </div>
          </div>

          {/* 3 Underline Tabs: Posts | Achievements | Records */}
          <div className="grid grid-cols-3 mt-6 border-b border-[#EAD8C1]">
            {(['Posts', 'Achievements', 'Records'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`py-3 text-xs sm:text-sm font-bold border-b-2 transition ${
                  tab === t
                    ? 'border-[#8F1018] text-[#8F1018]'
                    : 'border-transparent text-[#6E5B50] hover:text-[#25201D]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="pt-5">
            {tab === 'Posts' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { label: 'Morning Sprint Drills [Demo]', meta: 'Dec 23 · 45m session' },
                  { label: 'District Trial Warm-Up [Demo]', meta: 'Dec 18 · Madurai Track' },
                  { label: 'Recovery Mobility Check [Demo]', meta: 'Dec 14 · 30m flow' },
                ].map((post) => (
                  <div key={post.label} className="rounded-2xl overflow-hidden border border-[#EAD8C1] bg-[#FFF5E8]">
                    <div className="h-28 burgundy-hero relative flex items-center justify-center">
                      <img src="/images/hero-athlete.jpg" alt={post.label} className="w-full h-full object-cover opacity-65" onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }} />
                    </div>
                    <div className="p-3">
                      <p className="text-xs font-bold text-[#25201D]">{post.label}</p>
                      <p className="text-[11px] text-[#6E5B50]">{post.meta}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab === 'Achievements' && (
              <div className="space-y-3">
                {athleteProfile.certifications.map((c) => (
                  <div key={c} className="flex items-center gap-3 p-4 rounded-2xl bg-[#FFF5E8] border border-[#EAD8C1]">
                    <span className="w-10 h-10 rounded-xl bg-[#FEF3D6] text-[#B47A12] flex items-center justify-center">
                      <Award className="w-5 h-5" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-[#25201D]">{c}</p>
                      <p className="text-[11px] text-[#6E5B50]">Self-recorded sample entry (not externally verified)</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab === 'Records' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { event: '100m Sprint', mark: '11.20 s', tag: 'Demo PB' },
                  { event: '200m Sprint', mark: '22.84 s', tag: 'Demo PB' },
                  { event: 'Long Jump', mark: '6.42 m', tag: 'Demo PB' },
                ].map((rec) => (
                  <div key={rec.event} className="p-4 rounded-2xl bg-[#FFF5E8] border border-[#EAD8C1]">
                    <div className="flex items-center justify-between mb-1">
                      <Trophy className="w-4 h-4 text-[#D9A62E]" />
                      <span className="text-[10px] font-bold uppercase text-[#9A5B08]">{rec.tag}</span>
                    </div>
                    <p className="font-mono font-bold text-2xl text-[#8F1018]">{rec.mark}</p>
                    <p className="text-xs font-semibold text-[#6E5B50]">{rec.event}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Edit Profile Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#25201D]/55 backdrop-blur-[2px]" role="dialog" aria-modal="true">
          <form onSubmit={saveEdit} className="w-full max-w-md bg-[#FFFDF8] rounded-3xl border border-[#EAD8C1] p-6 space-y-3.5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-xl text-[#680D17]">Edit Profile</h3>
              <button type="button" onClick={() => setEditing(false)} className="p-2 rounded-full bg-[#F1E5D5]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="Full Name" className="input-warm" />
            <input value={draft.primarySport} onChange={(e) => setDraft({ ...draft, primarySport: e.target.value })} placeholder="Primary Sport" className="input-warm" />
            <input value={draft.location} onChange={(e) => setDraft({ ...draft, location: e.target.value })} placeholder="Location" className="input-warm" />
            <textarea rows={3} value={draft.bio} onChange={(e) => setDraft({ ...draft, bio: e.target.value })} placeholder="Bio" className="input-warm" />
            <label className="flex items-center gap-2 text-xs text-[#6E5B50]">
              <input type="checkbox" checked={draft.isPublic} onChange={(e) => setDraft({ ...draft, isPublic: e.target.checked })} className="accent-[#8F1018]" />
              Make demo profile visible publicly
            </label>
            <button type="submit" className="btn-gold w-full">Save Profile</button>
          </form>
        </div>
      )}
    </div>
  );
};
