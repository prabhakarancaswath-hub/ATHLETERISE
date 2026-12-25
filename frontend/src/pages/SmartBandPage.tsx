import React, { useState } from 'react';
import {
  Activity,
  BatteryCharging,
  Bluetooth,
  BluetoothConnected,
  BluetoothOff,
  Clock,
  Footprints,
  HeartPulse,
  Play,
  Radio,
  ShieldAlert,
  Square,
  Trash2,
  Watch,
  Wifi,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useSmartBand } from '../context/SmartBandContext';
import { useAppUI } from '../context/AppUIContext';
import { DemoBadge, PageHeader } from '../components/UI';

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60).toString().padStart(2, '0');
  const s = (sec % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

export const SmartBandPage: React.FC = () => {
  const { addNotification } = useAppUI();
  const { band, connect, disconnect, toggleDemoMode, startSession, stopSession, clearHistory } = useSmartBand();
  const [bleNote, setBleNote] = useState('');

  const handleConnect = async () => {
    setBleNote('Simulating Bluetooth Low Energy scan & pairing sequence...');
    await connect();
    setBleNote('Paired with SIM-BAND-AX01 simulator (no physical hardware connected).');
    addNotification({
      title: 'SmartBand Simulator Connected',
      message: 'Turn on DEMO MODE to stream clearly labeled simulated BPM & movement readings.',
      type: 'smartband',
    });
  };

  const handleDisconnect = async () => {
    await disconnect();
    setBleNote('Disconnected from simulator.');
  };

  const handleToggleDemo = () => {
    const next = !band.demoMode;
    toggleDemoMode(next);
    if (next) {
      addNotification({
        title: 'SmartBand DEMO MODE Active',
        message: 'Streaming simulated heart-rate & movement telemetry every 2 seconds across Dashboard, Lab & RiseCoach.',
        type: 'smartband',
      });
    }
  };

  const bpm = band.latestReading?.heartRateBpm ?? null;
  const activity = band.latestReading?.activityLevel ?? 'Standby';
  const isConnected = band.status === 'connected';
  const isBusy = band.status === 'scanning' || band.status === 'pairing';

  const statusColor = isConnected
    ? 'text-lime-300 bg-lime-500/15 border-lime-400/35'
    : isBusy
    ? 'text-sky-300 bg-sky-500/15 border-sky-400/35'
    : 'text-slate-400 bg-slate-800/80 border-slate-700';

  const chartData = band.history.map((r) => ({
    time: r.timestamp,
    bpm: r.heartRateBpm,
    movement: r.movementIndex,
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Wearable Telemetry · BLE Ready Architecture"
        title="SmartBand Control Centre"
        description="Preview Bluetooth wearable pairing, heart-rate monitoring, movement tracking, and training-session timers. All readings here are explicitly simulated for demonstration."
        action={
          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleToggleDemo}
              className={band.demoMode ? 'btn-lime !text-xs' : 'btn-primary !text-xs'}
            >
              <Radio className={`w-4 h-4 ${band.demoMode ? 'animate-pulse' : ''}`} />
              {band.demoMode ? 'DEMO MODE: ON (Simulating)' : 'Activate DEMO MODE'}
            </button>
            {!isConnected ? (
              <button onClick={handleConnect} disabled={isBusy} className="btn-secondary !text-xs">
                <Bluetooth className="w-4 h-4 text-sky-400" />
                {band.status === 'scanning'
                  ? 'Scanning...'
                  : band.status === 'pairing'
                  ? 'Pairing...'
                  : 'Pair Bluetooth (Sim)'}
              </button>
            ) : (
              <button onClick={handleDisconnect} className="btn-secondary !text-xs text-rose-300">
                <BluetoothOff className="w-4 h-4" />
                Disconnect
              </button>
            )}
          </div>
        }
      />

      {/* Explicit honesty banner */}
      <div className="rounded-2xl bg-amber-500/10 border border-amber-400/30 p-4 flex items-start gap-3 text-xs sm:text-sm text-amber-200">
        <ShieldAlert className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
        <div>
          <strong>Simulated Sensor Disclaimer:</strong> This interface uses{' '}
          <code className="bg-black/30 px-1.5 py-0.5 rounded">SimulatedSmartBandService</code> to generate mock sensor readings for UI demonstration. It is{' '}
          <strong>not</strong> reading real Bluetooth hardware or medical sensors. A clean{' '}
          <code className="bg-black/30 px-1.5 py-0.5 rounded">ISmartBandService</code> interface is prepared for future Web Bluetooth Low Energy integration.
        </div>
      </div>

      {/* Main Split: Wearable Illustration + Telemetry Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Wearable Device SVG Card */}
        <div className="lg:col-span-5 glass-panel rounded-3xl p-6 flex flex-col items-center justify-between relative overflow-hidden">
          <div className="w-full flex items-center justify-between mb-2">
            <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold uppercase ${statusColor}`}>
              {isConnected ? <BluetoothConnected className="w-3.5 h-3.5" /> : <Bluetooth className="w-3.5 h-3.5" />}
              {band.status}
            </span>
            <DemoBadge label="SIMULATOR" />
          </div>

          {/* Custom Wearable SmartBand Illustration */}
          <div className="relative my-4 flex items-center justify-center">
            {band.demoMode && (
              <div className="absolute w-52 h-52 rounded-full border border-lime-400/30 band-pulse pointer-events-none" />
            )}
            <svg width="210" height="250" viewBox="0 0 210 250" fill="none" aria-label="SmartBand wearable device illustration">
              {/* Top & Bottom Silicone Strap */}
              <rect x="70" y="6" width="70" height="62" rx="18" fill="#182026" stroke="#2d3b45" strokeWidth="2" />
              <rect x="70" y="182" width="70" height="62" rx="18" fill="#182026" stroke="#2d3b45" strokeWidth="2" />
              {/* Strap Holes */}
              <circle cx="105" cy="24" r="4" fill="#0b1014" />
              <circle cx="105" cy="40" r="4" fill="#0b1014" />
              <circle cx="105" cy="208" r="4" fill="#0b1014" />
              <circle cx="105" cy="224" r="4" fill="#0b1014" />
              {/* Metallic Bezel */}
              <rect x="52" y="54" width="106" height="142" rx="28" fill="#111820" stroke={isConnected ? '#a3e635' : '#334155'} strokeWidth="3" />
              {/* Screen Glass */}
              <rect x="61" y="64" width="88" height="122" rx="21" fill="#050809" />
              {/* Subtle HR line on watch display */}
              <path
                d="M72 126 L88 126 L94 110 L102 142 L110 116 L116 126 L138 126"
                stroke={band.demoMode ? '#a3e635' : '#475569'}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Watch Text */}
              <text x="105" y="88" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="monospace" fontWeight="600">
                {band.demoMode ? 'SIM LIVE' : 'STANDBY'}
              </text>
              <text x="105" y="106" textAnchor="middle" fill={band.demoMode ? '#a3e635' : '#cbd5e1'} fontSize="22" fontFamily="monospace" fontWeight="700">
                {bpm ?? '--'}
              </text>
              <text x="105" y="156" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="monospace">
                BPM · SIMULATED
              </text>
              <text x="105" y="172" textAnchor="middle" fill="#38bdf8" fontSize="10" fontFamily="monospace" fontWeight="600">
                {formatDuration(band.sessionSeconds)}
              </text>
              {/* Side crown button */}
              <rect x="158" y="108" width="6" height="28" rx="3" fill="#475569" />
            </svg>
          </div>

          <div className="w-full space-y-3">
            <div className="text-center">
              <p className="text-sm font-bold text-white">{band.device.name}</p>
              <p className="text-[11px] text-slate-400 font-mono">
                ID: {band.device.id} · FW: {band.device.firmware}
              </p>
              {bleNote && <p className="text-[11px] accent-text mt-1">{bleNote}</p>}
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-2">
              {!band.sessionActive ? (
                <button onClick={() => startSession()} className="btn-lime !py-2.5 !text-xs">
                  <Play className="w-4 h-4" /> Start Session
                </button>
              ) : (
                <button onClick={() => stopSession()} className="btn-secondary !py-2.5 !text-xs text-rose-300">
                  <Square className="w-4 h-4" /> Stop Session
                </button>
              )}
              <button onClick={() => clearHistory()} className="btn-secondary !py-2.5 !text-xs">
                <Trash2 className="w-4 h-4" /> Clear Log
              </button>
            </div>
          </div>
        </div>

        {/* Live Telemetry Metrics + Waveform Chart */}
        <div className="lg:col-span-7 space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            <div className="glass-panel rounded-2xl p-4">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <span>Heart Rate</span>
                <HeartPulse className={`w-4 h-4 text-rose-400 ${band.demoMode ? 'animate-pulse' : ''}`} />
              </div>
              <p className="text-2xl font-bold font-mono text-white">
                {bpm ?? '—'} <span className="text-xs font-normal text-slate-400">BPM</span>
              </p>
              <p className="text-[10px] text-amber-300 mt-1 uppercase font-semibold">Simulated</p>
            </div>

            <div className="glass-panel rounded-2xl p-4">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <span>Activity</span>
                <Footprints className="w-4 h-4 accent-text" />
              </div>
              <p className="text-sm font-bold text-white leading-tight mt-1">{activity}</p>
              <p className="text-[11px] text-slate-400 font-mono mt-1">
                {band.latestReading?.cadenceSpm ?? 0} spm (sim)
              </p>
            </div>

            <div className="glass-panel rounded-2xl p-4">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <span>Session</span>
                <Clock className="w-4 h-4 text-sky-400" />
              </div>
              <p className="text-2xl font-bold font-mono text-white">{formatDuration(band.sessionSeconds)}</p>
              <p className="text-[10px] text-emerald-400 mt-1 uppercase font-semibold">
                {band.sessionActive ? 'Recording Sim' : 'Idle'}
              </p>
            </div>

            <div className="glass-panel rounded-2xl p-4">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <span>Battery</span>
                <BatteryCharging className="w-4 h-4 text-emerald-400" />
              </div>
              <p className="text-2xl font-bold font-mono text-white">{band.device.batteryPct}%</p>
              <p className="text-[10px] text-slate-400 mt-1 font-mono inline-flex items-center gap-1">
                <Wifi className="w-3 h-3" /> {band.device.signalDbm} dBm
              </p>
            </div>
          </div>

          <div className="glass-panel rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Activity className="w-4 h-4 accent-text" />
                  Simulated Heart-Rate & Movement Stream
                </h3>
                <p className="text-xs text-slate-400">Live updates every 2 seconds while DEMO MODE is active</p>
              </div>
              <DemoBadge label="SIMULATED" />
            </div>

            {chartData.length === 0 ? (
              <div className="h-56 flex flex-col items-center justify-center text-slate-400 text-xs gap-2">
                <Watch className="w-8 h-8 text-slate-600" />
                <p>Click <strong>Activate DEMO MODE</strong> or <strong>Start Session</strong> to stream simulated readings.</p>
              </div>
            ) : (
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="hrGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#a3e635" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#a3e635" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="time" stroke="#64748b" fontSize={10} />
                    <YAxis stroke="#64748b" fontSize={10} domain={[50, 180]} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '10px' }}
                    />
                    <Area type="monotone" dataKey="bpm" stroke="#a3e635" strokeWidth={2.5} fill="url(#hrGrad)" name="Simulated BPM" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Sensor Data History Table */}
      <div className="glass-panel rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <h3 className="text-sm font-bold text-white">Recent Sensor Log History ({band.history.length} readings)</h3>
          <span className="text-[11px] text-amber-300 font-semibold">Simulated Local Buffer</span>
        </div>
        {band.history.length === 0 ? (
          <p className="p-6 text-xs text-slate-400 text-center">No readings captured yet.</p>
        ) : (
          <div className="overflow-x-auto max-h-64">
            <table className="w-full text-xs text-left">
              <thead className="bg-[var(--bg-elevated)] text-slate-400 uppercase sticky top-0">
                <tr>
                  <th className="px-4 py-2.5">Timestamp</th>
                  <th className="px-4 py-2.5">Heart Rate (Sim)</th>
                  <th className="px-4 py-2.5">Activity Zone</th>
                  <th className="px-4 py-2.5">Movement Index</th>
                  <th className="px-4 py-2.5">Battery</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {band.history
                  .slice()
                  .reverse()
                  .map((r, i) => (
                    <tr key={`${r.timestamp}-${i}`} className="hover:bg-slate-800/30">
                      <td className="px-4 py-2.5 font-mono text-slate-300">{r.timestamp}</td>
                      <td className="px-4 py-2.5 font-mono font-bold text-lime-300">{r.heartRateBpm} BPM</td>
                      <td className="px-4 py-2.5 text-slate-200">{r.activityLevel}</td>
                      <td className="px-4 py-2.5 font-mono text-sky-300">{r.movementIndex}/100</td>
                      <td className="px-4 py-2.5 font-mono text-slate-400">{r.batteryPct}%</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Developer BLE Seam Info */}
      <div className="glass-panel rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="text-xs text-slate-400 leading-relaxed max-w-3xl">
          <p className="font-bold text-white mb-1">Hardware Integration Seam Ready</p>
          <p>
            The UI talks exclusively to <code className="text-sky-300">ISmartBandService</code> inside{' '}
            <code className="text-slate-200">src/services/smartBandService.ts</code>. To pair a physical BLE band later, implement Web Bluetooth GATT UUIDs{' '}
            <code>0x180D</code> (Heart Rate) and <code>0x180F</code> (Battery) behind the same interface without touching any React view.
          </p>
        </div>
      </div>
    </div>
  );
};
