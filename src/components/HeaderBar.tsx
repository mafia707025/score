import { useState } from 'react';
import { LogOut, Menu, User, Wallet, X } from 'lucide-react';
import type { User as SupabaseUser } from '@supabase/supabase-js';
import type { MyProfile } from '../lib/playerApi';
import { ScoreShield } from './ScoreLogo';

interface HeaderBarProps {
  user: SupabaseUser | null;
  profile: MyProfile | null;
  onNavigate: (sectionId: string) => void;
  onSignIn: () => void;
  onSignOut: () => void;
}

const NAV_LINKS = [
  { id: 'tournaments', label: 'البطولات' },
  { id: 'booking', label: 'الحجز' },
  { id: 'balance', label: 'رصيدي' },
  { id: 'progress', label: 'تقدمك' },
] as const;

export function HeaderBar({ user, profile, onNavigate, onSignIn, onSignOut }: HeaderBarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const balance = profile?.balance ?? null;
  const shortName = profile?.fullName ?? (user?.email ? user.email.split('@')[0] : '');

  const go = (id: string) => {
    setMenuOpen(false);
    onNavigate(id);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E3E9F1] bg-white/92 backdrop-blur-md">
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
          <span className="font-brand text-2xl font-extrabold italic tracking-[0.05em] text-[#0F172A]" dir="ltr">
            SCORE
          </span>
        </a>

        <nav aria-label="التنقل الرئيسي" className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={(e) => {
                e.preventDefault();
                go(link.id);
              }}
              className="rounded-full px-3 py-2 text-sm font-bold text-[#5C6B7F] transition-colors hover:bg-[#EEF2F7] hover:text-[#0F172A]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          {user ? (
            <>
              <button
                type="button"
                onClick={() => go('balance')}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[rgba(245,176,65,0.14)] px-3 text-xs font-extrabold text-[#A86F0C] tabular-nums"
                aria-label="رصيدي"
              >
                <Wallet className="h-4 w-4" aria-hidden="true" />
                <span>
                  {balance === null ? '—' : balance.toLocaleString('en-US')}
                  <span className="mr-1 font-bold"> جنيه</span>
                </span>
              </button>
              <span className="hidden max-w-[120px] items-center gap-1.5 truncate rounded-full border border-[#E3E9F1] px-3 py-2 text-xs font-extrabold text-[#0F172A] sm:inline-flex">
                <User className="h-4 w-4 shrink-0 text-[#A86F0C]" aria-hidden="true" />
                <span className="truncate">{shortName}</span>
              </span>
              <button
                type="button"
                onClick={onSignOut}
                aria-label="تسجيل الخروج"
                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full border border-[#E3E9F1] text-[#5C6B7F] transition-colors hover:border-[#F5B041] hover:text-[#A86F0C]"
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
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full border border-[#E3E9F1] text-[#5C6B7F] md:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav aria-label="قائمة الأقسام" className="border-t border-[#E3E9F1] bg-white px-4 py-2 md:hidden">
          {NAV_LINKS.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={(e) => {
                e.preventDefault();
                go(link.id);
              }}
              className="flex min-h-[44px] items-center rounded-xl px-3 text-sm font-bold text-[#0F172A] hover:bg-[#EEF2F7]"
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
              className="flex min-h-[44px] w-full items-center gap-2 rounded-xl px-3 text-sm font-bold text-[#D64545] hover:bg-[#FDEEEE]"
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
