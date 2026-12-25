import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  Search,
  SlidersHorizontal,
  Trophy,
  Waves,
  CircleDot,
  MapPin,
  Zap,
  Feather,
} from 'lucide-react';
import { EXPLORE_CATEGORIES, TRENDING_DEMO_ATHLETES } from '../data/crimsonMockData';
import { useEcosystem } from '../context/EcosystemContext';

const CAT_ICON: Record<string, React.ReactNode> = {
  athletics: <Zap className="w-6 h-6" />,
  football: <CircleDot className="w-6 h-6" />,
  cricket: <Trophy className="w-6 h-6" />,
  swimming: <Waves className="w-6 h-6" />,
  badminton: <Feather className="w-6 h-6" />,
  facilities: <MapPin className="w-6 h-6" />,
};

export const ExplorePage: React.FC = () => {
  const { followedAthleteIds, toggleFollowAthlete } = useEcosystem();
  const [query, setQuery] = useState('');
  const [cityFilter, setCityFilter] = useState('All');
  const [showFilters, setShowFilters] = useState(false);

  const cities = useMemo(
    () => ['All', ...Array.from(new Set(TRENDING_DEMO_ATHLETES.map((a) => a.city)))],
    []
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TRENDING_DEMO_ATHLETES.filter((a) => {
      if (cityFilter !== 'All' && a.city !== cityFilter) return false;
      if (!q) return true;
      return (
        a.name.toLowerCase().includes(q) ||
        a.discipline.toLowerCase().includes(q) ||
        a.city.toLowerCase().includes(q)
      );
    });
  }, [query, cityFilter]);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Screen 2: Deep Crimson Header + Search */}
      <section className="rounded-3xl p-5 sm:p-7 burgundy-hero shadow-burgundy space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display font-extrabold text-3xl text-white">Explore</h1>
            <p className="text-xs text-white/80">Discover fictional demo athletes, sports & facilities</p>
          </div>
          <button
            onClick={() => setShowFilters((p) => !p)}
            aria-label="Toggle filters"
            className="p-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/25 transition"
          >
            <SlidersHorizontal className="w-5 h-5" />
          </button>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-[#8F1018] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search athletes, sports, districts..."
            className="w-full rounded-full bg-[#FFFDF8] text-[#25201D] placeholder-[#8F7A6C] pl-11 pr-4 py-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#F5C451]"
          />
        </div>

        {showFilters && (
          <div className="flex flex-wrap gap-2 pt-1">
            {cities.map((c) => (
              <button
                key={c}
                onClick={() => setCityFilter(c)}
                className={`px-3 py-1 rounded-full text-xs font-bold transition ${
                  cityFilter === c
                    ? 'bg-[#F5C451] text-[#25201D]'
                    : 'bg-white/15 text-white hover:bg-white/25'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Featured Discovery Banner */}
      <section className="relative rounded-3xl overflow-hidden shadow-card burgundy-hero p-6 sm:p-8 flex items-center min-h-[190px]">
        <img
          src="/images/hero-athlete.jpg"
          alt="Athlete in motion"
          className="absolute inset-0 w-full h-full object-cover opacity-35 mix-blend-luminosity"
          onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#680D17] via-[#8F1018]/80 to-transparent" />
        <div className="relative z-10 max-w-md space-y-3">
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl leading-tight text-white">
            Discover Top Athletes Near You
          </h2>
          <Link to="/network" className="btn-gold !py-2 !px-5 !text-xs">
            Explore Now <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Popular Categories Circles */}
      <section className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="font-display font-bold text-lg text-[#25201D]">Popular Categories</h2>
          <Link to="/sports" className="text-xs font-bold text-[#8F1018] hover:underline">See All →</Link>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
          {EXPLORE_CATEGORIES.map((cat) => (
            <Link
              key={cat.id}
              to={cat.to}
              className="ax-card ax-card-hover rounded-2xl p-3 flex flex-col items-center gap-2 text-center"
            >
              <span
                className="w-14 h-14 rounded-full flex items-center justify-center shadow-sm border border-white"
                style={{ backgroundColor: cat.bg, color: cat.color }}
              >
                {CAT_ICON[cat.id]}
              </span>
              <span className="text-xs font-bold text-[#25201D]">{cat.label}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Trending Athletes [Demo Profiles] */}
      <section className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <div>
            <h2 className="font-display font-bold text-lg text-[#25201D]">Trending Athletes</h2>
            <p className="text-[11px] text-[#6E5B50]">Fictional demonstration profiles (not real public accounts)</p>
          </div>
          <Link to="/network" className="text-xs font-bold text-[#8F1018] hover:underline">See All →</Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {filtered.map((a) => {
            const followed = followedAthleteIds.includes(a.id);
            return (
              <div key={a.id} className="ax-card ax-card-hover rounded-3xl overflow-hidden flex flex-col">
                <div
                  className="h-28 relative flex items-center justify-center text-white"
                  style={{ background: `linear-gradient(135deg, ${a.color} 0%, #25201D 140%)` }}
                >
                  <span className="font-display font-extrabold text-3xl text-[#F5C451]">{a.initials}</span>
                  <span className="absolute top-2.5 right-2.5 rounded-full bg-white/95 text-[#680D17] text-[9px] font-extrabold uppercase px-2 py-0.5">
                    Demo
                  </span>
                </div>
                <div className="p-3.5 text-center space-y-1 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-display font-bold text-sm text-[#25201D]">{a.name}</h3>
                    <p className="text-[11px] text-[#6E5B50]">{a.discipline} · {a.city}</p>
                    <p className="font-mono text-xs font-bold text-[#8F1018] mt-1">{a.stat}</p>
                  </div>
                  <button
                    onClick={() => toggleFollowAthlete(a.id, a.name)}
                    className={followed ? 'btn-crimson !py-1.5 !text-[11px] mt-2 w-full' : 'btn-gold !py-1.5 !text-[11px] mt-2 w-full'}
                  >
                    {followed ? <><Check className="w-3 h-3" /> Following</> : 'Follow'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
