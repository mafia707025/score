import { useState } from 'react';
import { LogOut, Menu, Moon, Sun, User, Wallet, X } from 'lucide-react';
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
  const [menuOpen, setMenuOpen] = useState(false);
  const balance = profile?.balance ?? null;
  const shortName = profile?.fullName ?? (user?.email ? user.email.split('@')[0] : '');

  const go = (id: RouteId) => {
    setMenuOpen(false);
    onNavigate(id);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-surface/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-2 px-4 sm:px-6">
        <a
          href="#/tournaments"
          onClick={() => setMenuOpen(false)}
          className="flex min-w-0 shrink-0 items-center gap-2"
          aria-label="MuRex"
        >
          <MuRexLogo />
        </a>

        <nav aria-label="التنقل الرئيسي" className="hidden items-center gap-1 lg:flex">
          {ROUTES.map((link) => (
            <a
              key={link.id}
              href={routeHref(link.id)}
              aria-current={link.id === activeRoute ? 'page' : undefined}
              onClick={() => setMenuOpen(false)}
              className={
                link.id === activeRoute
                  ? 'rounded-full bg-gold/15 px-3 py-2 text-sm font-extrabold text-gold-dark transition-colors'
                  : 'rounded-full px-3 py-2 text-sm font-bold text-muted transition-colors hover:bg-surface-2 hover:text-ink'
              }
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'بدّل للوضع الفاتح' : 'بدّل للوضع الداكن'}
            className="hidden min-h-[40px] min-w-[40px] items-center justify-center rounded-full border border-hairline text-muted transition-colors hover:border-gold hover:text-gold-dark min-[360px]:inline-flex"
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
                onClick={() => go('balance')}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-gold/15 px-2.5 text-xs font-extrabold text-gold-dark tabular-nums sm:px-3"
                aria-label="رصيدي"
              >
                <Wallet className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="hidden min-[420px]:inline">
                  {balance === null ? '—' : formatCoins(balance)}
                </span>
              </button>
              <button
                type="button"
                onClick={() => go('profile')}
                className="hidden max-w-[120px] items-center gap-1.5 truncate rounded-full border border-hairline px-3 py-2 text-xs font-extrabold text-ink sm:inline-flex"
                aria-label="بروفايلي"
              >
                <User className="h-4 w-4 shrink-0 text-gold-dark" aria-hidden="true" />
                <span className="truncate">{shortName}</span>
              </button>
              <button
                type="button"
                onClick={onSignOut}
                aria-label="تسجيل الخروج"
                className="hidden min-h-[40px] min-w-[40px] items-center justify-center rounded-full border border-hairline text-muted transition-colors hover:border-gold hover:text-gold-dark lg:inline-flex"
              >
                <LogOut className="h-4.5 w-4.5" aria-hidden="true" />
              </button>
            </>
          ) : (
            <button type="button" onClick={onSignIn} className="btn-gold min-h-[40px] px-4 text-sm">
              <User className="h-4 w-4" aria-hidden="true" />
              <span className="hidden min-[380px]:inline">دخول</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            aria-expanded={menuOpen}
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full border border-hairline text-muted lg:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav aria-label="قائمة الأقسام" className="border-t border-hairline bg-surface px-4 py-2 lg:hidden">
          {ROUTES.map((link) => (
            <a
              key={link.id}
              href={routeHref(link.id)}
              aria-current={link.id === activeRoute ? 'page' : undefined}
              onClick={() => setMenuOpen(false)}
              className={
                link.id === activeRoute
                  ? 'flex min-h-[44px] items-center rounded-xl bg-gold/15 px-3 text-sm font-extrabold text-gold-dark'
                  : 'flex min-h-[44px] items-center rounded-xl px-3 text-sm font-bold text-ink hover:bg-surface-2'
              }
            >
              {link.label}
            </a>
          ))}
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              onToggleTheme();
            }}
            className="flex min-h-[44px] w-full items-center gap-2 rounded-xl px-3 text-sm font-bold text-ink hover:bg-surface-2 min-[360px]:hidden"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
            <span>{theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن'}</span>
          </button>
          {user && (
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onSignOut();
              }}
              className="flex min-h-[44px] w-full items-center gap-2 rounded-xl px-3 text-sm font-bold text-danger hover:bg-danger-bg"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>تسجيل الخروج ({shortName})</span>
            </button>
          )}
        </nav>
      )}
    </header>
  );
}
