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

  return (
    <section
      id="hero"
      className="hero-dark relative isolate overflow-hidden bg-[#08130E]"
    >
      <div className="absolute inset-0 -z-10" aria-hidden="true">
        <img
          src={BILLIARDS_IMAGES.heroEightBall}
          alt=""
          className="h-full w-full scale-105 object-cover object-center opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050B08] via-[#06100B]/85 to-[#08130E]/30" />
        <div className="absolute inset-0 bg-[radial-gradient(75%_55%_at_50%_0%,rgba(245,176,65,0.20),transparent_70%)]" />
      </div>

      <div className="mx-auto max-w-5xl px-4 pb-12 pt-9 sm:px-6 sm:pb-16 sm:pt-14 lg:pt-20">
        {error && (
          <div
            role="alert"
            className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D9534F]/40 bg-[#1B1214] px-4 py-3 text-sm text-[#F4B4B2]"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#F5B041] px-4 py-2 text-xs font-extrabold text-[#0B0D10]"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>حاول تاني</span>
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F5B041]/35 bg-[#0E1F17]/80 px-3.5 py-1.5 text-xs font-extrabold text-[#F4E7C8]">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#F5B041]" aria-hidden="true" />
            <span>الفيوم، مصر</span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/12 px-3.5 py-1.5 text-xs font-bold text-[#9CB2A5]">
            {loading ? 'بنجهّز البطولات' : `${openCount} بطولة مفتوحة للتسجيل`}
          </span>
        </div>

        <h1 className="mt-6 max-w-3xl font-display text-[clamp(2.5rem,6.6vw,4.4rem)] font-extrabold leading-[1.26] tracking-tight">
          <span className="block">بطولاتك</span>
          <span className="mt-1 block text-[#F5B041]">تبدأ من هنا</span>
        </h1>

        <p className="mt-4 max-w-xl text-base leading-relaxed text-[#C6D4CC] sm:text-lg">
          بلياردو وبلايستيشن في الفيوم، نظام خروج المغلوب، وجوائز كاش حقيقية.
          سجّل في دقيقة وأكّد حجزك على واتساب.
        </p>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
          <a
            href="#register"
            className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-2xl bg-[#F5B041] px-7 text-base font-extrabold text-[#0B0D10] transition-colors hover:bg-[#E5A032]"
          >
            سجّل في البطولة
            <ArrowDown className="h-4 w-4" aria-hidden="true" />
          </a>
          <a
            href="#upcoming-tournaments"
            className="inline-flex min-h-[54px] items-center justify-center rounded-2xl border border-white/15 px-7 text-base font-extrabold text-white transition-colors hover:border-white/35 hover:bg-white/15"
          >
            شوف البطولات القادمة
          </a>
        </div>

        <div className="mt-9 max-w-lg rounded-2xl border border-white/12 bg-[#0A1510]/85 p-4 backdrop-blur-sm sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-bold leading-relaxed text-[#9CB2A5] sm:text-sm">
              {primaryTournament
                ? `${primaryTournament.title} · ${formatArabicDateTime(primaryTournament.dateTimeISO)}`
                : 'العد التنازلي لأقرب بطولة'}
            </p>
            <Clock className="h-4 w-4 shrink-0 text-[#F5B041]" aria-hidden="true" />
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            {[
              { key: 'days', label: 'يوم', value: countdown.days },
              { key: 'hours', label: 'ساعة', value: countdown.hours },
              { key: 'minutes', label: 'دقيقة', value: countdown.minutes },
            ].map((cell) => (
              <div key={cell.key} className="rounded-xl bg-[#0F1F18] py-2.5">
                <div
                  data-testid={`countdown-${cell.key}`}
                  className="font-brand text-2xl font-extrabold leading-none text-white tabular-nums sm:text-3xl"
                >
                  {loading || countdown.status === 'unscheduled'
                    ? '—'
                    : String(cell.value).padStart(2, '0')}
                </div>
                <div className="mt-1.5 text-xs font-bold text-[#98A3B3]">{cell.label}</div>
              </div>
            ))}
          </div>
        </div>

        <p className="mt-5 text-xs font-bold text-[#7E8A9B]">
          {GAME_CATEGORIES.map((g) => g.label).join(' · ')} — الفيوم، مصر
        </p>
      </div>
    </section>
  );
}
