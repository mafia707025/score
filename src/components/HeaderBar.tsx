import { useEffect, useRef } from 'react';
import { LogOut, Moon, Sun, User, Wallet } from 'lucide-react';
import type { User as SupabaseUser } from '@supabase/supabase-js';
import type { AppNotification, MyProfile } from '../lib/playerApi';
import { ROUTES, routeHref, type RouteId } from '../lib/routes';
import type { ThemeMode } from '../lib/theme';
import { formatCoins } from '../utils/coins';
import { NotificationsBell } from './NotificationsBell';
import { MuRexLogo, MuRexMark } from './MuRexLogo';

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
    <header className="sticky top-0 z-40 border-b border-hairline bg-surface/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-1.5 px-4 sm:gap-2 sm:px-6">
        <a href="#/tournaments" className="flex min-w-0 shrink-0 items-center gap-2" aria-label="MuRex">
          {/* تحت 380px الشعار مختصر (العلامة بس) عشان الأزرار متتزحلقش برّه الشاشة */}
          <span className="inline-flex min-[380px]:hidden">
            <MuRexMark className="h-9" />
          </span>
          <span className="hidden min-[380px]:inline-flex">
            <MuRexLogo />
          </span>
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
                  ? 'rounded-full bg-gradient-to-b from-gold/25 to-gold/10 px-3 py-2 text-sm font-extrabold text-gold-dark shadow-[0_2px_8px_rgba(245,176,65,0.25)] transition-all hover:-translate-y-px'
                  : 'rounded-full px-3 py-2 text-sm font-bold text-muted transition-all hover:-translate-y-px hover:bg-surface-2 hover:text-ink'
              }
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'بدّل للوضع الفاتح' : 'بدّل للوضع الداكن'}
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full border border-hairline text-muted transition-colors hover:border-gold hover:text-gold-dark"
          >
            {theme === 'dark' ? <Sun className="h-5 w-5" aria-hidden="true" /> : <Moon className="h-5 w-5" aria-hidden="true" />}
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
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-gold/15 px-2.5 text-xs font-extrabold text-gold-dark tabular-nums transition-all hover:-translate-y-px hover:bg-gold/25 sm:px-3"
                aria-label="رصيدي"
              >
                <Wallet className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="hidden min-[420px]:inline">
                  {balance === null ? '—' : formatCoins(balance)}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('profile')}
                className="hidden max-w-[120px] items-center gap-1.5 truncate rounded-full border border-hairline px-3 py-2 text-xs font-extrabold text-ink transition-colors hover:border-gold sm:inline-flex"
                aria-label="بروفايلي"
              >
                <User className="h-4 w-4 shrink-0 text-gold-dark" aria-hidden="true" />
                <span className="truncate">{shortName}</span>
              </button>
              <button
                type="button"
                onClick={onSignOut}
                aria-label="تسجيل الخروج"
                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full border border-hairline text-muted transition-colors hover:border-gold hover:text-gold-dark"
              >
                <LogOut className="h-4.5 w-4.5" aria-hidden="true" />
              </button>
            </>
          ) : (
            <button type="button" onClick={onSignIn} className="btn-gold min-h-[40px] px-4 text-sm">
              <User className="h-4 w-4" aria-hidden="true" />
              <span>دخول</span>
            </button>
          )}
        </div>
      </div>

      {/* شريط تنقل علوي قابل للتمرير — بيحل محل قائمة الهامبرجر على الموبايل والتابلت */}
      <nav aria-label="أقسام الموقع" className="border-t border-hairline/70 bg-surface/92 backdrop-blur-md lg:hidden">
        <div className="no-scrollbar mx-auto flex max-w-5xl items-center gap-1 overflow-x-auto px-3 py-2">
          {ROUTES.map((link) => {
            const isActive = link.id === activeRoute;
            return (
              <a
                key={link.id}
                ref={isActive ? activeLinkRef : undefined}
                href={routeHref(link.id)}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onNavigate(link.id)}
                className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-full px-3.5 text-[13px] font-extrabold transition-all active:scale-95 ${
                  isActive
                    ? 'bg-gold text-gold-ink shadow-[0_4px_14px_rgba(245,176,65,0.4)]'
                    : 'text-muted hover:bg-surface-2 hover:text-ink'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
