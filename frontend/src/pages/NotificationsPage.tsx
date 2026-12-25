import React, { useState } from 'react';
import {
  Bell,
  Bookmark,
  CalendarDays,
  CheckCheck,
  ShieldCheck,
  Trash2,
  Watch,
} from 'lucide-react';
import { useAppUI, type AppNotification } from '../context/AppUIContext';
import { EmptyState, PageHeader } from '../components/UI';

type FilterType = 'all' | 'unread' | 'deadline' | 'bookmark' | 'smartband' | 'safeguard';

function iconFor(type: AppNotification['type']) {
  if (type === 'deadline') return <CalendarDays className="w-4 h-4 text-amber-300" />;
  if (type === 'bookmark') return <Bookmark className="w-4 h-4 accent-text" />;
  if (type === 'smartband') return <Watch className="w-4 h-4 text-sky-400" />;
  if (type === 'safeguard') return <ShieldCheck className="w-4 h-4 text-emerald-400" />;
  return <Bell className="w-4 h-4 text-slate-300" />;
}

export const NotificationsPage: React.FC = () => {
  const { notifications, unreadCount, markAllRead, clearNotification, addNotification } = useAppUI();
  const [filter, setFilter] = useState<FilterType>('all');

  const visible = notifications.filter((n) => {
    if (filter === 'all') return true;
    if (filter === 'unread') return !n.read;
    return n.type === filter;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Alerts & Reminders"
        title="Notifications Centre"
        description="Track bookmarked event deadlines, SmartBand simulator updates, and youth safeguarding reminders stored locally in your browser."
        action={
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() =>
                addNotification({
                  title: 'Test Deadline Reminder [DEMO]',
                  message: 'Sample reminder generated locally to preview the notification centre.',
                  type: 'deadline',
                })
              }
              className="btn-secondary !text-xs"
            >
              + Sample Alert
            </button>
            <button onClick={markAllRead} disabled={unreadCount === 0} className="btn-primary !text-xs">
              <CheckCheck className="w-4 h-4" /> Mark All Read ({unreadCount})
            </button>
          </div>
        }
      />

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'all', label: `All (${notifications.length})` },
          { id: 'unread', label: `Unread (${unreadCount})` },
          { id: 'deadline', label: 'Deadlines' },
          { id: 'bookmark', label: 'Bookmarks' },
          { id: 'smartband', label: 'SmartBand' },
          { id: 'safeguard', label: 'Safeguards' },
        ].map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id as FilterType)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition border ${
              filter === f.id ? 'accent-bg-soft' : 'bg-slate-800/70 border-slate-700 text-slate-300 hover:text-white'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={<Bell className="w-6 h-6" />}
          title="No notifications in this view"
          description="Bookmark upcoming competitions or activate SmartBand DEMO MODE to see live local alerts."
        />
      ) : (
        <div className="glass-panel rounded-2xl divide-y divide-slate-800/70 overflow-hidden">
          {visible.map((n) => (
            <div
              key={n.id}
              className={`p-5 flex items-start justify-between gap-4 transition ${
                n.read ? 'opacity-75' : 'bg-slate-800/25'
              }`}
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[var(--bg-elevated)] border border-slate-700 flex items-center justify-center shrink-0">
                  {iconFor(n.type)}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-sm font-bold text-white">{n.title}</h3>
                    {!n.read && (
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-lime-400 text-slate-950">
                        New
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">{n.message}</p>
                  <p className="text-[11px] text-slate-500 mt-1.5 font-mono">{n.time}</p>
                </div>
              </div>
              <button
                onClick={() => clearNotification(n.id)}
                className="p-2 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition shrink-0"
                aria-label={`Dismiss ${n.title}`}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
