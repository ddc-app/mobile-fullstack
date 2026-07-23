import { Bell } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

import { Card, PageTitle } from '../components/ui';
import {
  markAllNotificationsRead,
  useNotifications,
  type AppNotification,
} from '../lib/program';

const when = (iso: string) =>
  new Date(iso).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

function NotificationList({ audience }: { audience: AppNotification['audience'] }) {
  const navigate = useNavigate();
  const all = useNotifications().filter((n) => n.audience === audience);

  // Remember which were unread when the page opened (so they stay highlighted),
  // then mark everything read.
  const unreadAtMount = useRef<Set<string> | null>(null);
  if (unreadAtMount.current === null) {
    unreadAtMount.current = new Set(all.filter((n) => !n.read).map((n) => n.id));
  }
  useEffect(() => {
    markAllNotificationsRead(audience);
  }, [audience]);

  return (
    <div className="mx-auto max-w-2xl">
      <PageTitle title="Notifications" sub="Approvals, schedule changes, and verified hours land here." />
      {all.length === 0 ? (
        <Card className="flex flex-col items-center gap-2 !p-10 text-center">
          <Bell size={22} className="text-gray-300 dark:text-slate-600" />
          <p className="text-sm text-gray-500 dark:text-slate-400">
            Nothing yet. When something needs your attention, it shows up here.
          </p>
        </Card>
      ) : (
        <div className="flex flex-col gap-2">
          {all.map((n) => {
            const wasUnread = unreadAtMount.current?.has(n.id);
            return (
              <button
                key={n.id}
                type="button"
                onClick={() => n.to && navigate(n.to)}
                className={`w-full rounded-2xl border p-4 text-left transition-shadow ${
                  n.to ? 'cursor-pointer hover:shadow-md' : 'cursor-default'
                } ${
                  wasUnread
                    ? 'border-blue-200 bg-blue-50/60 dark:border-blue-900/60 dark:bg-blue-950/20'
                    : 'border-gray-100 bg-white dark:border-slate-800 dark:bg-slate-900'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-bold text-gray-900 dark:text-slate-100">
                    {wasUnread && (
                      <span className="mr-2 inline-block h-2 w-2 rounded-full bg-blue-600 align-middle" />
                    )}
                    {n.title}
                  </p>
                  <span className="shrink-0 text-xs text-gray-400 dark:text-slate-500">{when(n.at)}</span>
                </div>
                {n.body && (
                  <p className="mt-1 text-sm leading-relaxed text-gray-600 dark:text-slate-400">{n.body}</p>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function StudentNotifications() {
  return <NotificationList audience="student" />;
}

export function MentorNotifications() {
  return <NotificationList audience="mentor" />;
}
