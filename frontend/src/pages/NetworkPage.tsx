import React, { useState } from 'react';
import { Check, Lock, MapPin, Search, UserPlus } from 'lucide-react';
import { NETWORK_ATHLETES } from '../data/ecosystemData';
import { useEcosystem } from '../context/EcosystemContext';

export const NetworkPage: React.FC = () => {
  const { followedAthleteIds, toggleFollowAthlete, networkRequestedIds, sendNetworkRequest } = useEcosystem();
  const [query, setQuery] = useState('');
  const [sport, setSport] = useState('All');

  const sports = ['All', ...Array.from(new Set(NETWORK_ATHLETES.map((a) => a.sport)))];
  const filtered = NETWORK_ATHLETES.filter((a) => {
    if (sport !== 'All' && a.sport !== sport) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return a.name.toLowerCase().includes(q) || a.location.toLowerCase().includes(q) || a.sport.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-5 max-w-5xl mx-auto">
      <div>
        <h1 className="font-display font-extrabold text-3xl text-[#25201D]">Athlete Network</h1>
        <p className="text-xs text-[#6E5B50]">Fictional demo athlete community · Contact details stay private by default</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#8F1018] absolute left-4 top-1/2 -translate-y-1/2" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search athlete name, sport, or location..." className="input-warm !rounded-full pl-11" />
        </div>
        <select value={sport} onChange={(e) => setSport(e.target.value)} className="input-warm !rounded-full sm:w-48">
          {sports.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((a) => {
          const followed = followedAthleteIds.includes(a.id);
          const req = networkRequestedIds.includes(a.id);
          return (
            <div key={a.id} className="ax-card ax-card-hover rounded-3xl p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#8F1018] to-[#680D17] text-[#F5C451] font-display font-bold flex items-center justify-center shrink-0">
                    {a.initials}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-display font-bold text-sm text-[#25201D] truncate">{a.name} [Demo]</h3>
                    <p className="text-xs text-[#8F1018] font-medium">{a.sport} · {a.ageGroup}</p>
                  </div>
                </div>
                <p className="text-xs text-[#6E5B50] mt-3 leading-relaxed">{a.bio}</p>
                <p className="text-[11px] text-[#6E5B50] mt-2 inline-flex items-center gap-1"><MapPin className="w-3 h-3" /> {a.location} · {a.personalBest}</p>
                <p className="text-[10px] text-[#8F7A6C] mt-1 flex items-center gap-1"><Lock className="w-3 h-3" /> Contact hidden until accepted</p>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-3 border-t border-[#F1E5D5]">
                <button onClick={() => toggleFollowAthlete(a.id, a.name)} className={followed ? 'btn-crimson !py-1.5 !text-xs' : 'btn-secondary !py-1.5 !text-xs'}>
                  {followed ? <><Check className="w-3.5 h-3.5" /> Following</> : 'Follow'}
                </button>
                <button onClick={() => sendNetworkRequest(a.id, a.name)} disabled={req} className="btn-gold !py-1.5 !text-xs">
                  {req ? 'Sent' : <><UserPlus className="w-3.5 h-3.5" /> Connect</>}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
