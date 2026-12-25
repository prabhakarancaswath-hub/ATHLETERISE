import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Clock,
  Dumbbell,
  Flame,
  HeartPulse,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import { DemoBadge, PageHeader } from '../components/UI';

interface ProgramDay {
  id: string;
  day: string;
  type: 'skill' | 'strength' | 'recovery' | 'rest';
  title: string;
  duration: string;
  effort: string;
  drills: string[];
}

interface TrainingProgram {
  id: string;
  sport: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  summary: string;
  days: ProgramDay[];
}

const PROGRAMS: TrainingProgram[] = [
  {
    id: 'ath-beg',
    sport: 'Athletics',
    level: 'Beginner',
    summary: 'Safe 4-day foundation using bodyweight and open ground—zero gym equipment required.',
    days: [
      { id: 'ab-mon', day: 'Monday', type: 'skill', title: 'Sprint Form & A-Skips', duration: '40 min', effort: 'Easy-Moderate', drills: ['8 min light jog & dynamic leg swings', '2 × 30m A-skips (tall posture)', '4 × 50m relaxed strides with full walk recovery', '10 min gentle calf & hip stretch'] },
      { id: 'ab-tue', day: 'Tuesday', type: 'strength', title: 'Bodyweight Core & Balance', duration: '35 min', effort: 'Moderate', drills: ['2 × 10 controlled bodyweight squats', '2 × 8 push-ups (knee option welcome)', '2 × 25s forearm plank', 'Single-leg balance holds 30s each'] },
      { id: 'ab-wed', day: 'Wednesday', type: 'rest', title: 'Full Rest & Hydration', duration: '—', effort: 'Rest', drills: ['8–9 hours sleep target', 'Everyday balanced home meals', 'Light walking only if feeling stiff'] },
      { id: 'ab-thu', day: 'Thursday', type: 'skill', title: 'Agility & Coordination', duration: '40 min', effort: 'Moderate', drills: ['Cone or bottle zig-zag walks into light jogs', '4 × 40m relaxed acceleration build-ups', 'Jump-rope rhythm (optional) 2 × 60s'] },
      { id: 'ab-fri', day: 'Friday', type: 'rest', title: 'Rest & Academic Focus', duration: '—', effort: 'Rest', drills: ['Pause intense sprints to allow adaptation', 'Gentle shoulder & hamstring stretch'] },
      { id: 'ab-sat', day: 'Saturday', type: 'recovery', title: 'Active Recovery Jog & Mobility', duration: '30 min', effort: 'Easy', drills: ['15 min conversational jog/walk', '15 min hip, ankle & thoracic mobility flow'] },
      { id: 'ab-sun', day: 'Sunday', type: 'rest', title: 'Complete Recovery Day', duration: '—', effort: 'Rest', drills: ['Full rest before starting the next week'] },
    ],
  },
  {
    id: 'ath-int',
    sport: 'Athletics',
    level: 'Intermediate',
    summary: 'Balanced 200m/400m rhythm, curve relaxation, and injury-prevention strength (coach-supervised).',
    days: [
      { id: 'ai-mon', day: 'Monday', type: 'skill', title: 'Curve Rhythm & Stride Mechanics', duration: '50 min', effort: 'Moderate-High', drills: ['12 min warm-up + dynamic mobility', '3 × 30m upright wicket runs', '4 × 120m smooth curve-to-straight strides (full 3m rest)'] },
      { id: 'ai-tue', day: 'Tuesday', type: 'strength', title: 'Single-Leg Stability & Core', duration: '45 min', effort: 'Moderate', drills: ['3 × 8 split squats per leg', '3 × 10 glute bridges', '3 × 35s side planks', 'Hamstring mobility cool-down'] },
      { id: 'ai-wed', day: 'Wednesday', type: 'rest', title: 'Rest & Recovery Check', duration: '—', effort: 'Rest', drills: ['Check energy & soreness before Thursday', 'Adequate sleep and water intake'] },
      { id: 'ai-thu', day: 'Thursday', type: 'skill', title: 'Paced Tempo & Posture', duration: '45 min', effort: 'Moderate', drills: ['4 × 200m relaxed controlled tempo (~75% feel)', 'Full walk-back recovery', '10 min breathing down-regulation'] },
      { id: 'ai-fri', day: 'Friday', type: 'strength', title: 'Upper-Body & Trunk Control', duration: '35 min', effort: 'Moderate', drills: ['3 × 10 push-ups', '3 × 10 dead bugs', 'Easy cool-down stretch'] },
      { id: 'ai-sat', day: 'Saturday', type: 'recovery', title: 'Light Mobility & Review', duration: '30 min', effort: 'Easy', drills: ['Easy aerobic flush + review weekly log with coach'] },
      { id: 'ai-sun', day: 'Sunday', type: 'rest', title: 'Full Rest Day', duration: '—', effort: 'Rest', drills: ['Rest completely'] },
    ],
  },
  {
    id: 'bad-beg',
    sport: 'Badminton',
    level: 'Beginner',
    summary: 'Footwork base recovery, shadow drills, and shoulder care for community-court beginners.',
    days: [
      { id: 'bb-mon', day: 'Monday', type: 'skill', title: '4-Corner Shadow Footwork', duration: '35 min', effort: 'Moderate', drills: ['Light skipping warm-up', '3 × 2 min split-step & center base return', 'Wall drive consistency drill'] },
      { id: 'bb-tue', day: 'Tuesday', type: 'strength', title: 'Leg Balance & Wrist Control', duration: '30 min', effort: 'Moderate', drills: ['2 × 10 controlled lunges per leg', '2 × 30s forearm plank', 'Gentle wrist/forearm mobility'] },
      { id: 'bb-wed', day: 'Wednesday', type: 'rest', title: 'Rest Day', duration: '—', effort: 'Rest', drills: ['Full rest & hydration'] },
      { id: 'bb-thu', day: 'Thursday', type: 'skill', title: 'Serve & Net Touch Basics', duration: '40 min', effort: 'Easy-Moderate', drills: ['20 low backhand serves', '20 high forehand clears (practice feel)', 'Gentle shoulder cool-down'] },
      { id: 'bb-fri', day: 'Friday', type: 'rest', title: 'Rest Day', duration: '—', effort: 'Rest', drills: ['Sleep and light mobility'] },
      { id: 'bb-sat', day: 'Saturday', type: 'recovery', title: 'Easy Friendly Rally', duration: '35 min', effort: 'Easy', drills: ['Relaxed cooperative rallies focused on smooth footwork'] },
      { id: 'bb-sun', day: 'Sunday', type: 'rest', title: 'Full Rest Day', duration: '—', effort: 'Rest', drills: ['Full recovery'] },
    ],
  },
];

const CHECKED_KEY = 'athletix_program_checked_days';

export const TrainingProgramsPage: React.FC = () => {
  const [selectedId, setSelectedId] = useState(PROGRAMS[0].id);
  const [completed, setCompleted] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(CHECKED_KEY);
      return raw ? JSON.parse(raw) : ['ab-mon'];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(CHECKED_KEY, JSON.stringify(completed));
    } catch {
      // ignore
    }
  }, [completed]);

  const active = PROGRAMS.find((p) => p.id === selectedId) || PROGRAMS[0];
  const toggleDay = (dayId: string) => {
    setCompleted((prev) => (prev.includes(dayId) ? prev.filter((id) => id !== dayId) : [...prev, dayId]));
  };

  const progCompletedCount = active.days.filter((d) => completed.includes(d.id)).length;
  const pct = Math.round((progCompletedCount / active.days.length) * 100);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Coach-Supervised Sample Schedules · Safe Progressions"
        title="Training Programs"
        description="Structured weekly development tracks featuring built-in rest days, minimal equipment options, and local progress check-offs."
        action={
          <button onClick={() => setCompleted([])} className="btn-secondary !text-xs">
            <RotateCcw className="w-4 h-4" /> Reset Checklist
          </button>
        }
      />

      <div className="rounded-2xl bg-amber-500/10 border border-amber-400/25 p-4 flex items-start gap-3 text-xs text-amber-200">
        <ShieldAlert className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
        <p>
          <strong>Safety First:</strong> Sample programmes are educational templates—not medical advice or extreme regimens. Adapt intensity with a qualified coach, respect rest days, and stop immediately if you feel pain or dizziness.
        </p>
      </div>

      {/* Program Switcher */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {PROGRAMS.map((p) => {
          const isActive = p.id === active.id;
          return (
            <button
              key={p.id}
              onClick={() => setSelectedId(p.id)}
              className={`text-left glass-panel rounded-2xl p-5 transition ${
                isActive ? 'border-[var(--accent-primary)] ring-1 ring-lime-400/30' : 'hover:border-slate-600'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full accent-bg-soft border">
                  {p.sport} · {p.level}
                </span>
                <DemoBadge label="DEMO" />
              </div>
              <p className="font-bold text-white text-sm">{p.sport} {p.level} Track</p>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">{p.summary}</p>
            </button>
          );
        })}
      </div>

      {/* Progress Bar */}
      <div className="glass-panel rounded-2xl p-5">
        <div className="flex items-center justify-between gap-2 mb-2 text-xs">
          <span className="font-bold text-white flex items-center gap-2">
            <Flame className="w-4 h-4 accent-text" />
            Weekly Completion — {active.sport} {active.level}
          </span>
          <span className="font-mono font-bold accent-text">{progCompletedCount}/{active.days.length} days ({pct}%)</span>
        </div>
        <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{ width: `${pct}%`, background: 'linear-gradient(90deg, var(--accent-secondary), var(--accent-primary))' }}
          />
        </div>
      </div>

      {/* 7-Day Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {active.days.map((d) => {
          const done = completed.includes(d.id);
          const typeBadge =
            d.type === 'rest'
              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30'
              : d.type === 'recovery'
              ? 'bg-cyan-500/15 text-cyan-300 border-cyan-400/30'
              : d.type === 'strength'
              ? 'bg-indigo-500/15 text-indigo-300 border-indigo-400/30'
              : 'accent-bg-soft';
          return (
            <div
              key={d.id}
              className={`glass-panel rounded-2xl p-5 flex flex-col justify-between transition ${
                done ? 'border-emerald-400/45 bg-emerald-950/15' : ''
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-sm font-bold text-white">{d.day}</span>
                  <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${typeBadge}`}>
                    {d.type}
                  </span>
                </div>
                <h3 className="font-semibold text-slate-100 text-sm">{d.title}</h3>
                <div className="flex items-center gap-3 text-[11px] text-slate-400 mt-1 mb-3">
                  <span className="inline-flex items-center gap-1"><Clock className="w-3 h-3" /> {d.duration}</span>
                  <span className="inline-flex items-center gap-1">
                    {d.type === 'rest' ? <HeartPulse className="w-3 h-3" /> : <Dumbbell className="w-3 h-3" />}
                    {d.effort}
                  </span>
                </div>
                <ul className="space-y-1.5 text-xs text-slate-300 list-disc list-inside">
                  {d.drills.map((dr, idx) => (
                    <li key={idx}>{dr}</li>
                  ))}
                </ul>
              </div>

              <button
                onClick={() => toggleDay(d.id)}
                className={`mt-5 w-full flex items-center justify-center gap-2 rounded-xl py-2 text-xs font-semibold border transition ${
                  done
                    ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200'
                    : 'bg-[var(--bg-elevated)] border-slate-700 text-slate-300 hover:border-slate-500'
                }`}
                aria-pressed={done}
              >
                {done ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <Circle className="w-4 h-4" />}
                {done ? 'Completed (Local)' : 'Mark Day Complete'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
