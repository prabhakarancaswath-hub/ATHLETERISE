import React from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  Info,
  Loader2,
  X,
  ShieldCheck,
} from 'lucide-react';

export const DemoBadge: React.FC<{ label?: string }> = ({ label = 'DEMO DATA' }) => (
  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-400/30 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-300">
    <Info className="w-3 h-3" />
    {label}
  </span>
);

export const VerifiedBadge: React.FC<{ status: string }> = ({ status }) => {
  if (status === 'verified') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
        <ShieldCheck className="w-3.5 h-3.5" />
        Verified
      </span>
    );
  }
  if (status === 'official_reference') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/15 border border-sky-400/35 px-2.5 py-0.5 text-xs font-semibold text-sky-300">
        <CheckCircle2 className="w-3.5 h-3.5" />
        Official Portal
      </span>
    );
  }
  if (status === 'pending') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-400/30 px-2.5 py-0.5 text-xs font-semibold text-amber-300">
        Pending Verification
      </span>
    );
  }
  if (status === 'unverified') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-slate-700/70 border border-slate-500/40 px-2.5 py-0.5 text-xs font-semibold text-slate-300">
        <AlertTriangle className="w-3 h-3" />
        Self-Submitted
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 border border-rose-400/30 px-2.5 py-0.5 text-xs font-semibold text-rose-300">
      {status}
    </span>
  );
};

export const LoadingState: React.FC<{ label?: string }> = ({ label = 'Loading data...' }) => (
  <div className="flex flex-col items-center justify-center py-16 text-slate-400 gap-3">
    <Loader2 className="w-7 h-7 animate-spin text-sky-400" />
    <p className="text-sm font-medium">{label}</p>
  </div>
);

export const EmptyState: React.FC<{
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ icon, title, description, action }) => (
  <div className="glass-panel rounded-2xl p-10 text-center flex flex-col items-center gap-3">
    {icon && (
      <div className="w-12 h-12 rounded-2xl bg-slate-800/90 border border-slate-700 flex items-center justify-center text-sky-400">
        {icon}
      </div>
    )}
    <h3 className="text-lg font-semibold text-white">{title}</h3>
    <p className="text-sm text-slate-400 max-w-md">{description}</p>
    {action && <div className="mt-2">{action}</div>}
  </div>
);

export const StatCard: React.FC<{
  label: string;
  value: string | number;
  sublabel?: string;
  icon: React.ReactNode;
  accent?: 'blue' | 'green' | 'amber' | 'violet';
}> = ({ label, value, sublabel, icon, accent = 'blue' }) => {
  const accentMap = {
    blue: 'from-blue-500/20 to-sky-500/5 border-sky-400/25 text-sky-300',
    green: 'from-emerald-500/20 to-green-500/5 border-emerald-400/25 text-emerald-300',
    amber: 'from-amber-500/20 to-orange-500/5 border-amber-400/25 text-amber-300',
    violet: 'from-indigo-500/20 to-violet-500/5 border-indigo-400/25 text-indigo-300',
  }[accent];

  return (
    <div className="glass-panel rounded-2xl p-5 flex items-start justify-between gap-4">
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-slate-400">{label}</p>
        <p className="mt-2 text-2xl sm:text-3xl font-bold text-white font-mono">{value}</p>
        {sublabel && <p className="mt-1 text-xs text-slate-400">{sublabel}</p>}
      </div>
      <div className={`w-11 h-11 rounded-xl bg-gradient-to-br border flex items-center justify-center shrink-0 ${accentMap}`}>
        {icon}
      </div>
    </div>
  );
};

export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidth?: string;
}> = ({ open, onClose, title, children, maxWidth = 'max-w-xl' }) => {
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={`w-full ${maxWidth} glass-panel rounded-2xl border border-slate-700/80 shadow-2xl max-h-[90vh] flex flex-col`}>
        <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-slate-800 gap-2">
          <h3 className="text-base sm:text-lg font-semibold text-white truncate">{title}</h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition shrink-0"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-4 sm:p-6 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};

export const PageHeader: React.FC<{
  eyebrow?: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ eyebrow, title, description, action }) => (
  <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
    <div>
      {eyebrow && (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-emerald-400 mb-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          {eyebrow}
        </span>
      )}
      <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">{title}</h1>
      <p className="mt-2 text-slate-400 max-w-2xl text-sm sm:text-base">{description}</p>
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </div>
);
