import React, { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  Award,
  Bell,
  Bot,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  Compass,
  Dumbbell,
  Globe2,
  GraduationCap,
  Handshake,
  LayoutDashboard,
  LineChart,
  LogOut,
  MapPin,
  Menu,
  Palette,
  Settings,
  ShoppingBag,
  Trash2,
  Trophy,
  UserCheck,
  UserCircle,
  Watch,
  X,
  Zap,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useAppUI, type AppTheme } from '../context/AppUIContext';
import { ROLE_LABELS, mediaUrl } from '../lib/api';

const NAV_SECTIONS = [
  {
    title: 'Core Hub',
    items: [
      { to: '/dashboard', label: 'Overview Dashboard', icon: LayoutDashboard },
      { to: '/profile', label: 'Athlete Profile', icon: UserCircle },
      { to: '/performance-lab', label: 'Performance Analytics', icon: LineChart },
      { to: '/smartband', label: 'SmartBand Connect', icon: Watch },
      { to: '/ai-coach', label: 'RiseCoach AI', icon: Bot },
      { to: '/training-programs', label: 'Training Programs', icon: Dumbbell },
    ],
  },
  {
    title: 'Compete & Explore',
    items: [
      { to: '/leaderboard', label: 'Leaderboards', icon: Trophy },
      { to: '/competitions', label: 'Competitions', icon: Award },
      { to: '/sports', label: 'Sports Catalog', icon: Compass },
      { to: '/facilities', label: 'Sports Facilities', icon: MapPin },
    ],
  },
  {
    title: 'Ecosystem & App',
    items: [
      { to: '/sponsors', label: 'Sponsors', icon: Handshake },
      { to: '/mentors', label: 'Mentors', icon: UserCheck },
      { to: '/marketplace', label: 'Gear Marketplace', icon: ShoppingBag },
      { to: '/scholarships', label: 'Scholarships', icon: GraduationCap },
      { to: '/sdg10-impact', label: 'SDG 10 Impact', icon: Globe2 },
      { to: '/notifications', label: 'Notifications', icon: Bell },
      { to: '/settings', label: 'Settings & Privacy', icon: Settings },
    ],
  },
];

const THEME_META: Record<AppTheme, { label: string; dot: string }> = {
  lime: { label: 'Electric Lime', dot: 'bg-lime-400' },
  athletix: { label: 'Navy Blue', dot: 'bg-sky-400' },
  carbon: { label: 'Carbon Gold', dot: 'bg-amber-400' },
};

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const {
    theme,
    cycleTheme,
    sidebarCollapsed,
    setSidebarCollapsed,
    notifications,
    unreadCount,
    markAllRead,
    clearNotification,
  } = useAppUI();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const isLanding = location.pathname === '/';

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const renderSidebarLinks = (collapsed: boolean, onClick?: () => void) => (
    <div className="space-y-5">
      {NAV_SECTIONS.map((sec) => {
        const visibleItems = sec.items;
        if (visibleItems.length === 0) return null;
        return (
          <div key={sec.title}>
            {!collapsed && (
              <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
                {sec.title}
              </p>
            )}
            <div className="space-y-1">
              {visibleItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={onClick}
                    title={collapsed ? item.label : undefined}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold transition-all ${
                        collapsed ? 'justify-center px-2' : ''
                      } ${
                        isActive
                          ? 'accent-bg-soft border shadow-sm'
                          : 'text-slate-400 hover:text-white hover:bg-slate-800/70 border border-transparent'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </NavLink>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );

  // Top Header shared cleanly across Landing and App shell
  const topBar = (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 topbar-glass">
      <div className="px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 rounded-xl text-slate-300 hover:bg-slate-800 transition"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          {(isLanding || sidebarCollapsed) && (
            <Link to="/" className="flex items-center gap-2.5 shrink-0">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-lime-400 via-emerald-400 to-sky-500 flex items-center justify-center shadow-lg">
                <Zap className="w-5 h-5 text-slate-950" />
              </div>
              <div className="leading-none">
                <span className="font-display font-bold text-lg tracking-wider text-white">
                  ATHLET<span className="accent-text">IX</span>
                </span>
                <span className="block text-[9px] font-semibold uppercase tracking-[0.2em] text-emerald-400">
                  SportsTech · SDG 10
                </span>
              </div>
            </Link>
          )}

          {isLanding && (
            <nav className="hidden xl:flex items-center gap-1 ml-4" aria-label="Main navigation">
              {[
                { to: '/dashboard', label: 'Dashboard' },
                { to: '/smartband', label: 'SmartBand' },
                { to: '/performance-lab', label: 'Analytics' },
                { to: '/leaderboard', label: 'Leaderboard' },
                { to: '/competitions', label: 'Competitions' },
                { to: '/sponsors', label: 'Sponsors' },
                { to: '/ai-coach', label: 'RiseCoach' },
              ].map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800/70 transition"
                >
                  {l.label}
                </NavLink>
              ))}
            </nav>
          )}
        </div>

        {/* Right controls: Theme switcher, Notifications, Auth */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={cycleTheme}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-800/70 border border-slate-700/80 hover:border-slate-500 text-xs font-semibold text-slate-200 transition"
            title="Switch visual theme"
          >
            <span className={`w-2.5 h-2.5 rounded-full ${THEME_META[theme].dot}`} />
            <Palette className="w-3.5 h-3.5 hidden sm:inline" />
            <span className="hidden md:inline">{THEME_META[theme].label}</span>
          </button>

          {/* Notification Center */}
          <div className="relative">
            <button
              onClick={() => setNotifOpen(!notifOpen)}
              className="relative p-2 rounded-xl bg-slate-800/70 border border-slate-700/80 hover:border-slate-500 text-slate-200 transition"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-lime-400 text-slate-950 text-[10px] font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 glass-panel rounded-2xl border border-slate-700 shadow-2xl overflow-hidden z-50">
                <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-white">
                    Alerts & Deadlines ({unreadCount} unread)
                  </span>
                  <button
                    onClick={markAllRead}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold accent-text hover:underline"
                  >
                    <CheckCheck className="w-3.5 h-3.5" /> Mark read
                  </button>
                </div>
                <div className="max-h-80 overflow-y-auto divide-y divide-slate-800/70">
                  {notifications.length === 0 ? (
                    <p className="p-6 text-center text-xs text-slate-400">All caught up!</p>
                  ) : (
                    notifications.slice(0, 6).map((n) => (
                      <div
                        key={n.id}
                        className={`p-3.5 flex items-start justify-between gap-2 text-xs ${
                          n.read ? 'opacity-70' : 'bg-slate-800/30'
                        }`}
                      >
                        <div>
                          <p className="font-semibold text-white">{n.title}</p>
                          <p className="text-slate-400 mt-0.5 leading-relaxed">{n.message}</p>
                          <p className="text-[10px] text-slate-500 mt-1">{n.time}</p>
                        </div>
                        <button
                          onClick={() => clearNotification(n.id)}
                          className="p-1 text-slate-500 hover:text-rose-400 shrink-0"
                          aria-label="Dismiss notification"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
                <Link
                  to="/notifications"
                  onClick={() => setNotifOpen(false)}
                  className="block text-center py-2.5 text-xs font-semibold accent-text border-t border-slate-800 hover:bg-slate-800/50 transition"
                >
                  Open Full Notifications Centre →
                </Link>
              </div>
            )}
          </div>

          {user ? (
            <>
              <Link
                to="/profile"
                className="hidden sm:flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-slate-800/70 border border-slate-700/70 hover:border-slate-500 transition"
              >
                {user.avatar_url ? (
                  <img
                    src={mediaUrl(user.avatar_url)}
                    alt={user.full_name}
                    className="w-6 h-6 rounded-full object-cover"
                  />
                ) : (
                  <UserCircle className="w-6 h-6 accent-text" />
                )}
                <div className="leading-tight text-left hidden md:block">
                  <p className="text-xs font-semibold text-white max-w-[110px] truncate">
                    {user.full_name.replace(' [DEMO]', '')}
                  </p>
                  <p className="text-[10px] text-emerald-400 font-medium">
                    {ROLE_LABELS[user.role] || user.role}
                  </p>
                </div>
              </Link>
              <button
                onClick={handleLogout}
                className="hidden sm:inline-flex p-2 rounded-xl text-slate-300 hover:text-rose-300 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 transition"
                title="Sign out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Link to="/auth" className="btn-secondary !py-1.5 !px-3.5 !text-xs">
                Sign In
              </Link>
              <Link to="/auth?mode=register" className="btn-primary !py-1.5 !px-4 !text-xs">
                Start Journey
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );

  const mobileDrawer = mobileOpen && (
    <div className="fixed inset-0 z-50 lg:hidden flex">
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
      <aside className="relative w-72 max-w-[85vw] h-full bg-[var(--bg-elevated)] border-r border-slate-800 p-4 overflow-y-auto flex flex-col justify-between z-10">
        <div>
          <div className="flex items-center justify-between mb-6 px-1">
            <Link to="/" onClick={() => setMobileOpen(false)} className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-lime-400 to-sky-500 flex items-center justify-center">
                <Zap className="w-4 h-4 text-slate-950" />
              </div>
              <span className="font-display font-bold text-lg text-white">
                ATHLET<span className="accent-text">IX</span>
              </span>
            </Link>
            <button onClick={() => setMobileOpen(false)} className="p-1.5 rounded-lg text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>
          {renderSidebarLinks(false, () => setMobileOpen(false))}
        </div>
        <div className="pt-4 mt-6 border-t border-slate-800 space-y-2">
          {user ? (
            <>
              <Link to="/profile" onClick={() => setMobileOpen(false)} className="btn-secondary w-full !text-xs">
                <UserCircle className="w-4 h-4" /> My Profile
              </Link>
              <button
                onClick={() => {
                  setMobileOpen(false);
                  handleLogout();
                }}
                className="btn-secondary w-full !text-xs text-rose-300"
              >
                <LogOut className="w-4 h-4" /> Sign Out
              </button>
            </>
          ) : (
            <>
              <Link to="/auth" onClick={() => setMobileOpen(false)} className="btn-secondary w-full !text-xs">
                Sign In
              </Link>
              <Link to="/auth?mode=register" onClick={() => setMobileOpen(false)} className="btn-primary w-full !text-xs">
                Start Journey
              </Link>
            </>
          )}
        </div>
      </aside>
    </div>
  );

  // Landing keeps full-bleed cinematic layout
  if (isLanding) {
    return (
      <div className="min-h-screen flex flex-col">
        {topBar}
        {mobileDrawer}
        <main className="flex-1 page-enter">{children}</main>
        <footer className="border-t border-slate-800/80 bg-black/40 mt-12">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 accent-text" />
              <span>
                <strong className="text-slate-200">ATHLETIX</strong> — Aligned with UN SDG 10: Reduced Inequalities
              </span>
            </div>
            <p className="text-center sm:text-right text-slate-500 max-w-2xl">
              An athlete's financial background should never determine how far their talent can go. Demo data & simulated readings are illustrative only — not officially affiliated with the Olympic Committee or any government sports organization.
            </p>
          </div>
        </footer>
      </div>
    );
  }

  // App workspace uses collapsible left SportsTech sidebar + navbar
  return (
    <div className="min-h-screen flex">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 sticky top-0 h-screen border-r border-slate-800/80 sidebar-glass transition-all duration-200 z-30 ${
          sidebarCollapsed ? 'w-[76px]' : 'w-[248px]'
        }`}
      >
        <div className="h-16 px-4 border-b border-slate-800/80 flex items-center justify-between">
          {!sidebarCollapsed ? (
            <Link to="/" className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-lime-400 via-emerald-400 to-sky-500 flex items-center justify-center shrink-0">
                <Zap className="w-4 h-4 text-slate-950" />
              </div>
              <div className="leading-none truncate">
                <span className="font-display font-bold text-base tracking-wider text-white">
                  ATHLET<span className="accent-text">IX</span>
                </span>
                <span className="block text-[9px] font-semibold uppercase tracking-[0.18em] text-emerald-400">
                  SportsTech Lab
                </span>
              </div>
            </Link>
          ) : (
            <Link to="/" className="mx-auto">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-lime-400 to-sky-500 flex items-center justify-center">
                <Zap className="w-4 h-4 text-slate-950" />
              </div>
            </Link>
          )}
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-5">
          {renderSidebarLinks(sidebarCollapsed)}
        </nav>

        <div className="p-3 border-t border-slate-800/80">
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="w-full flex items-center justify-center gap-2 rounded-xl py-2 px-3 bg-slate-800/60 hover:bg-slate-800 text-xs font-semibold text-slate-300 transition"
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <><ChevronLeft className="w-4 h-4" /> Collapse</>}
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {topBar}
        {mobileDrawer}
        <main key={location.pathname} className="flex-1 w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-7 page-enter">
          {children}
        </main>
        <footer className="border-t border-slate-800/70 px-4 sm:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-500">
          <span>ATHLETIX · UN SDG 10 – Reduced Inequalities Innovation Prototype</span>
          <span>Fictional/demo data & simulated telemetry only · Not affiliated with the Olympic Committee or any government sports body.</span>
        </footer>
      </div>
    </div>
  );
};
