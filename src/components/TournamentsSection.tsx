import { useEffect, useState, type CSSProperties } from 'react';
import { Calendar, Trophy, Users, Wifi } from 'lucide-react';
import { GAME_CATEGORIES, TOURNAMENT_STATUS_LABELS } from '../data/constants';
import type { GameFilter, TournamentItem } from '../types';
import {
  calculateTournamentCountdown,
  filterTournamentsByGame,
  formatArabicDateTime,
  getGameCategoryLabel,
  getParticipantUnitLabel,
} from '../utils/championshipLogic';
import { formatCoins } from '../utils/coins';
import { GameCategoryIcon } from './GameIcons';

interface TournamentsSectionProps {
  tournaments: TournamentItem[];
  activeFilter: GameFilter;
  loading: boolean;
  spotsKnown: boolean;
  error: string | null;
  onChangeFilter: (filter: GameFilter) => void;
  onBookTournament: (tournament: TournamentItem) => void;
  onRetry: () => void;
}

const FILTER_OPTIONS: { id: GameFilter; label: string }[] = [
  { id: 'all', label: 'الكل' },
  ...GAME_CATEGORIES.map((g) => ({ id: g.id as GameFilter, label: g.label })),
];

function Countdown({ dateTimeISO }: { dateTimeISO: string | null }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);
  const cd = calculateTournamentCountdown(dateTimeISO, now);
  if (cd.status !== 'upcoming') return null;
  const parts: string[] = [];
  if (cd.days > 0) parts.push(`${cd.days} يوم`);
  if (cd.hours > 0) parts.push(`${cd.hours} ساعة`);
  parts.push(`${cd.minutes} دقيقة`);
  return (
    <span className="pill-gold tabular-nums">
      بتبدأ بعد {parts.join(' و')}
    </span>
  );
}

export function TournamentsSection({
  tournaments,
  activeFilter,
  loading,
  spotsKnown,
  error,
  onChangeFilter,
  onBookTournament,
  onRetry,
}: TournamentsSectionProps) {
  const visible = filterTournamentsByGame(tournaments, activeFilter);

  return (
    <section id="tournaments" className="scroll-mt-[104px] py-10 sm:py-14">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow text-xs font-extrabold tracking-wide text-gold-dark">بطولات أونلاين</p>
            <h2 className="font-display mt-1 text-2xl font-extrabold text-ink sm:text-3xl">
              اختار بطولتك
            </h2>
            <p className="mt-1 text-sm text-muted">
              العب من موبايلك — فيفا موبايل وبلياردو موبايل، من غير ما تنزل من البيت.
            </p>
          </div>

          <div role="tablist" aria-label="تصفية البطولات" className="no-scrollbar flex max-w-full items-center gap-1 overflow-x-auto rounded-full border border-hairline bg-surface p-1">
            {FILTER_OPTIONS.map((opt) => {
              const isActive = activeFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onChangeFilter(opt.id)}
                  className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-full px-3 text-xs font-extrabold transition-all active:scale-95 sm:px-3.5 ${
                    isActive ? 'bg-gold text-gold-ink' : 'text-muted hover:bg-surface-2'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {error ? (
          <div data-testid="tournaments-error" className="card mt-6 px-6 py-10 text-center">
            <p className="font-display text-lg font-extrabold text-ink">{error}</p>
            <button type="button" onClick={onRetry} className="btn-gold mt-4 px-5 text-sm">
              حاول تاني
            </button>
          </div>
        ) : loading ? (
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2" aria-busy="true">
            {[1, 2].map((i) => (
              <div key={i} className="card h-56 animate-pulse" />
            ))}
          </div>
        ) : visible.length === 0 ? (
          <div data-testid="tournaments-empty" className="card mt-6 px-6 py-12 text-center">
            <p className="font-display text-lg font-extrabold text-ink">
              {activeFilter === 'all'
                ? 'مفيش بطولات نازلة دلوقتي'
                : `مفيش بطولات ${getGameCategoryLabel(activeFilter)} دلوقتي`}
            </p>
            <p className="mt-2 text-sm text-muted">أول ما تنزل بطولة جديدة هتظهر هنا بكل تفاصيلها.</p>
          </div>
        ) : (
          <div data-testid="tournaments-grid" className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            {visible.map((item, idx) => {
              const isOpen = item.status === 'open' && (spotsKnown ? item.remainingSpots > 0 : true);
              const unit = getParticipantUnitLabel(item.category);
              const filledPct = item.maxSpots > 0
                ? Math.min(100, Math.round((item.registeredCount / item.maxSpots) * 100))
                : 0;

              return (
                <article
                  key={item.id}
                  data-testid={`tournament-card-${item.id}`}
                  style={{ '--i': idx } as CSSProperties}
                  className="card card-hover card-in flex flex-col justify-between overflow-hidden p-5"
                >
                  <div aria-hidden="true" className="-mx-5 -mt-5 mb-4 h-1.5 rounded-t-[20px] bg-gradient-to-l from-gold via-gold/50 to-transparent" />
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 flex-1 items-center gap-2.5">
                        <GameCategoryIcon category={item.category} className="h-9 w-9 shrink-0" />
                        <div className="min-w-0">
                          <span className="pill-gold">{getGameCategoryLabel(item.category)}</span>
                          <span className="mt-1 flex items-center gap-1 text-xs font-extrabold text-success">
                            <Wifi className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            أونلاين
                          </span>
                        </div>
                      </div>
                      <span
                        className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-extrabold tabular-nums ${
                          isOpen ? 'bg-gold/15 text-gold-dark' : 'bg-surface-2 text-muted'
                        }`}
                      >
                        {isOpen && spotsKnown
                          ? `فاضل ${item.remainingSpots} مكان`
                          : TOURNAMENT_STATUS_LABELS[item.status]}
                      </span>
                    </div>

                    <h3 className="font-display mt-3 text-[21px] font-extrabold leading-snug text-ink">
                      {item.title}
                    </h3>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <Countdown dateTimeISO={item.dateTimeISO || null} />
                    </div>

                    <div className="mt-3 space-y-2 border-t border-hairline pt-3 text-sm">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-muted">
                          <Trophy className="h-4 w-4 text-gold" aria-hidden="true" />
                          <span>الجائزة</span>
                        </span>
                        <span className="font-brand text-xl font-extrabold tabular-nums text-ink">
                          {formatCoins(item.prizePool)}
                        </span>
                      </div>

                      {item.dateTimeISO && (
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="inline-flex items-center gap-1.5 font-bold text-muted">
                            <Calendar className="h-4 w-4 text-muted" aria-hidden="true" />
                            <span>الميعاد</span>
                          </span>
                          <span className="text-left font-bold tabular-nums text-ink">
                            {formatArabicDateTime(item.dateTimeISO)}
                          </span>
                        </div>
                      )}

                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="inline-flex items-center gap-1.5 font-bold text-muted">
                            <Users className="h-4 w-4 text-muted" aria-hidden="true" />
                            <span>المشاركين</span>
                          </span>
                          <span className="font-bold tabular-nums text-ink">
                            {spotsKnown
                              ? `${item.registeredCount} من ${item.maxSpots} ${unit}`
                              : `حتى ${item.maxSpots} ${unit}`}
                          </span>
                        </div>
                        {spotsKnown && (
                          <div
                            className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface-2"
                            role="progressbar"
                            aria-valuenow={filledPct}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-label="الأماكن المحجوزة"
                          >
                            <div
                              className="h-full rounded-full bg-gold transition-all"
                              style={{ width: `${filledPct}%` }}
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3">
                    <span className="text-xs font-bold text-muted tabular-nums">
                      الاشتراك <strong className="text-ink">{formatCoins(item.entryFee)}</strong>
                    </span>
                    <button
                      type="button"
                      disabled={!isOpen}
                      onClick={() => onBookTournament(item)}
                      className="btn-gold min-h-[44px] px-4 text-xs"
                    >
                      {isOpen ? 'احجز مكانك' : TOURNAMENT_STATUS_LABELS[item.status]}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
