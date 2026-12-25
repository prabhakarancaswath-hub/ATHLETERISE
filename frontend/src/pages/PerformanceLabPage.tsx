import React, { useMemo, useState } from 'react';
import {
  Activity,
  Award,
  Flame,
  HeartPulse,
  LineChart as LineChartIcon,
  Plus,
  Radio,
  ShieldCheck,
  TrendingUp,
  Watch,
} from 'lucide-react';
import { useSmartBand } from '../context/SmartBandContext';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  DEMO_TRAINING_SESSIONS,
  MONTHLY_TRAINING_ACTIVITY,
  PERFORMANCE_EVENTS,
  type PerformanceEventRecord,
} from '../data/sportsTechMockData';
import { DemoBadge, Modal, PageHeader } from '../components/UI';

export const PerformanceLabPage: React.FC = () => {
  const { band, startDemo, stopDemo } = useSmartBand();
  const [eventsData, setEventsData] = useState<PerformanceEventRecord[]>(PERFORMANCE_EVENTS);
  const [selectedId, setSelectedId] = useState<string>('ath-100m');
  const [sportFilter, setSportFilter] = useState<string>('All');
  const [showAdd, setShowAdd] = useState(false);
  const [sampleMonth, setSampleMonth] = useState('Dec+');
  const [sampleVal, setSampleVal] = useState('');
  const [sampleMeet, setSampleMeet] = useState('Personal Track Practice');

  const sports = useMemo(
    () => ['All', ...Array.from(new Set(eventsData.map((e) => e.sport)))],
    [eventsData]
  );

  const visibleEvents = useMemo(
    () => (sportFilter === 'All' ? eventsData : eventsData.filter((e) => e.sport === sportFilter)),
    [eventsData, sportFilter]
  );

  const active = eventsData.find((e) => e.id === selectedId) || visibleEvents[0] || eventsData[0];

  const handleAddSample = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(sampleVal);
    if (!Number.isFinite(numeric) || numeric <= 0) return;

    setEventsData((prev) =>
      prev.map((ev) => {
        if (ev.id !== active.id) return ev;
        const lastBench = ev.history[ev.history.length - 1]?.benchmark ?? numeric;
        return {
          ...ev,
          history: [
            ...ev.history,
            {
              month: sampleMonth || 'New',
              value: numeric,
              benchmark: lastBench,
              source: 'sample_entry',
              meet: `${sampleMeet} [Athlete Sample]`,
            },
          ],
        };
      })
    );
    setSampleVal('');
    setShowAdd(false);
  };

  const sprintComparison = eventsData
    .filter((e) => e.sport === 'Athletics' && !e.higherIsBetter)
    .map((e) => ({
      event: e.event.replace(' Sprint', '').replace(' Run', ''),
      athlete: e.history[e.history.length - 1].value,
      demoAvg: e.history[e.history.length - 1].benchmark,
    }));

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Advanced Athlete Analytics · Local Demo Mode"
        title="Performance Lab"
        description="Switch across sports and events to inspect personal bests, progression curves, benchmark comparisons, and training logs. Clearly separates verified demo meet records from athlete-entered samples."
        action={
          <button onClick={() => setShowAdd(true)} className="btn-primary !text-xs">
            <Plus className="w-4 h-4" /> Log Sample Mark
          </button>
        }
      />

      {/* Shared SmartBand Live Context Bar */}
      <div className="glass-panel rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-lime-400/20">
        <div className="flex flex-wrap items-center gap-4 text-xs">
          <span className="inline-flex items-center gap-2 font-bold text-white">
            <Watch className="w-4 h-4 accent-text" />
            Shared SmartBand Feed:
            <span className={`px-2 py-0.5 rounded-full text-[10px] uppercase ${band.demoMode ? 'bg-lime-500/20 text-lime-300' : 'bg-slate-800 text-slate-400'}`}>
              {band.demoMode ? 'DEMO LIVE' : band.status}
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-slate-300 font-mono">
            <HeartPulse className="w-4 h-4 text-rose-400" />
            {band.latestReading?.heartRateBpm ?? '—'} BPM (sim)
          </span>
          <span className="text-slate-400">
            Zone: <strong className="text-slate-200">{band.latestReading?.activityLevel ?? 'Standby'}</strong>
          </span>
        </div>
        <button
          onClick={() => (band.demoMode ? stopDemo() : startDemo())}
          className={band.demoMode ? 'btn-secondary !py-1.5 !px-3.5 !text-xs text-rose-300' : 'btn-lime !py-1.5 !px-3.5 !text-xs'}
        >
          <Radio className="w-3.5 h-3.5" />
          {band.demoMode ? 'Stop Sensor Demo' : 'Start Sensor Demo'}
        </button>
      </div>

      {/* Sport Filter & Event Switcher */}
      <div className="glass-panel rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {sports.map((sp) => (
            <button
              key={sp}
              onClick={() => {
                setSportFilter(sp);
                const first = sp === 'All' ? eventsData[0] : eventsData.find((e) => e.sport === sp);
                if (first) setSelectedId(first.id);
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                sportFilter === sp ? 'accent-bg-soft border' : 'bg-slate-800/70 text-slate-300 hover:text-white'
              }`}
            >
              {sp}
            </button>
          ))}
        </div>
        <select
          value={active.id}
          onChange={(e) => setSelectedId(e.target.value)}
          className="input-dark md:w-64 !py-2 !text-xs"
        >
          {visibleEvents.map((ev) => (
            <option key={ev.id} value={ev.id}>
              {ev.sport} — {ev.event}
            </option>
          ))}
        </select>
      </div>

      {/* Personal Best Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs uppercase font-semibold text-slate-400">Personal Best (Demo)</span>
            <Award className="w-5 h-5 accent-text" />
          </div>
          <p className="text-3xl font-bold font-mono text-white">{active.personalBest}</p>
          <p className="text-xs text-slate-400 mt-1">{active.event}</p>
        </div>

        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs uppercase font-semibold text-slate-400">Progression Delta</span>
            <TrendingUp className="w-5 h-5 text-emerald-400" />
          </div>
          <p className="text-2xl font-bold font-mono text-emerald-300">{active.deltaLabel}</p>
          <p className="text-xs text-slate-400 mt-1">From previous demo best ({active.previousBest})</p>
        </div>

        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs uppercase font-semibold text-slate-400">Benchmark Target</span>
            <LineChartIcon className="w-5 h-5 text-sky-400" />
          </div>
          <p className="text-lg font-bold text-white leading-snug">{active.benchmarkLabel}</p>
          <p className="text-[11px] text-amber-300 mt-1">Illustrative Demo Baseline</p>
        </div>

        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs uppercase font-semibold text-slate-400">Data Integrity</span>
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
          </div>
          <p className="text-lg font-bold text-white">
            {active.history.filter((h) => h.source === 'verified_demo').length} Meet /{' '}
            {active.history.filter((h) => h.source === 'sample_entry').length} Sample
          </p>
          <p className="text-[11px] text-slate-400 mt-1">Never mixes sample marks as official</p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Progression Line Chart */}
        <div className="lg:col-span-7 glass-panel rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-lg font-bold text-white">{active.event} Progression</h3>
              <p className="text-xs text-slate-400">
                {active.higherIsBetter ? 'Higher values show improvement' : 'Lower times show faster performance'} · Demo benchmark overlay
              </p>
            </div>
            <DemoBadge label="DEMO DATA" />
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={active.history}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} domain={['auto', 'auto']} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: 10 }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="value"
                  name={`Athlete (${active.unit})`}
                  stroke="#a3e635"
                  strokeWidth={3}
                  dot={(props: any) => {
                    const isVerified = props.payload?.source === 'verified_demo';
                    return (
                      <circle
                        key={`dot-${props.index}`}
                        cx={props.cx}
                        cy={props.cy}
                        r={isVerified ? 6 : 4}
                        fill={isVerified ? '#10b981' : '#f59e0b'}
                        stroke="#060908"
                        strokeWidth={2}
                      />
                    );
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="benchmark"
                  name={`Demo Avg (${active.unit})`}
                  stroke="#38bdf8"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 flex flex-wrap gap-4 text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Verified Competition Record [DEMO]
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Athlete-Entered Sample Record
            </span>
          </div>
        </div>

        {/* Monthly Training Activity Stacked Bar */}
        <div className="lg:col-span-5 glass-panel rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Flame className="w-4 h-4 accent-text" />
                Monthly Training Volume
              </h3>
              <p className="text-xs text-slate-400">Balanced track, strength & recovery sessions (Demo)</p>
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MONTHLY_TRAINING_ACTIVITY}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: 10 }} />
                <Legend />
                <Bar dataKey="track" stackId="a" fill="#a3e635" name="Skill/Track" radius={[0, 0, 0, 0]} />
                <Bar dataKey="strength" stackId="a" fill="#38bdf8" name="Strength" />
                <Bar dataKey="recovery" stackId="a" fill="#10b981" name="Recovery" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Sprint Comparison & Competition Records Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 glass-panel rounded-2xl p-6">
          <h3 className="text-base font-bold text-white mb-1">100m / 200m / 400m Snapshot</h3>
          <p className="text-xs text-slate-400 mb-4">Latest athlete time vs fictional District Demo Average (seconds)</p>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sprintComparison}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="event" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: 10 }} />
                <Legend />
                <Bar dataKey="athlete" fill="#a3e635" name="Athlete [DEMO]" radius={[6, 6, 0, 0]} />
                <Bar dataKey="demoAvg" fill="#38bdf8" name="Benchmark [DEMO]" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-7 glass-panel rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
            <h3 className="text-base font-bold text-white">Event History — Verified vs Sample</h3>
            <DemoBadge label="DEMO RECORDS" />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[var(--bg-elevated)] text-slate-400 uppercase">
                <tr>
                  <th className="px-4 py-3">Period</th>
                  <th className="px-4 py-3">Meet / Session</th>
                  <th className="px-4 py-3">Result</th>
                  <th className="px-4 py-3">Source Badge</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {active.history
                  .slice()
                  .reverse()
                  .map((h, i) => (
                    <tr key={`${h.month}-${i}`} className="hover:bg-slate-800/30">
                      <td className="px-4 py-3 font-mono text-slate-300">{h.month}</td>
                      <td className="px-4 py-3 text-white font-medium">{h.meet}</td>
                      <td className="px-4 py-3 font-mono font-bold accent-text">
                        {h.value} {active.unit}
                      </td>
                      <td className="px-4 py-3">
                        {h.source === 'verified_demo' ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                            <ShieldCheck className="w-3 h-3" /> Verified Meet [DEMO]
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-400/35 px-2.5 py-0.5 text-[10px] font-bold text-amber-300">
                            Athlete Sample Entry
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Training Session History */}
      <div className="glass-panel rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Activity className="w-4 h-4 text-sky-400" />
            Recent Training Session History
          </h3>
          <DemoBadge label="DEMO LOG" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {DEMO_TRAINING_SESSIONS.map((s) => (
            <div key={s.id} className="rounded-xl bg-[var(--bg-elevated)] border border-slate-800 p-4">
              <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                <span className="font-mono">{s.date}</span>
                <span className="accent-text font-semibold">{s.duration} min</span>
              </div>
              <p className="text-sm font-bold text-white">{s.drill}</p>
              <p className="text-xs text-slate-400 mt-1">{s.sport} · {s.effort}</p>
              <p className="text-[11px] text-slate-500 mt-2">{s.note}</p>
            </div>
          ))}
        </div>
      </div>

      <Modal open={showAdd} onClose={() => setShowAdd(false)} title={`Log Sample Record — ${active.event}`}>
        <form onSubmit={handleAddSample} className="space-y-4 text-sm">
          <p className="text-xs text-amber-200 bg-amber-500/10 border border-amber-400/30 rounded-xl p-3">
            Logged values stay stored locally as <strong>Athlete Sample Entry</strong> and are never mixed with officially verified competition records.
          </p>
          <div>
            <label className="block text-xs text-slate-300 mb-1">Label / Month</label>
            <input required value={sampleMonth} onChange={(e) => setSampleMonth(e.target.value)} className="input-dark" />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">Value ({active.unit})</label>
            <input
              type="number"
              step="0.01"
              required
              placeholder={active.higherIsBetter ? 'e.g. 6.50' : 'e.g. 11.18'}
              value={sampleVal}
              onChange={(e) => setSampleVal(e.target.value)}
              className="input-dark"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">Session / Test Name</label>
            <input value={sampleMeet} onChange={(e) => setSampleMeet(e.target.value)} className="input-dark" />
          </div>
          <button type="submit" className="btn-primary w-full">Save Sample Entry</button>
        </form>
      </Modal>
    </div>
  );
};
