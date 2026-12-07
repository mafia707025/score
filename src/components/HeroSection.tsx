import { useEffect, useState } from 'react';
import { ArrowDown, Clock, MapPin, RefreshCw } from 'lucide-react';
import { BILLIARDS_IMAGES, GAME_CATEGORIES } from '../data/constants';
import type { GameCategory, GameFilter, TournamentItem } from '../types';
import {
  calculateTournamentCountdown,
  formatArabicDateTime,
  type TournamentCountdown,
} from '../utils/championshipLogic';

interface HeroSectionProps {
  tournaments: TournamentItem[];
  primaryTournament: TournamentItem | null;
  activeFilter: GameFilter;
  loading: boolean;
  error: string | null;
  onSelectGameCard: (category: GameCategory) => void;
  onExploreTournaments: () => void;
  onRetry: () => void;
}

export function HeroSection({
  tournaments,
  primaryTournament,
  loading,
  error,
  onRetry,
}: HeroSectionProps) {
  const [countdown, setCountdown] = useState<TournamentCountdown>(() =>
    calculateTournamentCountdown(primaryTournament?.dateTimeISO),
  );

  useEffect(() => {
    const syncCountdown = () => {
      const next = calculateTournamentCountdown(primaryTournament?.dateTimeISO);
      setCountdown((prev) =>
        prev.status === next.status &&
        prev.days === next.days &&
        prev.hours === next.hours &&
        prev.minutes === next.minutes
          ? prev
          : next,
      );
    };

    syncCountdown();
    const timer = window.setInterval(syncCountdown, 1000);
    return () => window.clearInterval(timer);
  }, [primaryTournament?.dateTimeISO]);

  const openCount = tournaments.filter((t) => t.status === 'open').length;

  const countdownCells = [
    { key: 'days', label: 'يوم', value: countdown.days },
    { key: 'hours', label: 'ساعة', value: countdown.hours },
    { key: 'minutes', label: 'دقيقة', value: countdown.minutes },
  ];

  return (
    <section id="hero" className="hero-dark relative isolate overflow-hidden bg-[#080C11]">
      <div className="absolute inset-0 -z-10" aria-hidden="true">
        <img
          src={BILLIARDS_IMAGES.heroEightBall}
          alt=""
          className="h-full w-full scale-105 object-cover object-center opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#080C11] via-[#080C11]/88 to-[#080C11]/35" />
        <div className="absolute inset-0 bg-[radial-gradient(70%_50%_at_80%_0%,rgba(245,176,65,0.18),transparent_72%)]" />
      </div>

      <div className="mx-auto max-w-6xl px-4 pb-12 pt-8 sm:px-6 sm:pb-16 sm:pt-12 lg:pb-20 lg:pt-16">
        {error && (
          <div
            role="alert"
            className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EF6B6B]/35 bg-[#2A1A1E] px-4 py-3 text-sm text-[#F3A3A3]"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#F5B041] px-4 py-2 text-xs font-extrabold text-[#0B0F14]"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>حاول تاني</span>
            </button>
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-end lg:gap-12">
          <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F5B041]/30 px-3 py-1 text-[11px] font-extrabold tracking-wide text-[#F5B041]">
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>الفيوم، مصر</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1 text-[11px] font-bold text-[#94A2B3]">
              {loading ? 'بنجهّز البطولات' : `${openCount} بطولة مفتوحة للتسجيل`}
            </span>
          </div>

          <h1 className="mt-5 max-w-3xl font-display text-[clamp(2.5rem,7vw,4.6rem)] font-extrabold leading-[1.24] tracking-[-0.02em]">
            <span className="block">بطولاتك</span>
            <span className="mt-1 block text-[#F5B041]">تبدأ من هنا</span>
          </h1>

          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[#C9D3DF] sm:text-lg">
            بلياردو وبلايستيشن في الفيوم، نظام خروج المغلوب، وجوائز كاش حقيقية.
            سجّل في دقيقة وأكّد حجزك على واتساب.
          </p>

          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-3">
            <a
              href="#register"
              className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-[#F5B041] px-7 text-base font-extrabold text-[#0B0F14] transition-colors hover:bg-[#E5A032]"
            >
              سجّل في البطولة
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href="#upcoming-tournaments"
              className="inline-flex min-h-[52px] items-center justify-center rounded-full border border-white/15 px-7 text-base font-extrabold text-white transition-colors hover:border-white/35 hover:bg-white/10"
            >
              شوف البطولات القادمة
            </a>
          </div>
          </div>
          <div>
          <div className="mt-8 w-full max-w-xl overflow-hidden rounded-2xl lg:mt-0 border border-white/10 bg-[#0B1017]/80 backdrop-blur-sm">
            <div className="flex items-center justify-between gap-3 px-4 pt-3.5">
              <p className="text-xs font-bold leading-relaxed text-[#94A2B3] sm:text-[13px]">
                {primaryTournament
                  ? `${primaryTournament.title} · ${formatArabicDateTime(primaryTournament.dateTimeISO)}`
                  : 'العد التنازلي لأقرب بطولة'}
              </p>
              <Clock className="h-4 w-4 shrink-0 text-[#F5B041]" aria-hidden="true" />
            </div>
            {primaryTournament && (
              <div className="mt-3 grid grid-cols-2 gap-2 px-4">
                <div className="rounded-xl border border-white/8 bg-white/[0.03] px-3 py-2">
                  <div className="text-[10px] font-bold tracking-wide text-[#94A2B3]">الجائزة الكبرى</div>
                  <div className="font-brand text-lg font-extrabold leading-tight text-[#F2F5F9] tabular-nums">
                    {primaryTournament.prizePool.toLocaleString('en-US')}
                    <span className="mr-1 font-sans text-[11px] font-bold text-[#94A2B3]">جنيه</span>
                  </div>
                </div>
                <div className="rounded-xl border border-white/8 bg-white/[0.03] px-3 py-2">
                  <div className="text-[10px] font-bold tracking-wide text-[#94A2B3]">فاضل</div>
                  <div className="font-brand text-lg font-extrabold leading-tight text-[#F5B041] tabular-nums">
                    {primaryTournament.remainingSpots}
                    <span className="mr-1 font-sans text-[11px] font-bold text-[#94A2B3]">مكان</span>
                  </div>
                </div>
              </div>
            )}
            <div className="mt-3 grid grid-cols-3 divide-x divide-x-reverse divide-white/8 border-t border-white/8 text-center">
              {countdownCells.map((cell) => (
                <div key={cell.key} className="px-2 py-3">
                  <div
                    data-testid={`countdown-${cell.key}`}
                    className="font-brand text-2xl font-extrabold leading-none text-white tabular-nums sm:text-3xl"
                  >
                    {loading || countdown.status === 'unscheduled'
                      ? '—'
                      : String(cell.value).padStart(2, '0')}
                  </div>
                  <div className="mt-1.5 text-[11px] font-bold text-[#94A2B3]">{cell.label}</div>
                </div>
              ))}
            </div>
          </div>
          <p className="mt-4 text-[11px] font-bold tracking-wide text-[#94A2B3]">
            {GAME_CATEGORIES.map((g) => g.label).join(' · ')} — الفيوم، مصر
          </p>
          </div>
        </div>
      </div>
    </section>
  );
}
