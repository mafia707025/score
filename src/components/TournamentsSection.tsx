import { Calendar, MapPin, Trophy, Users } from 'lucide-react';
import { GAME_CATEGORIES, TOURNAMENT_STATUS_LABELS } from '../data/constants';
import type { GameFilter, TournamentItem } from '../types';
import {
  filterTournamentsByGame,
  formatArabicDateTime,
  getGameCategoryLabel,
  getParticipantUnitLabel,
} from '../utils/championshipLogic';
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
    <section id="tournaments" className="scroll-mt-20 py-10 sm:py-14">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-extrabold tracking-wide text-[#A86F0C]">البطولات المتاحة</p>
            <h2 className="font-display mt-1 text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
              اختار بطولتك
            </h2>
          </div>

          <div role="tablist" aria-label="تصفية البطولات" className="flex items-center gap-1 rounded-full border border-[#E3E9F1] bg-white p-1">
            {FILTER_OPTIONS.map((opt) => {
              const isActive = activeFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onChangeFilter(opt.id)}
                  className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-full px-3.5 text-xs font-extrabold transition-colors ${
                    isActive ? 'bg-[#F5B041] text-[#0F172A]' : 'text-[#5C6B7F] hover:bg-[#EEF2F7]'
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
            <p className="font-display text-lg font-extrabold text-[#0F172A]">{error}</p>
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
            <p className="font-display text-lg font-extrabold text-[#0F172A]">
              {activeFilter === 'all'
                ? 'مفيش بطولات نازلة دلوقتي'
                : `مفيش بطولات ${getGameCategoryLabel(activeFilter)} دلوقتي`}
            </p>
            <p className="mt-2 text-sm text-[#5C6B7F]">أول ما تنزل بطولة جديدة هتظهر هنا بكل تفاصيلها.</p>
          </div>
        ) : (
          <div data-testid="tournaments-grid" className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            {visible.map((item) => {
              const isOpen = item.status === 'open' && (spotsKnown ? item.remainingSpots > 0 : true);
              const unit = getParticipantUnitLabel(item.category);

              return (
                <article
                  key={item.id}
                  data-testid={`tournament-card-${item.id}`}
                  className="card flex flex-col justify-between p-5 transition-shadow hover:shadow-[0_6px_20px_rgba(15,23,42,0.07)]"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 flex-1 items-center gap-2.5">
                        <GameCategoryIcon category={item.category} className="h-9 w-9 shrink-0" />
                        <div className="min-w-0">
                          <span className="pill-gold">{getGameCategoryLabel(item.category)}</span>
                          <span className="mt-1 flex items-center gap-1 truncate text-xs font-semibold text-[#5C6B7F]">
                            <MapPin className="h-3 w-3 shrink-0 text-[#F5B041]" aria-hidden="true" />
                            <span className="truncate">{item.location}</span>
                          </span>
                        </div>
                      </div>
                      <span
                        className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-extrabold tabular-nums ${
                          isOpen ? 'bg-[rgba(245,176,65,0.14)] text-[#A86F0C]' : 'bg-[#EEF2F7] text-[#5C6B7F]'
                        }`}
                      >
                        {isOpen && spotsKnown
                          ? `فاضل ${item.remainingSpots} مكان`
                          : TOURNAMENT_STATUS_LABELS[item.status]}
                      </span>
                    </div>

                    <h3 className="font-display mt-3 text-[21px] font-extrabold leading-snug text-[#0F172A]">
                      {item.title}
                    </h3>

                    <div className="mt-3 space-y-2 border-t border-[#E3E9F1] pt-3 text-sm">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5C6B7F]">
                          <Trophy className="h-4 w-4 text-[#F5B041]" aria-hidden="true" />
                          <span>الجائزة</span>
                        </span>
                        <span className="font-brand text-xl font-extrabold tabular-nums text-[#0F172A]">
                          {item.prizePool.toLocaleString('en-US')}
                          <span className="font-sans text-xs font-bold text-[#5C6B7F]"> جنيه</span>
                        </span>
                      </div>

                      {item.dateTimeISO && (
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="inline-flex items-center gap-1.5 font-bold text-[#5C6B7F]">
                            <Calendar className="h-4 w-4 text-[#5C6B7F]" aria-hidden="true" />
                            <span>الميعاد</span>
                          </span>
                          <span className="text-left font-bold tabular-nums text-[#0F172A]">
                            {formatArabicDateTime(item.dateTimeISO)}
                          </span>
                        </div>
                      )}

                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="inline-flex items-center gap-1.5 font-bold text-[#5C6B7F]">
                          <Users className="h-4 w-4 text-[#5C6B7F]" aria-hidden="true" />
                          <span>المشاركين</span>
                        </span>
                        <span className="font-bold tabular-nums text-[#0F172A]">
                          {spotsKnown
                            ? `${item.registeredCount} من ${item.maxSpots} ${unit}`
                            : `حتى ${item.maxSpots} ${unit}`}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3">
                    <span className="text-xs font-bold text-[#5C6B7F] tabular-nums">
                      الاشتراك <strong className="text-[#0F172A]">{item.entryFee} جنيه</strong>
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
