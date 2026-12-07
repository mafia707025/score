import { useState } from 'react';
import { LogOut, Menu, Moon, Sun, User, Wallet, X } from 'lucide-react';
import type { User as SupabaseUser } from '@supabase/supabase-js';
import type { AppNotification, MyProfile } from '../lib/playerApi';
import type { ThemeMode } from '../lib/theme';
import { formatCoins } from '../utils/coins';
import { NotificationsBell } from './NotificationsBell';
import { ScoreShield } from './ScoreLogo';

interface HeaderBarProps {
  user: SupabaseUser | null;
  profile: MyProfile | null;
  theme: ThemeMode;
  onToggleTheme: () => void;
  notifications: AppNotification[];
  notificationsLoading: boolean;
  onRefreshNotifications: () => void;
  onNavigate: (sectionId: string) => void;
  onSignIn: () => void;
  onSignOut: () => void;
}

const NAV_LINKS = [
  { id: 'tournaments', label: 'البطولات' },
  { id: 'booking', label: 'الحجز' },
  { id: 'balance', label: 'رصيدي' },
  { id: 'store', label: 'المتجر' },
  { id: 'profile', label: 'بروفايلي' },
  { id: 'progress', label: 'تقدمك' },
] as const;

export function HeaderBar({
  user,
  profile,
  theme,
  onToggleTheme,
  notifications,
  notificationsLoading,
  onRefreshNotifications,
  onNavigate,
  onSignIn,
  onSignOut,
}: HeaderBarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const balance = profile?.balance ?? null;
  const shortName = profile?.fullName ?? (user?.email ? user.email.split('@')[0] : '');

  const go = (id: string) => {
    setMenuOpen(false);
    onNavigate(id);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-surface/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-2 px-4 sm:px-6">
        <a
          href="#tournaments"
          onClick={(e) => {
            e.preventDefault();
            go('tournaments');
          }}
          className="flex shrink-0 items-center gap-2"
          aria-label="SCORE"
        >
          <ScoreShield className="h-9" />
          <span className="font-brand text-2xl font-extrabold italic tracking-[0.05em] text-ink" dir="ltr">
            SCORE
          </span>
        </a>

        <nav aria-label="التنقل الرئيسي" className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={(e) => {
                e.preventDefault();
                go(link.id);
              }}
              className="rounded-full px-3 py-2 text-sm font-bold text-muted transition-colors hover:bg-surface-2 hover:text-ink"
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
                onClick={() => go('balance')}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-gold/15 px-3 text-xs font-extrabold text-gold-dark tabular-nums"
                aria-label="رصيدي"
              >
                <Wallet className="h-4 w-4" aria-hidden="true" />
                <span>{balance === null ? '—' : formatCoins(balance)}</span>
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
          {NAV_LINKS.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={(e) => {
                e.preventDefault();
                go(link.id);
              }}
              className="flex min-h-[44px] items-center rounded-xl px-3 text-sm font-bold text-ink hover:bg-surface-2"
            >
              {link.label}
            </a>
          ))}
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
