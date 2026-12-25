import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Bookmark,
  BookmarkCheck,
  ExternalLink,
  GraduationCap,
} from 'lucide-react';
import { OPPORTUNITIES_FEED } from '../data/crimsonMockData';
import { useEcosystem } from '../context/EcosystemContext';

const FILTERS = ['All', 'Competitions', 'Scholarships', 'Funding'] as const;

export const OpportunitiesPage: React.FC = () => {
  const { savedOpportunityIds, toggleSaveOpportunity } = useEcosystem();
  const [cat, setCat] = useState<(typeof FILTERS)[number]>('All');

  const visible = OPPORTUNITIES_FEED.filter((o) => cat === 'All' || o.category === cat);
  const featured = visible[0];
  const rest = visible.slice(1);

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-extrabold text-3xl text-[#25201D]">Opportunities</h1>
          <p className="text-xs text-[#6E5B50]">Official portals + clearly labeled demo grants & meets</p>
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setCat(f)}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold shrink-0 transition ${
              cat === f
                ? 'bg-gradient-to-r from-[#9A1818] to-[#680D17] text-white shadow-burgundy'
                : 'bg-[#F1E5D5] text-[#680D17] hover:bg-[#EAD8C1]'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Screen 6: Featured Stadium Card */}
      {featured && (
        <section className="relative rounded-3xl overflow-hidden shadow-burgundy burgundy-hero min-h-[220px] flex items-end">
          <img
            src="/images/hero-athlete.jpg"
            alt="Stadium meet"
            className="absolute inset-0 w-full h-full object-cover opacity-45 mix-blend-luminosity"
            onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#420707] via-[#680D17]/70 to-transparent" />
          <span className="absolute top-4 right-4 px-3 py-1 rounded-full bg-[#C8202B] text-white text-[10px] font-bold uppercase tracking-wider shadow">
            {featured.tag}
          </span>
          <div className="relative z-10 w-full p-6 flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white">{featured.title}</h2>
              <p className="text-xs sm:text-sm text-[#F5C451] font-medium mt-1">{featured.subtitle}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {featured.href ? (
                  <a href={featured.href} target="_blank" rel="noreferrer" className="btn-gold !py-2 !px-4 !text-xs">
                    {featured.actionLabel} <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                ) : (
                  <Link to={featured.to || '/competitions'} className="btn-gold !py-2 !px-4 !text-xs">
                    {featured.actionLabel}
                  </Link>
                )}
              </div>
            </div>
            <button
              onClick={() => toggleSaveOpportunity(featured.id, featured.title)}
              aria-label="Save featured opportunity"
              className="p-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white border border-white/25 shrink-0"
            >
              {savedOpportunityIds.includes(featured.id) ? (
                <BookmarkCheck className="w-5 h-5 text-[#F5C451]" />
              ) : (
                <Bookmark className="w-5 h-5" />
              )}
            </button>
          </div>
        </section>
      )}

      {/* Opportunity Rows */}
      <div className="space-y-3.5">
        {rest.map((o) => {
          const saved = savedOpportunityIds.includes(o.id);
          return (
            <div key={o.id} className="ax-card ax-card-hover rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-4 min-w-0">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#FEF3D6] to-[#F5C451]/45 border border-[#E7C29D] flex items-center justify-center shrink-0">
                  {o.category === 'Scholarships' ? (
                    <GraduationCap className="w-8 h-8 text-[#680D17]" />
                  ) : (
                    <Award className="w-8 h-8 text-[#B47A12]" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 mb-1">
                    <span
                      className={`text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                        o.isOfficial
                          ? 'bg-[#EAF5EE] text-[#166534]'
                          : 'bg-[#FEF3D6] text-[#9A5B08]'
                      }`}
                    >
                      {o.tag}
                    </span>
                    <span className="text-[11px] font-semibold text-[#6E5B50]">{o.subtitle}</span>
                  </div>
                  <h3 className="font-display font-bold text-base text-[#25201D]">{o.title}</h3>
                  <p className="text-xs text-[#6E5B50] mt-1">{o.desc}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => toggleSaveOpportunity(o.id, o.title)}
                  aria-label="Bookmark opportunity"
                  className="p-2.5 rounded-full bg-[#F1E5D5] text-[#680D17] hover:bg-[#EAD8C1]"
                >
                  {saved ? <BookmarkCheck className="w-4 h-4 text-[#8F1018]" /> : <Bookmark className="w-4 h-4" />}
                </button>
                {o.href ? (
                  <a href={o.href} target="_blank" rel="noreferrer" className="btn-gold !py-2 !px-4 !text-xs">
                    Official Portal <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                ) : (
                  <Link to={o.to || '/sponsors'} className="btn-gold !py-2 !px-4 !text-xs">
                    Apply Now <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
