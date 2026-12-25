import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Bell,
  CheckCheck,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useAppUI } from '../../context/AppUIContext';
import { useEcosystem } from '../../context/EcosystemContext';
import {
  COACH_MENTOR_DIRECTORY,
  DEMO_FACILITIES,
  ECOSYSTEM_SPONSORS,
  FUNDING_OPPORTUNITIES,
  GUARANTOR_ORGS,
  NETWORK_ATHLETES,
} from '../../data/ecosystemData';

const QUICK_ROUTES = [
  { label: 'Sponsors Marketplace', path: '/sponsors', category: 'Module' },
  { label: 'Guarantor & Support Network', path: '/guarantors', category: 'Module' },
  { label: 'Coaches & Mentors', path: '/mentors', category: 'Module' },
  { label: 'Nearby Sports Facilities', path: '/facilities', category: 'Module' },
  { label: 'Competitions & Calendar', path: '/competitions', category: 'Module' },
  { label: 'Scholarships & Funding', path: '/opportunities', category: 'Module' },
  { label: 'Performance Lab', path: '/performance-lab', category: 'Module' },
  { label: 'AI Sports Assistant', path: '/ai-coach', category: 'Module' },
  { label: 'SmartBand Demo', path: '/smartband', category: 'Module' },
  { label: 'Athlete Network', path: '/network', category: 'Module' },
];

export const NotificationPanel: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { notifications, unreadCount, markAllRead, clearNotification } = useAppUI();
  return (
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 6, scale: 0.98 }}
      transition={{ duration: 0.18 }}
      className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl border border-[#E8E6E0] shadow-lift overflow-hidden z-50"
    >
      <div className="px-4 py-3 border-b border-[#E8E6E0] flex items-center justify-between bg-[#FBF9F4]">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#17283D]">
          Alerts ({unreadCount} unread)
        </span>
        <button onClick={markAllRead} className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#3977B8] hover:underline">
          <CheckCheck className="w-3.5 h-3.5" /> Mark read
        </button>
      </div>
      <div className="max-h-72 overflow-y-auto divide-y divide-[#E8E6E0]">
        {notifications.length === 0 ? (
          <p className="p-6 text-center text-xs text-[#7C8999]">All caught up.</p>
        ) : (
          notifications.slice(0, 6).map((n) => (
            <div key={n.id} className={`p-3.5 flex items-start justify-between gap-2 text-xs ${n.read ? 'opacity-70' : 'bg-[#F7F3EA]/60'}`}>
              <div>
                <p className="font-semibold text-[#17283D]">{n.title}</p>
                <p className="text-[#526277] mt-0.5 leading-relaxed">{n.message}</p>
              </div>
              <button onClick={() => clearNotification(n.id)} className="p-1 text-[#7C8999] hover:text-[#E47D69]" aria-label="Dismiss notification">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))
        )}
      </div>
      <Link to="/notifications" onClick={onClose} className="block py-2.5 text-center text-xs font-semibold text-[#3977B8] border-t border-[#E8E6E0] hover:bg-[#F7F3EA]">
        Open Notifications & Messages →
      </Link>
    </motion.div>
  );
};

export const SearchPanel: React.FC = () => {
  const { searchOpen, setSearchOpen } = useEcosystem();
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const pool = [
      ...QUICK_ROUTES,
      ...ECOSYSTEM_SPONSORS.map((s) => ({ label: s.title, path: '/sponsors', category: `Sponsor · ${s.name}` })),
      ...GUARANTOR_ORGS.map((g) => ({ label: g.name, path: '/guarantors', category: g.type })),
      ...COACH_MENTOR_DIRECTORY.map((c) => ({ label: `${c.name} (${c.sports.join(', ')})`, path: '/mentors', category: c.role })),
      ...NETWORK_ATHLETES.map((a) => ({ label: `${a.name} — ${a.sport}`, path: '/network', category: 'Athlete' })),
      ...FUNDING_OPPORTUNITIES.map((o) => ({ label: o.title, path: '/opportunities', category: o.category })),
      ...DEMO_FACILITIES.map((f) => ({ label: f.name, path: '/facilities', category: `Facility · ${f.district}` })),
    ];
    if (!q) return pool.slice(0, 8);
    return pool.filter((item) => item.label.toLowerCase().includes(q) || item.category.toLowerCase().includes(q)).slice(0, 10);
  }, [query]);

  return (
    <AnimatePresence>
      {searchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4" role="dialog" aria-modal="true" aria-label="Global Search">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSearchOpen(false)}
            className="absolute inset-0 bg-[#17283D]/35 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="relative w-full max-w-xl bg-white rounded-2xl border border-[#E8E6E0] shadow-lift overflow-hidden z-10"
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#E8E6E0]">
              <Search className="w-4 h-4 text-[#7C8999]" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search sponsors, guarantors, coaches, athletes, facilities..."
                className="flex-1 bg-transparent text-sm text-[#17283D] placeholder-[#8C98A6] focus:outline-none"
              />
              <button onClick={() => setSearchOpen(false)} className="p-1 rounded-lg hover:bg-[#F7F3EA] text-[#526277]" aria-label="Close search">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="max-h-80 overflow-y-auto divide-y divide-[#E8E6E0]">
              {results.length === 0 ? (
                <p className="p-8 text-center text-sm text-[#7C8999]">No matches for “{query}”.</p>
              ) : (
                results.map((r, i) => (
                  <button
                    key={`${r.path}-${i}`}
                    onClick={() => {
                      setSearchOpen(false);
                      setQuery('');
                      navigate(r.path);
                    }}
                    className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-[#F7F3EA] transition"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#17283D] truncate">{r.label}</p>
                      <p className="text-[11px] text-[#7C8999]">{r.category}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#7C8999] shrink-0" />
                  </button>
                ))
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export const TopBar: React.FC = () => {
  const { unreadCount } = useAppUI();
  const { setSearchOpen, athleteProfile } = useEcosystem();
  const [notifOpen, setNotifOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 h-16 topbar-glass px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
      {/* Mobile brand */}
      <Link to="/" className="lg:hidden flex items-center gap-2 shrink-0">
        <span className="w-8 h-8 rounded-xl bg-[#17283D] text-[#F7F3EA] font-serif text-lg flex items-center justify-center">
          A
        </span>
        <span className="font-serif text-2xl text-[#17283D] tracking-tight">ATHLETIX</span>
      </Link>

      {/* Search trigger */}
      <button
        onClick={() => setSearchOpen(true)}
        className="flex-1 max-w-md flex items-center gap-2.5 rounded-full bg-white border border-[#E8E6E0] hover:border-[#D8D4CA] px-4 py-2 text-xs sm:text-sm text-[#7C8999] transition shadow-sm"
      >
        <Search className="w-4 h-4 shrink-0" />
        <span className="truncate hidden sm:inline">Search sponsors, coaches, grounds, athletes...</span>
        <span className="truncate sm:hidden">Search...</span>
        <kbd className="ml-auto hidden md:inline-block rounded-md border border-[#E8E6E0] bg-[#F7F3EA] px-1.5 py-0.5 text-[10px] font-mono text-[#526277]">
          ⌘K
        </kbd>
      </button>

      {/* Right actions */}
      <div className="flex items-center gap-2 shrink-0">
        <span className="hidden xl:inline-flex items-center gap-1.5 rounded-full bg-[#FDF2E6] border border-[#E7C29D] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#96521B]">
          Frontend Demo Mode
        </span>

        <div className="relative">
          <button
            onClick={() => setNotifOpen((p) => !p)}
            aria-label="Notifications"
            className="relative p-2.5 rounded-full bg-white border border-[#E8E6E0] hover:bg-[#F5F1E8] text-[#17283D] transition"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#E47D69] text-white text-[10px] font-bold flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>
          <AnimatePresence>{notifOpen && <NotificationPanel onClose={() => setNotifOpen(false)} />}</AnimatePresence>
        </div>

        <Link
          to="/profile"
          className="flex items-center gap-2 rounded-full bg-white border border-[#E8E6E0] hover:border-[#17283D] p-1 pr-3 transition"
        >
          <span className="w-7 h-7 rounded-full bg-[#17283D] text-[#F7F3EA] font-serif text-sm flex items-center justify-center">
            {athleteProfile.name.slice(0, 1)}
          </span>
          <span className="hidden sm:inline text-xs font-medium text-[#17283D] max-w-[110px] truncate">
            {athleteProfile.name.replace(' [DEMO]', '')}
          </span>
        </Link>
      </div>
    </header>
  );
};
