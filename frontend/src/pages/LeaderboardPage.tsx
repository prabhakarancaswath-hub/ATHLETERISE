import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Award, Medal, ShieldCheck, Trophy } from 'lucide-react';
import { PODIUM_EVENTS } from '../data/crimsonMockData';

const GEO_LEVELS = ['Local', 'District', 'State', 'National'] as const;

export const LeaderboardPage: React.FC = () => {
  const [eventKey, setEventKey] = useState<string>('100m');
  const [geo, setGeo] = useState<string>('State');

  const board = PODIUM_EVENTS[eventKey];
  const top3 = [board.rows[1], board.rows[0], board.rows[2]]; // Order: #2 | #1 | #3

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-[#25201D]">Leaderboard</h1>
          <p className="text-xs text-[#6E5B50] mt-0.5">
            Sample demonstration rankings — never official federation records
          </p>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#F5C451] to-[#D9A62E] flex items-center justify-center shadow-gold">
          <Trophy className="w-6 h-6 text-[#680D17]" />
        </div>
      </div>

      {/* Event Pills */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {Object.keys(PODIUM_EVENTS).map((k) => {
          const active = eventKey === k;
          return (
            <button
              key={k}
              onClick={() => setEventKey(k)}
              className={`px-5 py-2 rounded-full text-xs sm:text-sm font-bold shrink-0 transition ${
                active
                  ? 'bg-gradient-to-r from-[#9A1818] to-[#680D17] text-white shadow-burgundy'
                  : 'bg-[#F1E5D5] text-[#680D17] hover:bg-[#EAD8C1]'
              }`}
            >
              {k}
            </button>
          );
        })}
      </div>

      {/* Geographical Filter Pills */}
      <div className="grid grid-cols-4 gap-2">
        {GEO_LEVELS.map((lvl) => (
          <button
            key={lvl}
            onClick={() => setGeo(lvl)}
            className={`py-2 rounded-xl text-xs font-bold border transition ${
              geo === lvl
                ? 'bg-[#FEF3D6] border-[#D9A62E] text-[#680D17]'
                : 'bg-white border-[#EAD8C1] text-[#6E5B50] hover:border-[#D9A62E]'
            }`}
          >
            {lvl}
          </button>
        ))}
      </div>

      {/* Screen 3: Gold / Silver / Bronze 3-Tier Podium */}
      <section
        className="rounded-3xl p-6 sm:p-8 shadow-card border border-[#EAD8C1] overflow-hidden"
        style={{ background: 'linear-gradient(180deg, #FFFDF8 0%, #FBE7BE 100%)' }}
      >
        <div className="flex items-center justify-between mb-6 text-xs">
          <span className="inline-flex items-center gap-1.5 font-bold uppercase tracking-wider text-[#8F1018]">
            <Award className="w-4 h-4 text-[#D9A62E]" /> {geo} · {eventKey} Podium
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#E7C29D] text-[#9A5B08] font-bold uppercase text-[10px]">
            Sample Demo
          </span>
        </div>

        <div className="grid grid-cols-3 gap-3 sm:gap-5 items-end pt-4">
          {top3.map((row) => {
            const isFirst = row.rank === 1;
            const isSecond = row.rank === 2;
            const pedH = isFirst ? 'h-32 sm:h-40' : isSecond ? 'h-24 sm:h-28' : 'h-20 sm:h-24';
            const pedBg = isFirst
              ? 'linear-gradient(180deg, #F5C451 0%, #D9A62E 100%)'
              : isSecond
              ? 'linear-gradient(180deg, #CBD5E1 0%, #94A3B8 100%)'
              : 'linear-gradient(180deg, #E2A274 0%, #B76E3E 100%)';

            return (
              <motion.div
                key={`${eventKey}-${row.rank}`}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: isFirst ? 0.05 : 0.12 }}
                className="flex flex-col items-center text-center"
              >
                <div
                  className={`rounded-full flex items-center justify-center font-display font-extrabold text-white shadow-md mb-2 ${
                    isFirst ? 'w-16 h-16 sm:w-20 sm:h-20 text-2xl ring-4 ring-[#F5C451]' : 'w-12 h-12 sm:w-16 sm:h-16 text-lg ring-2 ring-white'
                  }`}
                  style={{ backgroundColor: row.color }}
                >
                  {row.initials}
                </div>
                <p className="font-display font-bold text-xs sm:text-sm text-[#25201D] leading-tight line-clamp-1">
                  {row.name.replace(' [Demo]', '')}
                </p>
                <p className="font-mono text-[11px] sm:text-xs font-bold text-[#8F1018] mb-2">
                  {row.mark}
                </p>
                <div
                  className={`w-full rounded-t-2xl flex items-center justify-center shadow-inner ${pedH}`}
                  style={{ background: pedBg }}
                >
                  <span className="font-display font-extrabold text-3xl sm:text-5xl text-white drop-shadow">
                    {row.rank}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Ranked Medal List */}
      <section className="ax-card rounded-3xl overflow-hidden divide-y divide-[#F1E5D5]">
        {board.rows.map((r) => (
          <div key={r.rank} className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-[#FFF5E8]/60 transition">
            <div className="flex items-center gap-3.5 min-w-0">
              <span className="font-mono font-bold text-sm text-[#6E5B50] w-5 text-center">{r.rank}</span>
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                  r.rank === 1
                    ? 'bg-[#FEF3D6] text-[#B47A12]'
                    : r.rank === 2
                    ? 'bg-slate-100 text-slate-600'
                    : r.rank === 3
                    ? 'bg-orange-100 text-orange-700'
                    : 'bg-[#F1E5D5] text-[#680D17]'
                }`}
              >
                {r.rank <= 3 ? <Medal className="w-5 h-5" /> : <span className="text-xs font-bold">{r.initials}</span>}
              </div>
              <div className="min-w-0">
                <p className="font-display font-bold text-sm sm:text-base text-[#25201D] truncate">{r.name}</p>
                <p className="text-xs text-[#6E5B50]">{r.city}</p>
              </div>
            </div>
            <span className="font-mono font-bold text-base text-[#25201D] shrink-0">{r.mark}</span>
          </div>
        ))}
      </section>

      <div className="rounded-2xl bg-[#FEF3D6] border border-[#E7C29D] p-3.5 text-xs text-[#680D17] flex items-center gap-2">
        <ShieldCheck className="w-4 h-4 shrink-0 text-[#B47A12]" />
        <span>All names and marks above are fictional sample entries to illustrate multi-level rankings. Official records are never invented.</span>
      </div>
    </div>
  );
};
