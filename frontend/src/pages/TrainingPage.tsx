import React, { useEffect, useState } from 'react';
import {
  Activity,
  Calendar,
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  Target,
} from 'lucide-react';
import { WEEKLY_BAR_DATA } from '../data/crimsonMockData';
import { useEcosystem } from '../context/EcosystemContext';

const WORKOUTS = [
  { id: 'w1', title: 'Speed Drills', meta: '30 min · Intermediate', steps: ['8 min easy jog & leg swings', '3 × 30m A-skips tall posture', '4 × 50m smooth strides (full walk recovery)', '5 min calf & hamstring stretch'] },
  { id: 'w2', title: 'Core & Stability', meta: '25 min · Bodyweight', steps: ['3 × 10 controlled squats', '3 × 8 push-ups (knee option OK)', '3 × 30s forearm plank', 'Hip mobility cool-down'] },
  { id: 'w3', title: 'Active Recovery Mobility', meta: '20 min · Easy', steps: ['10 min relaxed walk', '10 min ankle, hip & shoulder flow'] },
];

export const TrainingPage: React.FC = () => {
  const { showToast } = useEcosystem();
  const [activeWorkout, setActiveWorkout] = useState(WORKOUTS[0]);
  const [completedIds, setCompletedIds] = useState<string[]>(['w2']);
  const [running, setRunning] = useState(false);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [running]);

  const pct = Math.min(100, 62 + completedIds.length * 12);
  const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
  const secs = (seconds % 60).toString().padStart(2, '0');

  const markDone = (id: string) => {
    setCompletedIds((prev) => {
      const has = prev.includes(id);
      if (!has) showToast('Workout marked complete locally [Demo]!');
      return has ? prev : [...prev, id];
    });
  };

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-extrabold text-3xl text-[#25201D]">Training</h1>
          <p className="text-xs text-[#6E5B50]">Simulated weekly plan & workout tracker (Demo)</p>
        </div>
        <span className="p-2.5 rounded-2xl bg-[#F1E5D5] text-[#680D17]">
          <Calendar className="w-5 h-5" />
        </span>
      </div>

      {/* Screen 5: Crimson Weekly Progress Card with Gold Day Bars */}
      <section className="rounded-3xl p-6 burgundy-hero shadow-burgundy space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-white/80 uppercase tracking-wider">Your Weekly Progress</p>
            <p className="font-display font-extrabold text-5xl sm:text-6xl text-white mt-1 leading-none">{pct}%</p>
            <p className="text-xs text-[#F5C451] font-semibold mt-2">{Math.min(5, 2 + completedIds.length)}/5 Sessions (Demo)</p>
          </div>
          <div className="w-16 h-16 rounded-full border-4 border-[#F5C451] bg-white/10 flex items-center justify-center shrink-0">
            <Activity className="w-8 h-8 text-[#F5C451]" />
          </div>
        </div>

        <div className="grid grid-cols-7 gap-2 items-end h-28 pt-2">
          {WEEKLY_BAR_DATA.map((d) => {
            const hPct = Math.max(18, Math.round((d.minutes / 50) * 100));
            return (
              <div key={d.day} className="flex flex-col items-center gap-2 h-full justify-end">
                <div className="w-full max-w-[18px] h-20 rounded-full bg-white/15 flex items-end overflow-hidden">
                  <div
                    className="w-full rounded-full transition-all duration-500"
                    style={{
                      height: `${hPct}%`,
                      background: d.done
                        ? 'linear-gradient(180deg, #F5C451 0%, #D9A62E 100%)'
                        : 'rgba(255,255,255,0.28)',
                    }}
                  />
                </div>
                <span className="text-[11px] font-semibold text-white/85">{d.day}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Today's Workout Card */}
      <section className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="font-display font-bold text-lg text-[#25201D]">Today’s Workout</h2>
          {running && (
            <span className="font-mono text-xs font-bold text-[#8F1018] bg-[#FCE8E6] px-2.5 py-1 rounded-full">
              Live Timer: {mins}:{secs}
            </span>
          )}
        </div>

        <div className="ax-card rounded-3xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-[#FCE8E6] text-[#C8202B] flex items-center justify-center shrink-0">
                <Activity className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <h3 className="font-display font-bold text-lg text-[#25201D]">{activeWorkout.title}</h3>
                <p className="text-xs text-[#6E5B50]">{activeWorkout.meta}</p>
              </div>
            </div>
            <button
              onClick={() => setRunning((r) => !r)}
              aria-label={running ? 'Pause timer' : 'Start timer'}
              className="w-11 h-11 rounded-full bg-gradient-to-br from-[#C8202B] to-[#8F1018] text-white flex items-center justify-center shadow-burgundy shrink-0"
            >
              {running ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
            </button>
          </div>

          <ul className="space-y-1.5 text-xs text-[#25201D] bg-[#FFF5E8] rounded-2xl p-4 border border-[#EAD8C1] list-disc list-inside">
            {activeWorkout.steps.map((st, idx) => <li key={idx}>{st}</li>)}
          </ul>

          <div className="flex flex-wrap gap-2">
            {WORKOUTS.map((w) => (
              <button
                key={w.id}
                onClick={() => setActiveWorkout(w)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition ${
                  activeWorkout.id === w.id
                    ? 'bg-[#680D17] text-white'
                    : 'bg-[#F1E5D5] text-[#680D17]'
                }`}
              >
                {w.title}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Your Goals Progress Bar */}
      <section className="ax-card rounded-3xl p-5 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-full bg-[#FCE8E6] text-[#8F1018] flex items-center justify-center">
              <Target className="w-5 h-5" />
            </span>
            <div>
              <h3 className="font-display font-bold text-base text-[#25201D]">Your Goals</h3>
              <p className="text-xs text-[#6E5B50]">Run 100 km this month (Sample Target)</p>
            </div>
          </div>
          <span className="font-mono font-bold text-sm text-[#8F1018]">72%</span>
        </div>
        <div className="h-2.5 w-full rounded-full bg-[#F1E5D5] overflow-hidden">
          <div
            className="h-full rounded-full"
            style={{ width: '72%', background: 'linear-gradient(90deg, #D9A62E 0%, #F5C451 100%)' }}
          />
        </div>
      </section>

      {/* Big Bottom Crimson Action Button */}
      <div className="flex gap-2.5">
        <button
          onClick={() => {
            if (!running) {
              setRunning(true);
              showToast(`Started ${activeWorkout.title} session timer!`);
            } else {
              setRunning(false);
              markDone(activeWorkout.id);
            }
          }}
          className="btn-crimson flex-1 !py-3.5 !text-base"
        >
          {running ? (
            <><CheckCircle2 className="w-5 h-5" /> Complete Workout ({mins}:{secs})</>
          ) : (
            <>Start Training <Play className="w-4 h-4 fill-white" /></>
          )}
        </button>
        {seconds > 0 && (
          <button
            onClick={() => { setRunning(false); setSeconds(0); }}
            className="btn-secondary !px-4"
            aria-label="Reset timer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
