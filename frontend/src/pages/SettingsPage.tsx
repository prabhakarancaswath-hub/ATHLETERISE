import React, { useState } from 'react';
import {
  Eye,
  Lock,
  Palette,
  RotateCcw,
  ShieldCheck,
  Watch,
} from 'lucide-react';
import { useAppUI, type AppTheme } from '../context/AppUIContext';
import { useSmartBand } from '../context/SmartBandContext';
import { PageHeader } from '../components/UI';

const THEMES: { id: AppTheme; title: string; desc: string; swatch: string }[] = [
  { id: 'lime', title: 'Electric Lime (SportsTech)', desc: 'Midnight obsidian surface with high-contrast electric lime accents.', swatch: 'bg-lime-400' },
  { id: 'athletix', title: 'ATHLETIX Navy Blue', desc: 'Deep navy foundation with electric blue and emerald accents.', swatch: 'bg-sky-400' },
  { id: 'carbon', title: 'Carbon Gold', desc: 'Dark charcoal slate with crisp amber-gold highlights.', swatch: 'bg-amber-400' },
];

export const SettingsPage: React.FC = () => {
  const {
    theme,
    setTheme,
    sidebarCollapsed,
    setSidebarCollapsed,
    privacy,
    updatePrivacy,
    addNotification,
  } = useAppUI();
  const { band, startDemo, stopDemo } = useSmartBand();
  const [savedBanner, setSavedBanner] = useState('');

  const handleSaveNote = (msg: string) => {
    setSavedBanner(msg);
    addNotification({ title: 'Settings Updated', message: msg, type: 'safeguard' });
    setTimeout(() => setSavedBanner(''), 3000);
  };

  const resetLocalData = () => {
    localStorage.removeItem('athletix_saved_events');
    localStorage.removeItem('athletix_saved_sponsors');
    localStorage.removeItem('athletix_program_checked_days');
    localStorage.removeItem('athletix_risecoach_history');
    handleSaveNote('Local demo bookmarks, checklists & chat history cleared.');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        eyebrow="Preferences, Privacy & Youth Safeguarding"
        title="Settings & Privacy Controls"
        description="Customize your theme, layout, public/private athlete profile visibility, and guardian-assisted safeguards. All settings save locally in your browser."
      />

      {savedBanner && (
        <div role="status" className="rounded-xl bg-emerald-500/15 border border-emerald-400/35 px-4 py-3 text-sm text-emerald-200">
          {savedBanner}
        </div>
      )}

      {/* Appearance & Layout */}
      <section className="glass-panel rounded-2xl p-6 space-y-5">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Palette className="w-5 h-5 accent-text" />
          Visual Theme & Layout
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {THEMES.map((t) => {
            const active = theme === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTheme(t.id)}
                aria-pressed={active}
                className={`text-left rounded-2xl p-4 border transition ${
                  active ? 'accent-bg-soft border' : 'bg-[var(--bg-elevated)] border-slate-800 hover:border-slate-600'
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className={`w-3.5 h-3.5 rounded-full ${t.swatch}`} />
                  <span className="text-sm font-bold text-white">{t.title}</span>
                </div>
                <p className="text-xs text-slate-400">{t.desc}</p>
              </button>
            );
          })}
        </div>

        <label className="flex items-center justify-between gap-4 rounded-xl bg-[var(--bg-elevated)] border border-slate-800 p-4 cursor-pointer">
          <div>
            <p className="text-sm font-semibold text-white">Compact Sidebar by Default</p>
            <p className="text-xs text-slate-400">Collapse desktop navigation to icons for wider charts.</p>
          </div>
          <input
            type="checkbox"
            checked={sidebarCollapsed}
            onChange={(e) => setSidebarCollapsed(e.target.checked)}
            className="w-5 h-5 accent-lime-400"
          />
        </label>
      </section>

      {/* Athlete Privacy Settings */}
      <section className="glass-panel rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Lock className="w-5 h-5 text-sky-400" />
          Athlete Privacy & Profile Visibility
        </h2>

        <label className="flex items-center justify-between gap-4 rounded-xl bg-[var(--bg-elevated)] border border-slate-800 p-4 cursor-pointer">
          <div className="flex items-start gap-3">
            <Eye className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-white">Public Sports Portfolio</p>
              <p className="text-xs text-slate-400">
                Current mode: <strong className="accent-text">{privacy.profileVisibility.toUpperCase()}</strong>. Private mode hides your demo portfolio from public searches.
              </p>
            </div>
          </div>
          <select
            value={privacy.profileVisibility}
            onChange={(e) => {
              const v = e.target.value as 'public' | 'private';
              updatePrivacy({ profileVisibility: v });
              handleSaveNote(`Profile visibility set to ${v.toUpperCase()}.`);
            }}
            className="input-dark !w-36 !py-2 !text-xs"
            aria-label="Profile visibility"
          >
            <option value="public">Public</option>
            <option value="private">Private</option>
          </select>
        </label>

        <label className="flex items-center justify-between gap-4 rounded-xl bg-[var(--bg-elevated)] border border-slate-800 p-4 cursor-pointer">
          <div>
            <p className="text-sm font-semibold text-white">Show District / Taluk Location</p>
            <p className="text-xs text-slate-400">Never displays street addresses or exact GPS coordinates publicly.</p>
          </div>
          <input
            type="checkbox"
            checked={privacy.showLocation}
            onChange={(e) => updatePrivacy({ showLocation: e.target.checked })}
            className="w-5 h-5 accent-lime-400"
          />
        </label>
      </section>

      {/* Guardian-Assisted Experience */}
      <section className="glass-panel rounded-2xl p-6 space-y-4 border-emerald-500/25">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
          Guardian-Assisted Safeguards (Younger Athletes)
        </h2>

        <label className="flex items-center justify-between gap-4 rounded-xl bg-[var(--bg-elevated)] border border-slate-800 p-4 cursor-pointer">
          <div>
            <p className="text-sm font-semibold text-white">Enable Guardian-Assisted Mode (U-18)</p>
            <p className="text-xs text-slate-400">
              Enforces parent/guardian approval prompts on mentor & sponsorship requests and blocks direct private messages.
            </p>
          </div>
          <input
            type="checkbox"
            checked={privacy.guardianAssisted}
            onChange={(e) => {
              updatePrivacy({ guardianAssisted: e.target.checked });
              handleSaveNote(`Guardian-assisted safeguard mode ${e.target.checked ? 'enabled' : 'disabled'}.`);
            }}
            className="w-5 h-5 accent-emerald-400"
          />
        </label>

        {privacy.guardianAssisted && (
          <div>
            <label htmlFor="guardian-email-input" className="block text-xs font-semibold text-slate-300 mb-1.5">
              Guardian Notification Email (Stored Locally Only)
            </label>
            <input
              id="guardian-email-input"
              type="email"
              value={privacy.guardianEmail}
              onChange={(e) => updatePrivacy({ guardianEmail: e.target.value })}
              placeholder="parent.guardian@example.com"
              className="input-dark"
            />
          </div>
        )}
      </section>

      {/* SmartBand Quick Control & Data Reset */}
      <section className="glass-panel rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Watch className="w-4 h-4 accent-text" />
            SmartBand Simulation Status
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            {band.demoMode ? 'Active — streaming simulated readings across Dashboard, SmartBand, Performance Lab & RiseCoach.' : 'Stopped — no simulated sensor readings running.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => (band.demoMode ? stopDemo() : startDemo())} className={band.demoMode ? 'btn-secondary !text-xs text-rose-300' : 'btn-primary !text-xs'}>
            {band.demoMode ? 'Stop Demo Mode' : 'Start Demo Mode'}
          </button>
          <button onClick={resetLocalData} className="btn-secondary !text-xs">
            <RotateCcw className="w-4 h-4" /> Reset Local Demo Data
          </button>
        </div>
      </section>
    </div>
  );
};
