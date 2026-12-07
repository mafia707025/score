import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Bell, CheckCheck, Loader2 } from 'lucide-react';
import type { AppNotification } from '../lib/playerApi';
import { markAllNotificationsRead } from '../lib/playerApi';
import { formatArabicDateTime } from '../utils/championshipLogic';

interface NotificationsBellProps {
  userId: string | null;
  notifications: AppNotification[];
  loading: boolean;
  onRefresh: () => void;
}

export function NotificationsBell({ userId, notifications, loading, onRefresh }: NotificationsBellProps) {
  const [open, setOpen] = useState(false);
  const [marking, setMarking] = useState(false);
  const buttonRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const unread = notifications.filter((n) => !n.isRead).length;

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (panelRef.current?.contains(target)) return;
      if (buttonRef.current?.contains(target)) return;
      setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [open ]);

  if (!userId) return null;

  const handleOpen = async () => {
    const next = !open;
    setOpen(next);
    if (next && unread > 0 && !marking) {
      setMarking(true);
      try {
        await markAllNotificationsRead();
        onRefresh();
      } finally {
        setMarking(false);
      }
    }
  };

  return (
    <div ref={buttonRef} className="relative">
      <button
        type="button"
        onClick={() => void handleOpen()}
        aria-label={unread > 0 ? `الإشعارات — ${unread} غير مقروءة` : 'الإشعارات'}
        aria-expanded={open}
        className="relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-hairline text-muted transition-colors hover:border-gold hover:text-gold-dark"
      >
        <Bell className="h-[18px] w-[18px]" aria-hidden="true" />
        {unread > 0 && (
          <span className="absolute -left-1 -top-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-extrabold text-white tabular-nums">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open &&
        createPortal(
          <div ref={panelRef} className="card fixed inset-x-4 top-16 z-50 mx-auto max-w-[420px] overflow-hidden p-0">
            <div className="flex items-center justify-between border-b border-hairline px-4 py-3">
              <p className="text-sm font-extrabold text-ink">الإشعارات</p>
              {marking && <Loader2 className="h-4 w-4 animate-spin text-muted" aria-hidden="true" />}
            </div>

            {loading ? (
              <p className="px-4 py-6 text-center text-sm font-bold text-muted">بنجيب إشعاراتك...</p>
            ) : notifications.length === 0 ? (
              <p className="px-4 py-6 text-center text-sm font-bold text-muted">
                مفيش إشعارات لسه — أول ما يحصل حاجة على حسابك هتظهر هنا.
              </p>
            ) : (
              <ul className="max-h-[380px] divide-y divide-hairline overflow-y-auto">
                {notifications.map((n) => (
                  <li key={n.id} className={`px-4 py-3 ${n.isRead ? '' : 'bg-gold/5'}`}>
                    <p className="flex items-center gap-2 text-sm font-extrabold text-ink">
                      {!n.isRead && <span className="h-2 w-2 shrink-0 rounded-full bg-gold" aria-hidden="true" />}
                      <span className="min-w-0 break-words">{n.title ?? 'إشعار'}</span>
                    </p>
                    {n.body && <p className="mt-1 break-words text-xs leading-relaxed text-muted">{n.body}</p>}
                    <p className="mt-1 text-[11px] font-semibold text-muted tabular-nums">
                      {formatArabicDateTime(n.createdAtISO)}
                    </p>
                  </li>
                ))}
              </ul>
            )}

            <div className="flex items-center justify-between gap-2 border-t border-hairline px-4 py-2.5">
              <span className="inline-flex min-w-0 items-center gap-1 text-[11px] font-bold text-muted">
                <CheckCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">فتح القايمة بيعلّم الكل كمقروء</span>
              </span>
              <button
                type="button"
                onClick={onRefresh}
                className="shrink-0 text-xs font-extrabold text-gold-dark hover:underline"
              >
                تحديث
              </button>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
