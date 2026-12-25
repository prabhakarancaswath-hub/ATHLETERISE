import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Flame,
  HeartPulse,
  Radio,
  Star,
  Trophy,
  Watch,
} from 'lucide-react';
import { useEcosystem } from '../context/EcosystemContext';
import { useSmartBand } from '../context/SmartBandContext';

export const HomePage: React.FC = () => {
  const { athleteProfile } = useEcosystem();
  const { band, startDemo, stopDemo } = useSmartBand();

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      {/* Screen 1: Crimson & Tricolor Hero Banner */}
      <section className="relative rounded-3xl overflow-hidden shadow-burgundy burgundy-hero min-h-[245px] sm:min-h-[280px] flex items-center">
        <img
          src="/images/hero-athlete.jpg"
          alt="Sprinter training in stadium"
          className="absolute inset-0 w-full h-full object-cover object-right opacity-55 mix-blend-luminosity"
          onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
        />
        <div className="absolute inset-0 tricolor-sweep opacity-55 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#680D17] via-[#8F1018]/88 to-transparent" />

        <div className="relative z-10 p-6 sm:p-9 max-w-xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/25 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[#F5C451] mb-3">
            ATHLETIX · SDG 10 Sports Ecosystem
          </span>
          <h1 className="font-display font-extrabold text-4xl sm:text-5xl leading-[1.02] text-white tracking-tight">
            Dream. Train.
            <br />
            <span className="text-[#F5C451]">Achieve.</span>
          </h1>
          <p className="mt-3 text-sm sm:text-base text-white/90 font-medium">
            Together for a stronger sporting India.
          </p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <Link to="/training" className="btn-gold !py-2 !px-5 !text-xs sm:!text-sm">
              Start Training <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/sponsors" className="inline-flex items-center gap-1.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/30 px-4 py-2 text-xs sm:text-sm font-semibold text-white transition">
              Find Sponsors
            </Link>
          </div>
        </div>
      </section>

      {/* Athlete Level & Profile Completion Card */}
      <Link to="/profile" className="block ax-card ax-card-hover rounded-3xl p-4 sm:p-5">
        <div className="flex items-center justify-between gap-4 mb-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#9A1818] to-[#680D17] border-2 border-[#D9A62E] flex items-center justify-center shadow-sm shrink-0">
              <Star className="w-6 h-6 text-[#F5C451] fill-[#F5C451]" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display font-bold text-lg text-[#25201D] leading-tight">
                Level 5
              </h2>
              <p className="text-xs text-[#6E5B50] font-medium truncate">
                Rising Athlete · {athleteProfile.name.replace(' [DEMO]', '')}
              </p>
            </div>
          </div>
          <div className="text-right shrink-0">
            <p className="font-mono font-bold text-lg text-[#25201D]">82%</p>
            <p className="text-[11px] text-[#6E5B50] font-medium">Profile Complete</p>
          </div>
        </div>
        <div className="h-2.5 w-full rounded-full bg-[#F1E5D5] overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: '82%', background: 'linear-gradient(90deg, #8F1018 0%, #D9A62E 55%, #F5C451 100%)' }}
          />
        </div>
      </Link>

      {/* Your Journey Today — 3 Metric Cards */}
      <section className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="font-display font-bold text-lg text-[#25201D]">Your Journey Today</h2>
          <Link to="/performance-lab" className="text-xs font-bold text-[#8F1018] hover:underline inline-flex items-center gap-1">
            View All <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <Link to="/training" className="ax-card ax-card-hover rounded-2xl p-3.5 sm:p-5 text-center">
            <div className="w-10 h-10 mx-auto rounded-full bg-[#FCE8E6] flex items-center justify-center mb-2">
              <Flame className="w-5 h-5 text-[#C8202B]" />
            </div>
            <p className="font-mono font-bold text-base sm:text-xl text-[#25201D]">5.2 km</p>
            <p className="text-[11px] text-[#6E5B50] font-medium">Run (Demo)</p>
          </Link>
          <Link to="/leaderboard" className="ax-card ax-card-hover rounded-2xl p-3.5 sm:p-5 text-center">
            <div className="w-10 h-10 mx-auto rounded-full bg-[#FEF3D6] flex items-center justify-center mb-2">
              <Trophy className="w-5 h-5 text-[#D9A62E]" />
            </div>
            <p className="font-mono font-bold text-base sm:text-xl text-[#25201D]">8</p>
            <p className="text-[11px] text-[#6E5B50] font-medium">Points (Demo)</p>
          </Link>
          <Link to="/smartband" className="ax-card ax-card-hover rounded-2xl p-3.5 sm:p-5 text-center">
            <div className="w-10 h-10 mx-auto rounded-full bg-[#FCE8E6] flex items-center justify-center mb-2">
              <HeartPulse className="w-5 h-5 text-[#8F1018]" />
            </div>
            <p className="font-mono font-bold text-base sm:text-xl text-[#25201D]">
              {band.latestReading ? `${band.latestReading.heartRateBpm}` : '320'}
            </p>
            <p className="text-[11px] text-[#6E5B50] font-medium">
              {band.latestReading ? 'Sim BPM' : 'Calories (Demo)'}
            </p>
          </Link>
        </div>
      </section>

      {/* Live SmartBand Mini Strip */}
      <div className="ax-card rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-xs">
          <span className="w-8 h-8 rounded-full bg-[#F1E5D5] flex items-center justify-center text-[#8F1018]">
            <Watch className="w-4 h-4" />
          </span>
          <div>
            <p className="font-bold text-[#25201D]">
              SmartBand Demo:{' '}
              <span className={band.demoMode ? 'text-[#166534]' : 'text-[#6E5B50]'}>
                {band.demoMode ? `Simulated ${band.latestReading?.heartRateBpm ?? '—'} BPM` : 'Standby'}
              </span>
            </p>
            <p className="text-[10px] text-[#6E5B50]">Simulated UI feed — not real hardware</p>
          </div>
        </div>
        <button
          onClick={() => (band.demoMode ? stopDemo() : startDemo())}
          className={band.demoMode ? 'btn-secondary !py-1.5 !px-3.5 !text-xs' : 'btn-gold !py-1.5 !px-3.5 !text-xs'}
        >
          <Radio className="w-3.5 h-3.5" />
          {band.demoMode ? 'Stop Demo' : 'Start Demo'}
        </button>
      </div>

      {/* Extra Section: Leaderboard Snapshot [DEMO] */}
      <section className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="font-display font-bold text-lg text-[#25201D] inline-flex items-center gap-2">
            <Trophy className="w-5 h-5 text-[#D9A62E]" />
            Leaderboard (Demo Top 3)
          </h2>
          <Link to="/leaderboard" className="text-xs font-bold text-[#8F1018] hover:underline inline-flex items-center gap-1">
            Full Leaderboard <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="ax-card rounded-3xl overflow-hidden divide-y divide-[#F1E5D5]">
          {[
            { rank: 1, name: 'Arjun Kumar [Demo]', city: 'Chennai · 100m', mark: '11.20s', badgeBg: 'bg-[#FEF3D6] text-[#B47A12]' },
            { rank: 2, name: 'Divya R [Demo]', city: 'Madurai · 100m', mark: '11.35s', badgeBg: 'bg-slate-100 text-slate-600' },
            { rank: 3, name: 'Rahul S [Demo]', city: 'Trichy · 100m', mark: '11.48s', badgeBg: 'bg-orange-100 text-orange-700' },
          ].map((row) => (
            <Link
              key={row.rank}
              to="/leaderboard"
              className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-[#FFF5E8]/70 transition"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className={`w-8 h-8 rounded-full font-display font-extrabold text-sm flex items-center justify-center shrink-0 ${row.badgeBg}`}>
                  #{row.rank}
                </span>
                <div className="min-w-0">
                  <p className="font-display font-bold text-sm text-[#25201D] truncate">{row.name}</p>
                  <p className="text-[11px] text-[#6E5B50]">{row.city}</p>
                </div>
              </div>
              <span className="font-mono font-bold text-sm text-[#8F1018] shrink-0">{row.mark}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Upcoming Competition Card */}
      <section className="space-y-3">
        <h2 className="font-display font-bold text-lg text-[#25201D] px-1">Upcoming Competition</h2>
        <Link
          to="/opportunities"
          className="ax-card ax-card-hover rounded-3xl p-4 sm:p-5 flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#FEF3D6] to-[#F5C451]/45 border border-[#E7C29D] flex items-center justify-center shrink-0">
              <Award className="w-9 h-9 text-[#B47A12]" />
            </div>
            <div className="min-w-0">
              <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#FEF3D6] text-[#9A5B08] mb-1">
                Sample Event · Demo
              </span>
              <h3 className="font-display font-bold text-base sm:text-lg text-[#25201D] truncate">
                Grassroots Athletics Trials 2027
              </h3>
              <p className="text-xs text-[#6E5B50] mt-0.5">Jan 15–17, 2027 · Chennai (Demo)</p>
            </div>
          </div>
          <span className="w-10 h-10 rounded-full bg-gradient-to-br from-[#C8202B] to-[#8F1018] text-white flex items-center justify-center shrink-0 shadow-burgundy">
            <ArrowRight className="w-5 h-5" />
          </span>
        </Link>
      </section>

      {/* Bottom Motivational Dusk Feature Card */}
      <Link
        to="/training"
        className="block relative rounded-3xl overflow-hidden shadow-burgundy px-6 py-6 sm:px-8 sm:py-7"
        style={{ background: 'linear-gradient(125deg, #420707 0%, #8F1018 55%, #D9A62E 145%)' }}
      >
        <div className="relative z-10 flex items-center justify-between gap-4">
          <div>
            <h3 className="font-display font-extrabold text-2xl sm:text-3xl text-[#F5C451]">
              Keep Going!
            </h3>
            <p className="text-xs sm:text-sm text-white/90 mt-1">
              You’re closer to your goal. Every session builds opportunity.
            </p>
          </div>
          <span className="btn-gold !py-2 !px-4 !text-xs shrink-0">
            Continue <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </Link>
    </div>
  );
};
