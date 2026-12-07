import { useEffect, useState } from 'react';
import { ArrowDown, Clock, MapPin, RefreshCw } from 'lucide-react';
import { GAME_CATEGORIES } from '../data/constants';
import type { GameCategory, GameFilter, TournamentItem } from '../types';
import {
  calculateTournamentCountdown,
  formatArabicDateTime,
  type TournamentCountdown,
} from '../utils/championshipLogic';
import { GameCategoryIcon } from './GameIcons';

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
  activeFilter,
  loading,
  error,
  onSelectGameCard,
  onExploreTournaments,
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

  const countForCategory = (cat: GameCategory) =>
    tournaments.filter((t) => t.category === cat).length;

  return (
    <section
      id="hero"
      className="hero-dark relative overflow-hidden bg-gradient-to-b from-[#0E281B] via-[#0C1C14] to-[#0B0D10] text-white"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(60%_100%_at_50%_0%,rgba(245,176,65,0.18),transparent_70%)]" aria-hidden="true" />
      <div className="relative mx-auto max-w-4xl px-4 pt-6 pb-12 sm:px-6 sm:pt-10 sm:pb-16 lg:max-w-6xl lg:pt-14 lg:pb-20">
        {error && (
          <div
            role="alert"
            className="mb-6 flex flex-wrap items-center justify-between gap-4 border border-[#D9534F]/40 bg-[#1B1214] px-5 py-4 text-sm text-[#F4B4B2]"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[2px] bg-[#F5B041] px-4 py-2 text-xs font-extrabold text-[#0B0D10]"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>حاول تاني</span>
            </button>
          </div>
        )}

        {/* Location Pill directly under Top Bar */}
        <div className="flex justify-center">
          <div
            data-testid="location-pill"
            className="inline-flex items-center gap-2 rounded-full border border-[#F5B041]/35 bg-[#123322] px-4 py-1.5 text-xs font-extrabold text-[#F4E7C8]"
          >
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#F5B041]" aria-hidden="true" />
            <span>الفيوم، مصر</span>
          </div>
        </div>

        {/* Centered Editorial Headline + Intro Copy */}
        <div className="mt-6 text-center">
          <h1 className="font-display text-[clamp(2.35rem,5vw,4.25rem)] font-extrabold leading-[1.12] text-white [text-wrap:balance]">
            بطولاتك تبدأ من هنا
          </h1>
          <p className="mx-auto mt-3.5 max-w-xl text-sm leading-relaxed text-[#C6D4CC] sm:text-base">
            اشترك في أقوى بطولات الفيوم في البلياردو والبلايستيشن، نافس بنظام خروج
            المغلوب واكسب جوائز كاش حقيقية.
          </p>
          <ul className="mx-auto mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-bold text-[#9CB2A5] sm:text-sm">
            <li className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#F5B041]" aria-hidden="true" />
              تسجيل أونلاين في دقيقة
            </li>
            <li className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#F5B041]" aria-hidden="true" />
              تأكيد الحجز على واتساب
            </li>
            <li className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#F5B041]" aria-hidden="true" />
              جوائز كاش
            </li>
          </ul>
        </div>

        {/* Two Game Category Filter Cards in ONE Row */}
        <div
          role="group"
          aria-label="اختار نوع اللعبة لتصفية البطولات"
          className="mx-auto mt-8 grid max-w-xl grid-cols-2 gap-3 sm:gap-5"
        >
          {GAME_CATEGORIES.map((game) => {
            const isSelected = activeFilter === game.id;
            const count = countForCategory(game.id);

            return (
              <button
                key={game.id}
                type="button"
                data-testid={`hero-game-card-${game.id}`}
                aria-pressed={isSelected}
                onClick={() => onSelectGameCard(game.id)}
                className={`group flex min-h-[126px] flex-col items-center justify-center gap-2.5 rounded-2xl border px-2.5 py-4 text-center transition-colors sm:min-h-[148px] sm:px-5 sm:py-5 ${
                  isSelected
                    ? 'border-[#F5B041] bg-[#153D29] text-white'
                    : 'border-white/12 bg-[#112319] text-[#E6EFE9] hover:border-[#F5B041]/60 hover:bg-[#152E21]'
                }`}
              >
                <div className="flex h-12 w-12 items-center justify-center sm:h-14 sm:w-14">
                  <GameCategoryIcon category={game.id} className="h-11 w-11 sm:h-13 sm:w-13" />
                </div>
                <span className="font-display text-sm font-extrabold sm:text-lg whitespace-nowrap">
                  {game.label}
                </span>
                <span
                  className={`text-[11px] font-bold tabular-nums ${
                    isSelected ? 'text-[#F5B041]' : 'text-[#9CB2A5]'
                  }`}
                >
                  {loading ? '...' : count === 0 ? 'قريباً' : `${count} بطولة`}
                </span>
              </button>
            );
          })}
        </div>

        {/* Big Gold Primary CTA */}
        <div className="mt-7 flex justify-center">
          <button
            type="button"
            data-testid="explore-tournaments-cta"
            onClick={onExploreTournaments}
            className="inline-flex min-h-[54px] w-full max-w-md items-center justify-center gap-2.5 rounded-xl bg-[#F5B041] px-8 py-3.5 text-base font-extrabold text-[#0B0D10] transition-colors hover:bg-[#E5A032] sm:text-lg"
          >
            <span>استكشف البطولات</span>
            <ArrowDown className="h-5 w-5 shrink-0" aria-hidden="true" />
          </button>
        </div>

        {/* Live Countdown Strip — Days, Hours, Minutes until next tournament */}
        <div
          data-testid="live-countdown"
          className="mt-8 rounded-2xl border border-[#1E5E40]/60 bg-[#0D1611] px-4 py-4 sm:px-6"
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#1E5E40] bg-[#123C29] text-[#F5B041]">
                <Clock className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-extrabold tracking-wide text-[#B87D14]">
                  {primaryTournament
                    ? `العد التنازلي — ${primaryTournament.title}`
                    : 'العد التنازلي لأقرب بطولة'}
                </p>
                <p className="mt-0.5 text-xs font-bold text-[#E6EFE9] sm:text-sm">
                  {loading
                    ? 'جاري تحميل الميعاد...'
                    : countdown.status === 'upcoming' && primaryTournament?.dateTimeISO
                      ? formatArabicDateTime(primaryTournament.dateTimeISO)
                      : countdown.status === 'started'
                        ? 'البطولة بدأت دلوقتي'
                        : 'مستنيين تحديد ميعاد البطولة الجاية'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 overflow-hidden rounded-xl border border-white/10 bg-[#0B0D10] sm:min-w-[280px]">
              <div className="border-l border-white/10 px-3.5 py-2.5 text-center">
                <div
                  data-testid="countdown-days"
                  className="font-brand text-3xl font-extrabold leading-none text-white tabular-nums"
                >
                  {loading || countdown.status === 'unscheduled'
                    ? '—'
                    : String(countdown.days).padStart(2, '0')}
                </div>
                <div className="mt-1 text-[11px] font-bold text-[#98A3B3]">يوم</div>
              </div>
              <div className="border-l border-white/10 px-3.5 py-2.5 text-center">
                <div
                  data-testid="countdown-hours"
                  className="font-brand text-3xl font-extrabold leading-none text-white tabular-nums"
                >
                  {loading || countdown.status === 'unscheduled'
                    ? '—'
                    : String(countdown.hours).padStart(2, '0')}
                </div>
                <div className="mt-1 text-[11px] font-bold text-[#98A3B3]">ساعة</div>
              </div>
              <div className="px-3.5 py-2.5 text-center">
                <div
                  data-testid="countdown-minutes"
                  className="font-brand text-3xl font-extrabold leading-none text-white tabular-nums"
                >
                  {loading || countdown.status === 'unscheduled'
                    ? '—'
                    : String(countdown.minutes).padStart(2, '0')}
                </div>
                <div className="mt-1 text-[11px] font-bold text-[#98A3B3]">دقيقة</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
