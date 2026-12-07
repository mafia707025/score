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

interface UpcomingTournamentsSectionProps {
  tournaments: TournamentItem[];
  activeFilter: GameFilter;
  loading: boolean;
  onChangeFilter: (filter: GameFilter) => void;
  onRegisterForTournament: (tournament: TournamentItem) => void;
}

const FILTER_OPTIONS: { id: GameFilter; label: string }[] = [
  { id: 'all', label: 'الكل' },
  ...GAME_CATEGORIES.map((g) => ({ id: g.id as GameFilter, label: g.label })),
];

export function UpcomingTournamentsSection({
  tournaments,
  activeFilter,
  loading,
  onChangeFilter,
  onRegisterForTournament,
}: UpcomingTournamentsSectionProps) {
  const visibleTournaments = filterTournamentsByGame(tournaments, activeFilter);

  return (
    <section
      id="upcoming-tournaments"
      className="rounded-t-[28px] bg-[#F7F8FA] py-12 text-[#0B0D10] sm:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Section Header + Filter Bar */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-extrabold tracking-wide text-[#B87D14]">منافسات الفيوم الرسمية</p>
            <h2 className="font-display mt-1 text-2xl font-extrabold text-[#0B0D10] sm:text-3xl">
              البطولات القادمة
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="تصفية البطولات حسب اللعبة"
            className="flex items-center gap-1.5 overflow-x-auto rounded-xl bg-[#EAECEF] p-1"
          >
            {FILTER_OPTIONS.map((opt) => {
              const isActive = activeFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onChangeFilter(opt.id)}
                  className={`min-h-[44px] rounded-lg px-3.5 py-1.5 text-xs font-extrabold whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'bg-white text-[#0F172A] shadow-[0_1px_2px_rgba(11,13,16,0.10)]'
                      : 'text-[#3C4654] hover:bg-white/70 hover:text-[#0B0D10]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tournament Cards Grid */}
        {loading ? (
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3" aria-busy="true">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-64 rounded-2xl border border-[#E2E6EC] bg-white p-5 animate-pulse"
              />
            ))}
          </div>
        ) : visibleTournaments.length === 0 ? (
          <div
            data-testid="upcoming-tournaments-empty"
            className="mt-8 rounded-2xl border border-[#E2E6EC] bg-white px-6 py-12 text-center"
          >
            <p className="font-display text-lg font-extrabold text-[#0B0D10]">
              {activeFilter === 'all'
                ? 'مفيش بطولات نازلة دلوقتي'
                : `مفيش بطولات ${getGameCategoryLabel(activeFilter)} دلوقتي`}
            </p>
            <p className="mt-2 text-sm text-[#556070]">
              أول ما تنزل البطولات الجديدة هتظهر هنا بكل التفاصيل والجوائز.
            </p>
            {activeFilter !== 'all' && (
              <button
                type="button"
                onClick={() => onChangeFilter('all')}
                className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#F5B041] px-5 py-2.5 text-xs font-extrabold text-[#0B0D10] transition-colors hover:bg-[#E9A231]"
              >
                عرض كل البطولات
              </button>
            )}
          </div>
        ) : (
          <div
            data-testid="upcoming-tournaments-grid"
            className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
          >
            {visibleTournaments.map((item) => {
              const isOpen = item.status === 'open' && item.remainingSpots > 0;
              const unit = getParticipantUnitLabel(item.category);

              return (
                <article
                  key={item.id}
                  data-testid={`tournament-card-${item.id}`}
                  className="flex flex-col justify-between rounded-2xl border border-[#E2E6EC] bg-white p-5 shadow-[0_2px_10px_rgba(11,13,16,0.04)]"
                >
                  <div>
                    {/* Top Meta Row: Sport + Location */}
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <GameCategoryIcon category={item.category} className="h-9 w-9 shrink-0" />
                        <div className="min-w-0">
                          <span className="block text-xs font-extrabold text-[#0F172A]">
                            {getGameCategoryLabel(item.category)}
                          </span>
                          <span className="flex items-center gap-1 text-xs font-semibold text-[#5C6675] truncate">
                            <MapPin className="h-3 w-3 shrink-0 text-[#B87D14]" aria-hidden="true" />
                            <span className="truncate">{item.location}</span>
                          </span>
                        </div>
                      </div>

                      {/* Remaining spots / Status label */}
                      <span
                        className={`shrink-0 text-xs font-extrabold whitespace-nowrap tabular-nums ${
                          isOpen ? 'text-[#B87D14]' : 'text-[#C62828]'
                        }`}
                      >
                        {isOpen
                          ? `فاضل ${item.remainingSpots} مكان`
                          : TOURNAMENT_STATUS_LABELS[item.status]}
                      </span>
                    </div>

                    {/* Title */}
                    <h3 className="font-display mt-2.5 text-xl font-extrabold leading-snug text-[#0B0D10]">
                      {item.title}
                    </h3>

                    {/* Key Metrics: Prize, Date, Players/Teams */}
                    <div className="mt-4 space-y-2.5 border-t border-[#ECEFF4] pt-4 text-sm">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5C6675]">
                          <Trophy className="h-4 w-4 text-[#D48C14]" aria-hidden="true" />
                          <span>الجائزة الكبرى</span>
                        </span>
                        <span className="font-brand text-xl font-extrabold text-[#0B0D10] tabular-nums">
                          {item.prizePool.toLocaleString('en-US')}{' '}
                          <span className="font-sans text-xs font-bold text-[#5C6675]">جنيه</span>
                        </span>
                      </div>

                      {item.dateTimeISO && (
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="inline-flex items-center gap-1.5 font-bold text-[#5C6675]">
                            <Calendar className="h-4 w-4 text-[#94A3B8]" aria-hidden="true" />
                            <span>الميعاد</span>
                          </span>
                          <span className="font-bold text-[#1A212B] tabular-nums text-left">
                            {formatArabicDateTime(item.dateTimeISO)}
                          </span>
                        </div>
                      )}

                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="inline-flex items-center gap-1.5 font-bold text-[#5C6675]">
                          <Users className="h-4 w-4 text-[#94A3B8]" aria-hidden="true" />
                          <span>المشاركين</span>
                        </span>
                        <span className="font-bold text-[#1A212B] tabular-nums">
                          {item.registeredCount} من {item.maxSpots} {unit} · الاشتراك{' '}
                          {item.entryFee} جنيه
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Card Footer Action: سجل الآن + remaining spots */}
                  <div className="mt-5 pt-2">
                    <button
                      type="button"
                      disabled={!isOpen}
                      onClick={() => onRegisterForTournament(item)}
                      className={`flex min-h-[46px] w-full items-center justify-between gap-2 rounded-xl px-4 py-2.5 text-sm font-extrabold transition-colors ${
                        isOpen
                          ? 'bg-[#F5B041] text-[#0B0D10] hover:bg-[#E5A032]'
                          : 'cursor-not-allowed bg-[#EAECEF] text-[#6B7482]'
                      }`}
                    >
                      <span>{isOpen ? 'سجل الآن' : TOURNAMENT_STATUS_LABELS[item.status]}</span>
                      <span className="text-xs font-bold tabular-nums opacity-85">
                        {isOpen ? `متبقي ${item.remainingSpots}` : `${item.maxSpots}/${item.maxSpots}`}
                      </span>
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
