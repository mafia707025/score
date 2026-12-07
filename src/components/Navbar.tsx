import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Bell, Calendar, LogOut, Menu, User, X } from 'lucide-react';
import type { User as SupabaseUser } from '@supabase/supabase-js';
import type { TournamentItem } from '../types';
import { supabase } from '../lib/supabase';
import type { Theme } from '../lib/theme';
import { formatArabicDateTime } from '../utils/championshipLogic';
import { AuthModal } from './AuthModal';
import scoreLogoUrl from '../assets/images/score-logo.webp';

interface NavbarProps {
  tournaments: TournamentItem[];
  onNavigateSection: (sectionId: string) => void;
  theme?: Theme;
  onToggleTheme?: () => void;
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

const ICON_BUTTON =
  'inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full border border-white/10 text-[#C9D3DF] transition-colors hover:border-[#F5B041]/60 hover:text-[#F5B041]';

export function Navbar({ tournaments, onNavigateSection }: NavbarProps) {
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
    <header className="sticky top-0 z-40 border-b border-white/8 bg-[#080C11]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-3 sm:h-16 sm:gap-4 sm:px-6">
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('hero');
          }}
          aria-label="SCORE — الرئيسية"
          className="shrink-0 rounded-full focus-visible:rounded-full"
        >
          <img
            src={scoreLogoUrl}
            alt="SCORE"
            width={40}
            height={40}
            className="h-10 w-10 rounded-xl object-cover"
          />
        </a>

        <nav
          aria-label="التنقل الرئيسي"
          className="hidden items-center gap-1 text-sm font-bold text-[#94A2B3] lg:flex"
        >
          {DESKTOP_NAV_LINKS.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick(link.id);
              }}
              className="shrink-0 whitespace-nowrap rounded-full px-3 py-2 transition-colors hover:bg-white/5 hover:text-[#F2F5F9]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {user ? (
            <div className="flex items-center gap-1.5">
              <span
                title={user.email ?? ''}
                className="hidden max-w-[110px] items-center gap-1.5 truncate rounded-full border border-white/10 px-3 py-2 text-xs font-extrabold text-[#F2F5F9] sm:inline-flex"
              >
                <User className="h-4 w-4 shrink-0 text-[#F5B041]" aria-hidden="true" />
                <span className="truncate">{userShortName}</span>
              </span>
              <button
                type="button"
                onClick={handleSignOut}
                aria-label="تسجيل الخروج"
                title="تسجيل الخروج"
                className={ICON_BUTTON}
              >
                <LogOut className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setAuthOpen(true)}
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full bg-[#F5B041] px-3 py-2 text-sm font-extrabold text-[#0B0F14] transition-colors hover:bg-[#E5A032] sm:px-4"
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
              className={`relative ${ICON_BUTTON}`}
            >
              <Bell className="h-5 w-5" aria-hidden="true" />
              {openTournaments.length > 0 && (
                <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#F5B041]" aria-hidden="true" />
              )}
              {openTournaments.length > 0 && (
                <span className="sr-only">توجد بطولات مفتوحة الآن</span>
              )}
            </button>

            {bellOpen && (
              <div
                role="dialog"
                aria-label="آخر تحديثات البطولات"
                className="absolute left-0 top-12 z-50 w-72 rounded-2xl border border-white/10 bg-[#11161E] p-4 shadow-2xl sm:w-80"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                  <span className="text-xs font-extrabold tracking-wide text-[#F5B041]">تحديثات البطولات</span>
                  <span className="text-[11px] font-bold text-[#94A2B3] tabular-nums">
                    {openTournaments.length} متاحة
                  </span>
                </div>

                {nextTournament ? (
                  <div className="mt-3 space-y-2.5">
                    <p className="font-display text-sm font-extrabold text-[#F2F5F9]">
                      {nextTournament.title}
                    </p>
                    {nextTournament.dateTimeISO && (
                      <p className="flex items-center gap-1.5 text-xs text-[#94A2B3] tabular-nums">
                        <Calendar className="h-3.5 w-3.5 shrink-0 text-[#F5B041]" aria-hidden="true" />
                        <span>{formatArabicDateTime(nextTournament.dateTimeISO)}</span>
                      </p>
                    )}
                    <p className="text-xs text-[#94A2B3] tabular-nums">
                      الجائزة الكبرى:{' '}
                      <strong className="text-[#F5B041]">
                        {nextTournament.prizePool.toLocaleString('en-US')} جنيه
                      </strong>{' '}
                      · الأماكن المتبقية:{' '}
                      <strong className="text-[#F2F5F9]">{nextTournament.remainingSpots}</strong>
                    </p>
                    <button
                      type="button"
                      onClick={() => handleLinkClick('upcoming-tournaments')}
                      className="mt-1 flex min-h-[44px] w-full items-center justify-center rounded-full bg-[#F5B041] px-4 py-2 text-xs font-extrabold text-[#0B0F14] transition-colors hover:bg-[#E5A032]"
                    >
                      عرض البطولات القادمة
                    </button>
                  </div>
                ) : (
                  <p className="mt-3 text-xs leading-relaxed text-[#94A2B3]">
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
            className={`${ICON_BUTTON} lg:hidden`}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          aria-label="قائمة الأقسام"
          className="border-t border-white/8 bg-[#080C11] px-3 py-2 lg:hidden"
        >
          <div className="mx-auto flex max-w-6xl flex-col">
            {DRAWER_LINKS.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(link.id);
                }}
                className="flex min-h-[44px] items-center rounded-xl px-3 text-sm font-bold text-[#C9D3DF] transition-colors hover:bg-white/5 hover:text-[#F2F5F9]"
              >
                {link.label}
              </a>
            ))}
            {user && (
              <button
                type="button"
                onClick={handleSignOut}
                className="flex min-h-[44px] items-center gap-2 rounded-xl px-3 text-sm font-bold text-[#EF6B6B] transition-colors hover:bg-[#2A1A1E]"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>تسجيل الخروج ({userShortName})</span>
              </button>
            )}
          </div>
        </nav>
      )}

      {createPortal(
        <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />,
        document.body,
      )}
    </header>
  );
}
