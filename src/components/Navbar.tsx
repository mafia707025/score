import { useEffect, useRef, useState } from 'react';
import { Bell, Calendar, LogOut, Menu, Moon, Sun, User, X } from 'lucide-react';
import type { User as SupabaseUser } from '@supabase/supabase-js';
import type { TournamentItem } from '../types';
import { supabase } from '../lib/supabase';
import type { Theme } from '../lib/theme';
import { formatArabicDateTime } from '../utils/championshipLogic';
import { AuthModal } from './AuthModal';
import { MuRexLaurelLogo } from './GameIcons';

interface NavbarProps {
  tournaments: TournamentItem[];
  onNavigateSection: (sectionId: string) => void;
  theme: Theme;
  onToggleTheme: () => void;
}

const DESKTOP_NAV_LINKS = [
  { id: 'upcoming-tournaments', label: 'البطولات القادمة' },
  { id: 'today-matches', label: 'مباريات النهاردة' },
  { id: 'bracket', label: 'جدول المباريات' },
  { id: 'players', label: 'اللاعبين' },
  { id: 'hall-of-fame', label: 'لوحة الشرف' },
] as const;

const DRAWER_LINKS = [
  { id: 'hero', label: 'الرئيسية' },
  { id: 'upcoming-tournaments', label: 'البطولات القادمة' },
  { id: 'register', label: 'التسجيل في البطولة' },
  { id: 'today-matches', label: 'مباريات النهاردة' },
  { id: 'bracket', label: 'جدول المباريات' },
  { id: 'players', label: 'اللاعبين المسجلين' },
  { id: 'hall-of-fame', label: 'لوحة الشرف' },
] as const;

export function Navbar({ tournaments, onNavigateSection, theme, onToggleTheme }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const bellRef = useRef<HTMLDivElement>(null);

  const openTournaments = tournaments.filter((t) => t.status === 'open');
  const nextTournament = openTournaments[0] ?? tournaments[0] ?? null;

  // حالة حساب المستخدم — كل مستخدم له آيدي ثابت من Supabase Auth
  useEffect(() => {
    let mounted = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (mounted) setUser(data.session?.user ?? null);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted) setUser(session?.user ?? null);
    });
    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (bellRef.current && !bellRef.current.contains(event.target as Node)) {
        setBellOpen(false);
      }
    };
    if (bellOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [bellOpen]);

  const handleLinkClick = (sectionId: string) => {
    setMenuOpen(false);
    setBellOpen(false);
    onNavigateSection(sectionId);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  const userShortName = user?.email ? user.email.split('@')[0] : '';

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-white dark:border-white/10 dark:bg-[#0B1912]">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6">
        {/* Right in RTL: MuRex Logo with Laurel Wreath */}
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('hero');
          }}
          aria-label="SCORE — الرئيسية"
          className="shrink-0 focus-visible:rounded-sm"
        >
          <MuRexLaurelLogo />
        </a>

        {/* Center (Desktop): Clean single-line links */}
        <nav
          aria-label="التنقل الرئيسي"
          className="hidden lg:flex items-center gap-7 text-sm font-bold text-[#334155] dark:text-[#D2DDD6]"
        >
          {DESKTOP_NAV_LINKS.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick(link.id);
              }}
              className="relative py-1 whitespace-nowrap shrink-0 transition-colors hover:text-[#F5B041] after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:origin-right after:scale-x-0 after:bg-[#F5B041] after:transition-transform hover:after:scale-x-100"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Left in RTL: theme toggle + account + bell + menu */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الليلي'}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#E2E8F0] bg-[#F6F8FB] text-[#0F172A] transition-colors hover:border-[#F5B041] hover:text-[#F5B041] dark:border-white/15 dark:bg-[#12261C] dark:text-[#F1F3F5]"
          >
            {theme === 'dark' ? (
              <Sun className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Moon className="h-5 w-5" aria-hidden="true" />
            )}
          </button>

          {user ? (
            <div className="flex items-center gap-1.5">
              <span
                title={user.email ?? ''}
                className="hidden max-w-[110px] items-center gap-1.5 truncate rounded-full border border-[#E2E8F0] bg-[#F6F8FB] px-3 py-2 text-xs font-extrabold text-[#0F172A] sm:inline-flex dark:border-white/15 dark:bg-[#12261C] dark:text-[#F1F3F5]"
              >
                <User className="h-4 w-4 shrink-0 text-[#F5B041]" aria-hidden="true" />
                <span className="truncate">{userShortName}</span>
              </span>
              <button
                type="button"
                onClick={handleSignOut}
                aria-label="تسجيل الخروج"
                title="تسجيل الخروج"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#E2E8F0] bg-[#F6F8FB] text-[#0F172A] transition-colors hover:border-[#F5B041] hover:text-[#F5B041] dark:border-white/15 dark:bg-[#12261C] dark:text-[#F1F3F5]"
              >
                <LogOut className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setAuthOpen(true)}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-full bg-[#F5B041] px-3 py-2 text-sm font-extrabold text-[#0B0D10] transition-colors hover:bg-[#E5A032] sm:px-4"
            >
              <User className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden min-[360px]:inline">دخول</span>
            </button>
          )}

          <div ref={bellRef} className="relative hidden sm:block">
            <button
              type="button"
              onClick={() => {
                setBellOpen((prev) => !prev);
                setMenuOpen(false);
              }}
              aria-label="تنبيهات البطولات"
              aria-expanded={bellOpen}
              className="relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#E2E8F0] bg-[#F6F8FB] text-[#0F172A] transition-colors hover:border-[#F5B041] hover:text-[#F5B041] dark:border-white/15 dark:bg-[#12261C] dark:text-[#F1F3F5]"
            >
              <Bell className="h-5 w-5" aria-hidden="true" />
              {openTournaments.length > 0 && (
                <span className="sr-only">توجد بطولات مفتوحة الآن</span>
              )}
            </button>

            {bellOpen && (
              <div
                role="dialog"
                aria-label="آخر تحديثات البطولات"
                className="absolute left-0 top-14 z-50 w-72 sm:w-80 rounded-2xl border border-[#E2E6EC] bg-white p-4 shadow-xl dark:border-[#1E5E40]/70 dark:bg-[#0E1813]"
              >
                <div className="flex items-center justify-between border-b border-[#E2E6EC] pb-2.5 dark:border-white/10">
                  <span className="text-xs font-extrabold tracking-wide text-[#B87D14]">تحديثات البطولات</span>
                  <span className="text-[11px] font-bold text-[#64748B] tabular-nums dark:text-[#A5B8AE]">
                    {openTournaments.length} متاحة
                  </span>
                </div>

                {nextTournament ? (
                  <div className="mt-3 space-y-2.5">
                    <p className="font-display text-sm font-extrabold text-[#0F172A] dark:text-white">
                      {nextTournament.title}
                    </p>
                    {nextTournament.dateTimeISO && (
                      <p className="flex items-center gap-1.5 text-xs text-[#475569] tabular-nums dark:text-[#C2D0C8]">
                        <Calendar className="h-3.5 w-3.5 shrink-0 text-[#F5B041]" aria-hidden="true" />
                        <span>{formatArabicDateTime(nextTournament.dateTimeISO)}</span>
                      </p>
                    )}
                    <p className="text-xs text-[#64748B] tabular-nums dark:text-[#9FB3A8]">
                      الجائزة الكبرى:{' '}
                      <strong className="text-[#F5B041]">
                        {nextTournament.prizePool.toLocaleString('en-US')} جنيه
                      </strong>{' '}
                      · الأماكن المتبقية:{' '}
                      <strong className="text-[#0F172A] dark:text-white">{nextTournament.remainingSpots}</strong>
                    </p>
                    <button
                      type="button"
                      onClick={() => handleLinkClick('upcoming-tournaments')}
                      className="mt-1 flex min-h-[44px] w-full items-center justify-center rounded-[2px] bg-[#F5B041] px-4 py-2 text-xs font-extrabold text-[#0B0D10] transition-colors hover:bg-[#E5A032]"
                    >
                      عرض البطولات القادمة
                    </button>
                  </div>
                ) : (
                  <p className="mt-3 text-xs leading-relaxed text-[#64748B] dark:text-[#A5B8AE]">
                    مفيش بطولات مفتوحة دلوقتي — تابعنا هنا وهتنزل البطولات الجديدة قريب جداً.
                  </p>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setMenuOpen((prev) => !prev);
              setBellOpen(false);
            }}
            aria-label={menuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            aria-expanded={menuOpen}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#E2E8F0] bg-[#F6F8FB] text-[#0F172A] transition-colors hover:border-[#F5B041] hover:text-[#F5B041] dark:border-white/15 dark:bg-[#12261C] dark:text-[#F1F3F5]"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Collapsible navigation drawer */}
      {menuOpen && (
        <nav
          aria-label="قائمة الأقسام"
          className="border-t border-[#E2E8F0] bg-white px-4 py-3 dark:border-white/10 dark:bg-[#0E1813]"
        >
          <div className="mx-auto flex max-w-6xl flex-col gap-1">
            {DRAWER_LINKS.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(link.id);
                }}
                className="flex min-h-[44px] items-center px-3 text-sm font-bold text-[#0F172A] transition-colors hover:bg-[#F1F5F9] hover:text-[#F5B041] dark:text-[#E5ECE8] dark:hover:bg-[#162C21] dark:hover:text-[#F5B041]"
              >
                {link.label}
              </a>
            ))}
            {user && (
              <button
                type="button"
                onClick={handleSignOut}
                className="flex min-h-[44px] items-center gap-2 px-3 text-sm font-bold text-[#C62828] transition-colors hover:bg-[#FDECEC] dark:text-[#E57373] dark:hover:bg-[#1B1214]"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>تسجيل الخروج ({userShortName})</span>
              </button>
            )}
          </div>
        </nav>
      )}

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </header>
  );
}
