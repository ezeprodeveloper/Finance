import { useState } from 'react';
import { Bell, Check, X } from 'lucide-react';
import type { PlatformNotification } from '../types/finance';
import { formatDateTime } from '../utils/formatters';

interface NotificationsBellProps {
  notifications: PlatformNotification[];
  onMarkRead: (id: string) => void;
}

export function NotificationsBell({ notifications, onMarkRead }: NotificationsBellProps) {
  const [open, setOpen] = useState(false);
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Notifications"
        className="relative w-10 h-10 inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors"
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-gradient-to-r from-indigo-600 to-rose-600 text-white text-[10px] font-mono font-bold flex items-center justify-center shadow-sm">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl z-50 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-900 dark:text-white">Notifications</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {unreadCount} unread · {notifications.length} total
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close notifications"
              className="w-7 h-7 inline-flex items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
            {notifications.length === 0 ? (
              <p className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                No notifications yet.
              </p>
            ) : (
              notifications.slice(0, 25).map((item) => (
                <div
                  key={item.id}
                  className={`px-4 py-3 text-xs space-y-1 ${
                    item.read
                      ? 'bg-white dark:bg-slate-900'
                      : 'bg-indigo-50/60 dark:bg-indigo-950/35'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-semibold text-slate-900 dark:text-slate-100">{item.title}</span>
                    {!item.read && (
                      <button
                        type="button"
                        onClick={() => onMarkRead(item.id)}
                        className="shrink-0 inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                      >
                        <Check className="w-3 h-3" />
                        <span>Mark read</span>
                      </button>
                    )}
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{item.message}</p>
                  <p className="text-[10px] font-mono text-slate-400 dark:text-slate-500">
                    {item.category} · {formatDateTime(item.createdAt)}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
