import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  Bot,
  Camera,
  CheckCircle2,
  Compass,
  Globe2,
  GraduationCap,
  Handshake,
  HeartHandshake,
  LineChart,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Trophy,
  UserCheck,
  Users,
  Watch,
} from 'lucide-react';
import { apiFetch } from '../lib/api';

const FEATURES = [
  {
    icon: Watch,
    title: 'SmartBand Control Centre',
    desc: 'Simulated Bluetooth pairing, battery indicator, live BPM waveform, movement zone & BLE-ready architecture.',
    to: '/smartband',
    color: 'from-lime-500/20 to-emerald-600/5 border-lime-400/30 text-lime-300',
  },
  {
    icon: LineChart,
    title: 'Advanced Performance Lab',
    desc: 'Personal bests, 100m/200m/400m progression curves, benchmark overlays, verified vs sample separation.',
    to: '/performance-lab',
    color: 'from-sky-500/20 to-blue-600/5 border-sky-400/25 text-sky-300',
  },
  {
    icon: Handshake,
    title: 'Sponsors & Grants [DEMO]',
    desc: 'Demo equipment grants, travel stipends & youth-safeguarded sponsorship discovery with guardian consent.',
    to: '/sponsors',
    color: 'from-emerald-500/20 to-teal-600/5 border-emerald-400/25 text-emerald-300',
  },
  {
    icon: UserCheck,
    title: 'Coach & Mentor Directory',
    desc: 'Browse specializations, languages & qualifications with built-in U-18 privacy and guardian approval gates.',
    to: '/mentors',
    color: 'from-cyan-500/20 to-sky-600/5 border-cyan-400/25 text-cyan-300',
  },
  {
    icon: MapPin,
    title: 'Nearby Free Facilities Map',
    desc: 'Interactive OpenStreetMap locating government-supported grounds, athletics tracks, pools & hostels across Tamil Nadu.',
    to: '/facilities',
    color: 'from-sky-500/20 to-blue-600/5 border-sky-400/25 text-sky-300',
  },
  {
    icon: Bot,
    title: 'AI Personal Sports Coach',
    desc: 'Adaptive 7-day schedules, daily step-by-step drills, recovery days, and age-safe loads tailored to minimal equipment.',
    to: '/ai-coach',
    color: 'from-emerald-500/20 to-green-600/5 border-emerald-400/25 text-emerald-300',
  },
  {
    icon: Camera,
    title: 'AI Video Movement Assistant',
    desc: 'Camera or video upload analysis with pose landmark tracking, rep counting, posture feedback & movement consistency.',
    to: '/ai-coach?tab=video',
    color: 'from-indigo-500/20 to-blue-600/5 border-indigo-400/25 text-indigo-300',
  },
  {
    icon: Trophy,
    title: 'Verified Multi-Level Leaderboard',
    desc: 'Sport-specific scoring from Village & Taluk to District, State & National tiers with strict separation from self-submissions.',
    to: '/leaderboard',
    color: 'from-amber-500/20 to-orange-600/5 border-amber-400/25 text-amber-300',
  },
  {
    icon: Award,
    title: 'Competition Ecosystem',
    desc: 'Discover local, district, state & national meets, register directly, track application status & verify results.',
    to: '/competitions',
    color: 'from-cyan-500/20 to-sky-600/5 border-cyan-400/25 text-cyan-300',
  },
  {
    icon: ShoppingBag,
    title: 'Sports For Everyone & Gear',
    desc: 'Request donated equipment at zero cost or compare honest buying guides linking directly to trusted retailers.',
    to: '/marketplace',
    color: 'from-emerald-500/20 to-teal-600/5 border-emerald-400/25 text-teal-300',
  },
  {
    icon: GraduationCap,
    title: 'Official Scholarships Hub',
    desc: 'Direct links to Khelo India, SDAT Tamil Nadu Sports Hostels, SAI/TOPS, MYAS awards & NSP portals prioritizing rural youth.',
    to: '/scholarships',
    color: 'from-blue-500/20 to-violet-600/5 border-blue-400/25 text-blue-300',
  },
  {
    icon: Compass,
    title: '31+ Olympic & Popular Sports',
    desc: 'From Athletics, Swimming & Football to Kabaddi, Archery, Surfing, Weightlifting & Para Athletics with tailored pathways.',
    to: '/sports',
    color: 'from-pink-500/20 to-rose-600/5 border-pink-400/25 text-pink-300',
  },
];

export const LandingPage: React.FC = () => {
  const [liveKpis, setLiveKpis] = useState<Record<string, number> | null>(null);

  useEffect(() => {
    apiFetch('/impact/sdg10')
      .then((res) => setLiveKpis(res.kpis))
      .catch(() => setLiveKpis(null));
  }, []);

  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative min-h-[82vh] flex items-center border-b border-slate-800/80">
        {/* Background banner */}
        <div className="absolute inset-0">
          <img
            src="/images/hero-athlete.jpg"
            alt="Young athlete sprinting on a twilight athletics track"
            className="w-full h-full object-cover object-center opacity-60"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).style.display = 'none';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#050914] via-[#070D19]/90 to-[#070D19]/40" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#070D19] via-transparent to-[#070D19]/45" />
          <div className="absolute inset-0 bg-grid-dark bg-[size:48px_48px] opacity-40" />
        </div>

        <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 py-20 w-full">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="max-w-3xl"
          >
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 border border-emerald-400/35 px-4 py-1.5 mb-6">
              <Globe2 className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                UN SDG 10 · Reduced Inequalities Through Sport
              </span>
            </div>

            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-white leading-[1.05]">
              EVERY ATHLETE DESERVES{' '}
              <span className="bg-gradient-to-r from-sky-400 via-blue-400 to-emerald-400 bg-clip-text text-transparent">
                A CHANCE TO WIN.
              </span>
            </h1>

            <p className="mt-6 text-lg sm:text-xl text-slate-300 max-w-2xl leading-relaxed">
              Discover opportunities. Train smarter with AI. Compete beyond boundaries.
            </p>

            <div className="mt-9 flex flex-wrap gap-3.5">
              <Link to="/auth?mode=register" className="btn-primary !px-7 !py-3.5 !text-base">
                Start Your Journey
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link to="/sports" className="btn-emerald !px-6 !py-3.5 !text-base">
                <Compass className="w-5 h-5" />
                Explore Sports
              </Link>
              <Link to="/facilities" className="btn-secondary !px-6 !py-3.5 !text-base">
                <MapPin className="w-5 h-5 text-sky-400" />
                Find Facilities
              </Link>
            </div>

            {/* Live DB Snapshot Pills */}
            <div className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl">
              <div className="glass-panel rounded-xl px-4 py-3">
                <p className="text-xl font-bold font-mono text-white">38</p>
                <p className="text-[11px] text-slate-400 uppercase tracking-wider">TN Districts Indexed</p>
              </div>
              <div className="glass-panel rounded-xl px-4 py-3">
                <p className="text-xl font-bold font-mono text-sky-400">31</p>
                <p className="text-[11px] text-slate-400 uppercase tracking-wider">Sports Supported</p>
              </div>
              <div className="glass-panel rounded-xl px-4 py-3">
                <p className="text-xl font-bold font-mono text-emerald-400">
                  {liveKpis ? liveKpis.free_facilities : '—'}
                </p>
                <p className="text-[11px] text-slate-400 uppercase tracking-wider">Free Grounds (DB)*</p>
              </div>
              <div className="glass-panel rounded-xl px-4 py-3">
                <p className="text-xl font-bold font-mono text-amber-300">
                  {liveKpis ? liveKpis.scholarships_listed : '—'}
                </p>
                <p className="text-[11px] text-slate-400 uppercase tracking-wider">Official Schemes</p>
              </div>
            </div>
            <p className="mt-2 text-[11px] text-slate-500">
              *Live platform counts from database (includes clearly labeled demo entries for demonstration).
            </p>
          </motion.div>
        </div>
      </section>

      {/* Core Platform Ecosystem */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 py-20">
        <div className="max-w-2xl mb-12">
          <span className="text-xs font-semibold uppercase tracking-widest text-sky-400">
            Complete Sports Development Ecosystem
          </span>
          <h2 className="mt-2 text-3xl sm:text-4xl font-bold text-white">
            One platform connecting grassroots talent to global ambition
          </h2>
          <p className="mt-3 text-slate-400">
            Built for athletes, coaches, academies, facility owners, competition organizers, and administrators across rural villages, small towns, and cities.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {FEATURES.map((f, idx) => {
            const Icon = f.icon;
            return (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.04, duration: 0.35 }}
              >
                <Link
                  to={f.to}
                  className="glass-panel glass-panel-hover rounded-2xl p-6 h-full flex flex-col justify-between group"
                >
                  <div>
                    <div className={`w-11 h-11 rounded-xl bg-gradient-to-br border flex items-center justify-center mb-4 ${f.color}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-lg font-semibold text-white group-hover:text-sky-300 transition">
                      {f.title}
                    </h3>
                    <p className="mt-2 text-sm text-slate-400 leading-relaxed">{f.desc}</p>
                  </div>
                  <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-sky-400 group-hover:gap-2.5 transition-all">
                    Open module <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* UN SDG 10 Mission Section */}
      <section className="border-y border-slate-800/80 bg-[#0A1120]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-20 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-rose-500/15 border border-rose-400/30 px-3.5 py-1 mb-5">
              <HeartHandshake className="w-4 h-4 text-rose-300" />
              <span className="text-xs font-semibold uppercase tracking-wider text-rose-200">
                UN SDG 10 — Reduced Inequalities
              </span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-white leading-tight">
              Talent is everywhere. Opportunity shouldn’t depend on geography or income.
            </h2>
            <p className="mt-4 text-slate-300 leading-relaxed">
              Millions of promising athletes in villages and small towns face barriers to coaching, synthetic tracks, equipment, and transparent tournament pathways. ATHLETIX removes those barriers with free AI coaching in English, Tamil & Hindi, government facility prioritization, and direct access to official schemes.
            </p>
            <div className="mt-6 space-y-3">
              {[
                'Prioritizes free & government-supported grounds and sports hostels first',
                'Supports village → taluk → district → state → national progression',
                'Never mixes unverified self-submissions with officially verified records',
                'Live SDG 10 Impact Dashboard powered strictly by real database metrics',
              ].map((pt) => (
                <div key={pt} className="flex items-start gap-2.5 text-sm text-slate-200">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{pt}</span>
                </div>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/sdg10-impact" className="btn-emerald">
                <Globe2 className="w-4 h-4" />
                View Live SDG 10 Dashboard
              </Link>
              <Link to="/auth?mode=register" className="btn-secondary">
                Create Free Athlete Profile
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="glass-panel rounded-2xl p-6 border-emerald-500/20">
              <Sparkles className="w-6 h-6 text-emerald-400 mb-3" />
              <h3 className="text-lg font-semibold text-white">Multilingual AI Mentor</h3>
              <p className="mt-2 text-sm text-slate-400">
                Natural language guidance in <strong className="text-slate-200">English, தமிழ், and हिन्दी</strong> so language is never a barrier to smart training.
              </p>
            </div>
            <div className="glass-panel rounded-2xl p-6 border-sky-500/20">
              <ShieldCheck className="w-6 h-6 text-sky-400 mb-3" />
              <h3 className="text-lg font-semibold text-white">Honest Verification</h3>
              <p className="mt-2 text-sm text-slate-400">
                Strict separation between personal bests, organizer-verified records, and official federation portals.
              </p>
            </div>
            <div className="glass-panel rounded-2xl p-6 border-blue-500/20 sm:col-span-2">
              <Users className="w-6 h-6 text-blue-400 mb-3" />
              <h3 className="text-lg font-semibold text-white">Six Connected Roles</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {['Athletes', 'Coaches', 'Sports Academies', 'Facility Owners', 'Competition Organizers', 'Administrators'].map((r) => (
                  <span
                    key={r}
                    className="rounded-lg bg-slate-800/80 border border-slate-700 px-3 py-1 text-xs font-medium text-slate-200"
                  >
                    {r}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
