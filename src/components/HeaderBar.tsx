import { useEffect, useRef } from 'react';
import { LogOut, Moon, Sun, User, Wallet } from 'lucide-react';
import type { User as SupabaseUser } from '@supabase/supabase-js';
import type { AppNotification, MyProfile } from '../lib/playerApi';
import { ROUTES, routeHref, type RouteId } from '../lib/routes';
import type { ThemeMode } from '../lib/theme';
import { formatCoins } from '../utils/coins';
import { NotificationsBell } from './NotificationsBell';
import { MuRexLogo } from './MuRexLogo';

interface HeaderBarProps {
  user: SupabaseUser | null;
  profile: MyProfile | null;
  theme: ThemeMode;
  onToggleTheme: () => void;
  notifications: AppNotification[];
  notificationsLoading: boolean;
  onRefreshNotifications: () => void;
  activeRoute: RouteId;
  onNavigate: (routeId: RouteId) => void;
  onSignIn: () => void;
  onSignOut: () => void;
}

export function HeaderBar({
  user,
  profile,
  theme,
  onToggleTheme,
  notifications,
  notificationsLoading,
  onRefreshNotifications,
  activeRoute,
  onNavigate,
  onSignIn,
  onSignOut,
}: HeaderBarProps) {
  const balance = profile?.balance ?? null;
  const shortName = profile?.fullName ?? (user?.email ? user.email.split('@')[0] : '');
  const activeLinkRef = useRef<HTMLAnchorElement | null>(null);

  // مرّر شريط التنقل عشان الصفحة النشطة تبقى باينة في النص على الموبايل
  useEffect(() => {
    activeLinkRef.current?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }, [activeRoute]);

  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-surface/95 backdrop-blur-md">
      {/* الصف الأول: الشعار + الإجراءات — 48px: الأزرار 44px زي ما المفروض للمس، والبار كله لسه 94px */}
      <div className="mx-auto flex h-12 max-w-5xl items-center justify-between gap-1.5 px-3 sm:px-6 lg:h-14">
        <a href="#/tournaments" className="flex min-w-0 shrink-0 items-center" aria-label="MuRex">
          <MuRexLogo compact />
        </a>

        <nav aria-label="التنقل الرئيسي" className="hidden items-center gap-1 lg:flex">
          {ROUTES.map((link) => (
            <a
              key={link.id}
              href={routeHref(link.id)}
              aria-current={link.id === activeRoute ? 'page' : undefined}
              onClick={() => onNavigate(link.id)}
              className={
                link.id === activeRoute
                  ? 'inline-flex min-h-[44px] items-center rounded-full bg-gold px-3 text-sm font-extrabold text-gold-ink shadow-[0_2px_8px_rgba(245,176,65,0.35)] transition-all hover:-translate-y-px'
                  : 'inline-flex min-h-[44px] items-center rounded-full bg-surface-2/70 px-3 text-sm font-bold text-muted transition-all hover:-translate-y-px hover:bg-surface-2 hover:text-ink'
              }
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'بدّل للوضع الفاتح' : 'بدّل للوضع الداكن'}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-hairline text-muted transition-colors hover:border-gold hover:text-gold-dark"
          >
            {theme === 'dark' ? <Sun className="h-[18px] w-[18px]" aria-hidden="true" /> : <Moon className="h-[18px] w-[18px]" aria-hidden="true" />}
          </button>

          {user ? (
            <>
              <NotificationsBell
                userId={user.id}
                notifications={notifications}
                loading={notificationsLoading}
                onRefresh={onRefreshNotifications}
              />
              <button
                type="button"
                onClick={() => onNavigate('balance')}
                className="inline-flex min-h-[44px] max-w-[96px] items-center gap-1 rounded-full bg-gold/15 px-2 text-xs font-extrabold text-gold-dark tabular-nums transition-all hover:-translate-y-px hover:bg-gold/25"
                aria-label={balance === null ? 'رصيدي' : `رصيدي: ${formatCoins(balance)}`}
              >
                <Wallet className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{balance === null ? '—' : Math.trunc(balance).toLocaleString('en-US')}</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('profile')}
                className="hidden max-w-[120px] min-h-[44px] items-center gap-1.5 truncate rounded-full border border-hairline px-3 text-xs font-extrabold text-ink transition-colors hover:border-gold sm:inline-flex"
                aria-label="بروفايلي"
              >
                <User className="h-4 w-4 shrink-0 text-gold-dark" aria-hidden="true" />
                <span className="truncate">{shortName}</span>
              </button>
              <button
                type="button"
                onClick={onSignOut}
                aria-label="تسجيل الخروج"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-hairline text-muted transition-colors hover:border-gold hover:text-gold-dark"
              >
                <LogOut className="h-4.5 w-4.5" aria-hidden="true" />
              </button>
            </>
          ) : (
            <button type="button" onClick={onSignIn} className="btn-gold px-4 text-sm">
              <User className="h-4 w-4" aria-hidden="true" />
              <span>دخول</span>
            </button>
          )}
        </div>
      </div>

      {/* شريط تنقل علوي نحيف (44px) — segmented control حقيقي: كل الأقسام شكلها أزرار،
          والنشطة دهبية، مع تظليل على الطرفين يبيّن إن فيه أقسام تانية بالتمرير.
          الأزرار 44px للمس (py-0 عشان البار كله يفضل 94px) */}
      <nav aria-label="أقسام الموقع" className="border-t border-hairline/60 lg:hidden">
        <div className="relative mx-auto max-w-5xl">
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto px-3">
            {ROUTES.map((link) => {
              const isActive = link.id === activeRoute;
              return (
                <a
                  key={link.id}
                  ref={isActive ? activeLinkRef : undefined}
                  href={routeHref(link.id)}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => onNavigate(link.id)}
                  className={`flex min-h-[44px] shrink-0 items-center whitespace-nowrap rounded-full px-3 text-xs font-extrabold transition-all active:scale-95 ${
                    isActive
                      ? 'bg-gold text-gold-ink shadow-[0_2px_10px_rgba(245,176,65,0.4)]'
                      : 'bg-surface-2/70 text-muted hover:bg-surface-2 hover:text-ink'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </div>
          <span aria-hidden="true" className="nav-fade nav-fade-start" />
          <span aria-hidden="true" className="nav-fade nav-fade-end" />
        </div>
      </nav>
    </header>
  );
}
