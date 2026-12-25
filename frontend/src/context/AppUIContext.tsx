import React, { createContext, useContext, useEffect, useState } from 'react';

export type AppTheme = 'athletix' | 'lime' | 'carbon';

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  type: 'deadline' | 'bookmark' | 'smartband' | 'info' | 'safeguard';
  read: boolean;
}

export interface PrivacySettings {
  profileVisibility: 'public' | 'private';
  showLocation: boolean;
  guardianAssisted: boolean;
  guardianEmail: string;
}

interface AppUIContextValue {
  theme: AppTheme;
  setTheme: (theme: AppTheme) => void;
  cycleTheme: () => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (v: boolean) => void;
  savedEventIds: string[];
  toggleSavedEvent: (eventId: string, eventTitle?: string, deadline?: string) => void;
  isEventSaved: (eventId: string) => boolean;
  savedSponsorIds: string[];
  toggleSavedSponsor: (sponsorId: string, title?: string) => void;
  notifications: AppNotification[];
  unreadCount: number;
  addNotification: (n: Omit<AppNotification, 'id' | 'time' | 'read'>) => void;
  markAllRead: () => void;
  clearNotification: (id: string) => void;
  privacy: PrivacySettings;
  updatePrivacy: (patch: Partial<PrivacySettings>) => void;
}

const AppUIContext = createContext<AppUIContextValue | null>(null);

const THEME_KEY = 'athletix_ui_theme';
const COLLAPSED_KEY = 'athletix_sidebar_collapsed';
const SAVED_EVENTS_KEY = 'athletix_saved_events';
const SAVED_SPONSORS_KEY = 'athletix_saved_sponsors';
const NOTIFS_KEY = 'athletix_notifications';
const PRIVACY_KEY = 'athletix_privacy_settings';

const DEFAULT_PRIVACY: PrivacySettings = {
  profileVisibility: 'public',
  showLocation: true,
  guardianAssisted: true,
  guardianEmail: '',
};

const DEFAULT_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'welcome-1',
    title: 'Sample Competition Deadline Approaching',
    message: 'Check the Competitions calendar for upcoming demo event deadlines and bookmark events to stay notified.',
    time: 'Just now',
    type: 'deadline',
    read: false,
  },
  {
    id: 'sb-1',
    title: 'SmartBand Demo Mode Ready',
    message: 'Open SmartBand Control Centre to preview clearly labeled simulated heart-rate and movement telemetry.',
    time: 'Today',
    type: 'smartband',
    read: false,
  },
  {
    id: 'sg-1',
    title: 'Youth Privacy Safeguard Active',
    message: 'Mentor & sponsor requests automatically enforce guardian confirmation steps for athletes under 18.',
    time: 'Today',
    type: 'safeguard',
    read: true,
  },
];

function safeReadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const AppUIProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<AppTheme>(() => {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === 'lime' || saved === 'carbon' || saved === 'athletix' ? saved : 'lime';
  });

  const [sidebarCollapsed, setSidebarCollapsedState] = useState<boolean>(() =>
    safeReadJSON<boolean>(COLLAPSED_KEY, false)
  );

  const [savedEventIds, setSavedEventIds] = useState<string[]>(() =>
    safeReadJSON<string[]>(SAVED_EVENTS_KEY, [])
  );

  const [savedSponsorIds, setSavedSponsorIds] = useState<string[]>(() =>
    safeReadJSON<string[]>(SAVED_SPONSORS_KEY, [])
  );

  const [notifications, setNotifications] = useState<AppNotification[]>(() =>
    safeReadJSON<AppNotification[]>(NOTIFS_KEY, DEFAULT_NOTIFICATIONS)
  );

  const [privacy, setPrivacy] = useState<PrivacySettings>(() =>
    safeReadJSON<PrivacySettings>(PRIVACY_KEY, DEFAULT_PRIVACY)
  );

  useEffect(() => {
    localStorage.setItem(PRIVACY_KEY, JSON.stringify(privacy));
  }, [privacy]);

  const updatePrivacy = (patch: Partial<PrivacySettings>) => {
    setPrivacy((prev) => ({ ...prev, ...patch }));
  };

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem(COLLAPSED_KEY, JSON.stringify(sidebarCollapsed));
  }, [sidebarCollapsed]);

  useEffect(() => {
    localStorage.setItem(SAVED_EVENTS_KEY, JSON.stringify(savedEventIds));
  }, [savedEventIds]);

  useEffect(() => {
    localStorage.setItem(SAVED_SPONSORS_KEY, JSON.stringify(savedSponsorIds));
  }, [savedSponsorIds]);

  useEffect(() => {
    localStorage.setItem(NOTIFS_KEY, JSON.stringify(notifications.slice(0, 20)));
  }, [notifications]);

  const setTheme = (next: AppTheme) => setThemeState(next);
  const cycleTheme = () => {
    setThemeState((prev) => (prev === 'lime' ? 'athletix' : prev === 'athletix' ? 'carbon' : 'lime'));
  };

  const setSidebarCollapsed = (v: boolean) => setSidebarCollapsedState(v);

  const addNotification = (n: Omit<AppNotification, 'id' | 'time' | 'read'>) => {
    const entry: AppNotification = {
      ...n,
      id: `n-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      read: false,
    };
    setNotifications((prev) => [entry, ...prev.slice(0, 19)]);
  };

  const toggleSavedEvent = (eventId: string, eventTitle?: string, deadline?: string) => {
    setSavedEventIds((prev) => {
      const exists = prev.includes(eventId);
      const next = exists ? prev.filter((id) => id !== eventId) : [...prev, eventId];
      if (!exists && eventTitle) {
        addNotification({
          title: 'Event Bookmarked',
          message: `Saved "${eventTitle}"${deadline ? ` · Registration deadline: ${deadline}` : ''}.`,
          type: 'bookmark',
        });
      }
      return next;
    });
  };

  const isEventSaved = (eventId: string) => savedEventIds.includes(eventId);

  const toggleSavedSponsor = (sponsorId: string, title?: string) => {
    setSavedSponsorIds((prev) => {
      const exists = prev.includes(sponsorId);
      const next = exists ? prev.filter((id) => id !== sponsorId) : [...prev, sponsorId];
      if (!exists && title) {
        addNotification({
          title: 'Opportunity Saved',
          message: `Bookmarked "${title}" (Demo listing) to your shortlist.`,
          type: 'bookmark',
        });
      }
      return next;
    });
  };

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const clearNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <AppUIContext.Provider
      value={{
        theme,
        setTheme,
        cycleTheme,
        sidebarCollapsed,
        setSidebarCollapsed,
        savedEventIds,
        toggleSavedEvent,
        isEventSaved,
        savedSponsorIds,
        toggleSavedSponsor,
        notifications,
        unreadCount,
        addNotification,
        markAllRead,
        clearNotification,
        privacy,
        updatePrivacy,
      }}
    >
      {children}
    </AppUIContext.Provider>
  );
};

export function useAppUI() {
  const ctx = useContext(AppUIContext);
  if (!ctx) throw new Error('useAppUI must be used inside AppUIProvider');
  return ctx;
}
