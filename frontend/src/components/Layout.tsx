import React, { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  Award,
  Bell,
  Bot,
  ChevronLeft,
  ChevronRight,
  Compass,
  Dumbbell,
  Flame,
  Globe2,
  GraduationCap,
  Handshake,
  Home,
  LineChart,
  MapPin,
  Plus,
  Search,
  Settings,
  Shield,
  ShoppingBag,
  Sparkles,
  Trophy,
  UserCheck,
  UserCircle,
  Users,
  Watch,
  X,
} from 'lucide-react';
import { useAppUI } from '../context/AppUIContext';
import { useEcosystem } from '../context/EcosystemContext';
import { SearchPanel, NotificationPanel } from './shell/TopBar';

const DESKTOP_MAIN = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/explore', label: 'Explore Athletes', icon: Compass },
  { to: '/leaderboard', label: 'Leaderboard', icon: Trophy },
  { to: '/sponsors', label: 'Sponsors & Support', icon: Handshake },
  { to: '/training', label: 'Training', icon: Dumbbell },
  { to: '/opportunities', label: 'Opportunities', icon: Award },
  { to: '/facilities', label: 'Nearby Facilities', icon: MapPin },
  { to: '/network', label: 'Athlete Network', icon: Users },
  { to: '/profile', label: 'Profile', icon: UserCircle },
];

const DESKTOP_SERVICES = [
  { to: '/guarantors', label: 'Guarantor Network', icon: Shield },
  { to: '/mentors', label: 'Coaches & Mentors', icon: UserCheck },
  { to: '/scholarships', label: 'Scholarships & Aid', icon: GraduationCap },
  { to: '/competitions', label: 'Competitions', icon: Flame },
  { to: '/performance-lab', label: 'Performance Lab', icon: LineChart },
  { to: '/ai-coach', label: 'AI Sports Coach', icon: Bot },
  { to: '/smartband', label: 'SmartBand Demo', icon: Watch },
  { to: '/marketplace', label: 'Equipment Gear', icon: ShoppingBag },
  { to: '/sdg10-impact', label: 'SDG 10 Impact', icon: Globe2 },
  { to: '/notifications', label: 'Notifications', icon: Bell },
  { to: '/settings', label: 'Settings', icon: Settings },
];

const QUICK_ACTIONS = [
  { label: 'Add Achievement', sub: 'Log a medal or milestone', to: '/profile', icon: Award, color: '#D9A62E' },
  { label: 'Update Performance', sub: 'Record practice or PB mark', to: '/performance-lab', icon: LineChart, color: '#8F1018' },
  { label: 'Discover Opportunities', sub: 'Meets, grants & scholarships', to: '/opportunities', icon: Sparkles, color: '#C8202B' },
  { label: 'Request Support', sub: 'Sponsors, guarantors & mentors', to: '/sponsors', icon: Handshake, color: '#680D17' },
  { label: 'Start Training', sub: 'Open today’s workout plan', to: '/training', icon: Dumbbell, color: '#166534' },
  { label: 'Ask AI Coach', sub: 'Educational demo guidance', to: '/ai-coach', icon: Bot, color: '#8F1018' },
];

const TigerMascotIcon: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
    {/* Ears */}
    <circle cx="12" cy="14" r="6" fill="#F5C451" stroke="#680D17" strokeWidth="2.2" />
    <circle cx="36" cy="14" r="6" fill="#F5C451" stroke="#680D17" strokeWidth="2.2" />
    <circle cx="12" cy="14" r="2.8" fill="#680D17" />
    <circle cx="36" cy="14" r="2.8" fill="#680D17" />
    {/* Face */}
    <ellipse cx="24" cy="26" rx="15" ry="13.5" fill="#F5C451" stroke="#680D17" strokeWidth="2.2" />
    {/* Crimson Forehead Stripes */}
    <path d="M24 13 L21.5 19 L26.5 19 Z" fill="#8F1018" />
    <path d="M18.5 15 L17 19.5 L20 19 Z" fill="#8F1018" />
    <path d="M29.5 15 L28 19 L31 19.5 Z" fill="#8F1018" />
    {/* Cheek Stripes */}
    <path d="M9.5 25 L14.5 26 M10.5 29 L15 29" stroke="#8F1018" strokeWidth="2" strokeLinecap="round" />
    <path d="M38.5 25 L33.5 26 M37.5 29 L33 29" stroke="#8F1018" strokeWidth="2" strokeLinecap="round" />
    {/* Muzzle */}
    <ellipse cx="24" cy="31" rx="6.5" ry="4.5" fill="#FFF5E8" />
    {/* Eyes */}
    <circle cx="18.5" cy="24.5" r="2.3" fill="#25201D" />
    <circle cx="29.5" cy="24.5" r="2.3" fill="#25201D" />
    <circle cx="19.3" cy="23.8" r="0.8" fill="#FFFFFF" />
    <circle cx="30.3" cy="23.8" r="0.8" fill="#FFFFFF" />
    {/* Nose & Smile */}
    <path d="M21.5 29.2 L26.5 29.2 L24 31.8 Z" fill="#8F1018" />
    <path d="M20.5 33 Q24 35.5 27.5 33" stroke="#680D17" strokeWidth="1.6" strokeLinecap="round" fill="none" />
  </svg>
);

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { unreadCount, sidebarCollapsed, setSidebarCollapsed } = useAppUI();
  const { setSearchOpen, toast, athleteProfile } = useEcosystem();
  const [notifOpen, setNotifOpen] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Check if route is one of the newly crafted native burgundy-ivory screens
  const nativePaths = new Set(['/', '/dashboard', '/explore', '/discover', '/leaderboard', '/sponsors', '/guarantors', '/training', '/training-programs', '/opportunities', '/facilities', '/profile', '/network', '/mentors']);
  const isNative = nativePaths.has(location.pathname);

  return (
    <div className="min-h-screen flex bg-[#FFF5E8] text-[#25201D]">
      {/* Desktop Deep Crimson Collapsible Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 sticky top-0 h-screen text-white transition-[width] duration-200 z-30 shadow-burgundy ${
          sidebarCollapsed ? 'w-[76px]' : 'w-[258px]'
        }`}
        style={{ background: 'linear-gradient(180deg, #680D17 0%, #8F1018 55%, #5A0A12 100%)' }}
      >
        {/* Brand */}
        <div className="h-16 px-4 border-b border-white/10 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#F5C451] to-[#D9A62E] text-[#680D17] font-display font-extrabold text-xl flex items-center justify-center shadow-gold shrink-0">
              A
            </div>
            {!sidebarCollapsed && (
              <div className="leading-none min-w-0">
                <span className="font-display font-extrabold text-lg tracking-wider text-white">ATHLETIX</span>
                <span className="block text-[8px] font-semibold uppercase tracking-[0.09em] text-[#F5C451] mt-0.5 whitespace-nowrap">
                  Talent · Opportunity · Growth
                </span>
              </div>
            )}
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5" aria-label="Main Sidebar">
          <div className="space-y-1">
            {!sidebarCollapsed && (
              <p className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#F5C451]/75">
                App Menu
              </p>
            )}
            {DESKTOP_MAIN.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  title={sidebarCollapsed ? item.label : undefined}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold transition ${
                      sidebarCollapsed ? 'justify-center px-2' : ''
                    } ${
                      isActive
                        ? 'bg-gradient-to-r from-[#F5C451] to-[#D9A62E] text-[#25201D] shadow-gold'
                        : 'text-white/85 hover:bg-white/10 hover:text-white'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                </NavLink>
              );
            })}
          </div>

          <div className="space-y-0.5 pt-2 border-t border-white/10">
            {!sidebarCollapsed && (
              <p className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#F5C451]/75">
                Services
              </p>
            )}
            {DESKTOP_SERVICES.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  title={sidebarCollapsed ? item.label : undefined}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium transition ${
                      sidebarCollapsed ? 'justify-center px-2' : ''
                    } ${
                      isActive
                        ? 'bg-white/20 text-[#F5C451] font-semibold'
                        : 'text-white/75 hover:bg-white/10 hover:text-white'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                </NavLink>
              );
            })}
          </div>
        </nav>

        {/* Bottom Tiger AI Coach button & collapse */}
        <div className="p-3 border-t border-white/10 space-y-2">
          {!sidebarCollapsed && (
            <button onClick={() => navigate('/ai-coach')} className="btn-gold w-full !py-2 !text-xs">
              <TigerMascotIcon className="w-6 h-6" /> Tiger AI Coach
            </button>
          )}
          {sidebarCollapsed && (
            <button
              onClick={() => navigate('/ai-coach')}
              aria-label="Tiger AI Coach"
              title="Tiger AI Coach"
              className="mx-auto w-11 h-11 rounded-full bg-gradient-to-br from-[#F5C451] to-[#D9A62E] flex items-center justify-center shadow-gold"
            >
              <TigerMascotIcon className="w-8 h-8" />
            </button>
          )}
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="w-full flex items-center justify-center gap-2 rounded-xl py-1.5 bg-white/10 hover:bg-white/20 text-xs font-semibold text-white/90 transition"
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <><ChevronLeft className="w-4 h-4" /> Collapse</>}
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 lg:pb-0">
        {/* Clean Top Header Bar */}
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3 bg-[#FFF5E8]/92 backdrop-blur-md border-b border-[#EAD8C1]">
          <Link to="/" className="lg:hidden flex items-center gap-2 shrink-0">
            <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#8F1018] to-[#680D17] text-[#F5C451] font-display font-extrabold text-lg flex items-center justify-center shadow-sm">
              A
            </span>
            <div className="leading-none">
              <span className="font-display font-extrabold text-lg tracking-wide text-[#680D17]">ATHLETIX</span>
              <span className="block text-[8px] uppercase tracking-[0.14em] text-[#8F1018] font-semibold">
                Talent · Growth
              </span>
            </div>
          </Link>

          <button
            onClick={() => setSearchOpen(true)}
            className="flex-1 max-w-md flex items-center gap-2.5 rounded-full bg-white border border-[#E4CFB6] hover:border-[#D9A62E] px-4 py-2 text-xs sm:text-sm text-[#6E5B50] transition shadow-sm"
          >
            <Search className="w-4 h-4 text-[#8F1018] shrink-0" />
            <span className="truncate hidden sm:inline">Search athletes, sponsors, grounds, meets...</span>
            <span className="truncate sm:hidden">Search...</span>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <div className="relative">
              <button
                onClick={() => setNotifOpen((p) => !p)}
                aria-label="Notifications"
                className="relative p-2.5 rounded-full bg-white border border-[#E4CFB6] hover:border-[#D9A62E] text-[#680D17] transition"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#C8202B] text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>
              <AnimatePresence>{notifOpen && <NotificationPanel onClose={() => setNotifOpen(false)} />}</AnimatePresence>
            </div>

            <Link
              to="/profile"
              className="flex items-center gap-2 rounded-full bg-white border border-[#E4CFB6] hover:border-[#8F1018] p-1 pr-3 transition"
            >
              <span className="w-7 h-7 rounded-full bg-gradient-to-br from-[#8F1018] to-[#680D17] text-[#F5C451] font-bold text-xs flex items-center justify-center">
                {athleteProfile.name.slice(0, 1)}
              </span>
              <span className="hidden sm:inline text-xs font-bold text-[#25201D] max-w-[110px] truncate">
                {athleteProfile.name.replace(' [DEMO]', '')}
              </span>
            </Link>
          </div>
        </header>

        {/* Page Container */}
        <main
          key={location.pathname}
          className={`flex-1 w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-6 page-enter ${
            isNative ? '' : 'warm-remap'
          }`}
        >
          {children}
        </main>

        {/* Compact honest footer */}
        <footer className="border-t border-[#EAD8C1] bg-[#F1E5D5]/55 px-4 sm:px-8 py-4 text-[11px] text-[#6E5B50] flex flex-col sm:flex-row items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#680D17]">
            <Activity className="w-3.5 h-3.5 text-[#C8202B]" />
            ATHLETIX · Together for a stronger sporting India (SDG 10)
          </span>
          <span className="text-center sm:text-right">
            Demo profiles, sample sponsors & simulated readings are illustrative only — not official endorsements or verified records.
          </span>
        </footer>
      </div>

      {/* Mobile Fixed Bottom Navigation with Tiger AI Coach Mascot + Leaderboard */}
      <nav
        aria-label="Mobile Bottom Navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#FFFDF8]/97 backdrop-blur-md border-t border-[#EAD8C1] px-1 pb-[env(safe-area-inset-bottom)] shadow-[0_-6px_22px_-12px_rgba(104,13,23,0.18)]"
      >
        <div className="grid grid-cols-6 items-center h-16">
          {[
            { to: '/', label: 'Home', icon: Home, end: true },
            { to: '/explore', label: 'Explore', icon: Compass },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center gap-0.5 text-[9.5px] font-bold transition ${
                    isActive ? 'text-[#8F1018]' : 'text-[#8F7A6C]'
                  }`
                }
              >
                <Icon className="w-[18px] h-[18px]" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}

          <div className="flex flex-col items-center justify-center">
            <button
              onClick={() => navigate('/ai-coach')}
              aria-label="Open Tiger AI Coach Assistant"
              title="Tiger AI Coach"
              className="-mt-6 w-[54px] h-[54px] rounded-full bg-gradient-to-br from-[#F5C451] to-[#D9A62E] flex items-center justify-center shadow-gold border-4 border-[#FFF5E8] active:scale-95 transition relative"
            >
              <TigerMascotIcon className="w-10 h-10" />
              <span className="absolute -bottom-0.5 -right-0.5 px-1 py-px rounded-full bg-[#8F1018] text-[7px] font-extrabold text-[#F5C451] border border-white">
                AI
              </span>
            </button>
          </div>

          {[
            { to: '/leaderboard', label: 'Ranks', icon: Trophy },
            { to: '/network', label: 'Network', icon: Users },
            { to: '/profile', label: 'Profile', icon: UserCircle },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center gap-0.5 text-[9.5px] font-bold transition ${
                    isActive ? 'text-[#8F1018]' : 'text-[#8F7A6C]'
                  }`
                }
              >
                <Icon className="w-[18px] h-[18px]" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>

      {/* Center + Quick Action Menu Modal */}
      <AnimatePresence>
        {quickOpen && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Quick Actions">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setQuickOpen(false)}
              className="absolute inset-0 bg-[#25201D]/50 backdrop-blur-[2px]"
            />
            <motion.div
              initial={{ opacity: 0, y: 28, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.96 }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              className="relative w-full max-w-md bg-[#FFFDF8] rounded-3xl border border-[#EAD8C1] shadow-2xl p-6 z-10"
            >
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-display font-bold text-xl text-[#680D17]">Quick Actions</h3>
                  <p className="text-xs text-[#6E5B50]">Jump straight into your next step</p>
                </div>
                <button onClick={() => setQuickOpen(false)} className="p-2 rounded-full bg-[#F1E5D5] text-[#680D17]" aria-label="Close">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {QUICK_ACTIONS.map((qa) => {
                  const Icon = qa.icon;
                  return (
                    <button
                      key={qa.label}
                      onClick={() => {
                        setQuickOpen(false);
                        navigate(qa.to);
                      }}
                      className="text-left flex items-center gap-3 p-3 rounded-2xl bg-white border border-[#EAD8C1] hover:border-[#D9A62E] transition"
                    >
                      <span
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0"
                        style={{ backgroundColor: qa.color }}
                      >
                        <Icon className="w-5 h-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#25201D] truncate">{qa.label}</p>
                        <p className="text-[10px] text-[#6E5B50] truncate">{qa.sub}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Global Search Panel */}
      <SearchPanel />

      {/* Subtle Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 18 }}
            className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 rounded-full bg-[#680D17] text-white border border-[#F5C451]/45 px-5 py-2.5 text-xs font-semibold shadow-2xl max-w-[90vw] text-center"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
