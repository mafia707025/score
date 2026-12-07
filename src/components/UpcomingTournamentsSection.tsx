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
      className="rounded-t-[28px] bg-[#0E141B] py-12 text-[#F2F5F9] sm:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Section Header + Filter Bar */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-extrabold tracking-wide text-[#F5B041]">منافسات الفيوم الرسمية</p>
            <h2 className="font-display mt-1 text-2xl font-extrabold text-[#F2F5F9] sm:text-3xl">
              البطولات القادمة
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="تصفية البطولات حسب اللعبة"
            className="flex items-center gap-1.5 overflow-x-auto rounded-xl bg-[#1A2230] p-1"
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
                      ? 'bg-[#11161E] text-[#F2F5F9] shadow-[0_1px_2px_rgba(11,13,16,0.10)]'
                      : 'text-[#94A2B3] hover:bg-white/70 hover:text-[#F2F5F9]'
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
                className="h-64 rounded-2xl border border-[#222C3A] bg-[#11161E] p-5 animate-pulse"
              />
            ))}
          </div>
        ) : visibleTournaments.length === 0 ? (
          <div
            data-testid="upcoming-tournaments-empty"
            className="mt-8 rounded-2xl border border-[#222C3A] bg-[#11161E] px-6 py-12 text-center"
          >
            <p className="font-display text-lg font-extrabold text-[#F2F5F9]">
              {activeFilter === 'all'
                ? 'مفيش بطولات نازلة دلوقتي'
                : `مفيش بطولات ${getGameCategoryLabel(activeFilter)} دلوقتي`}
            </p>
            <p className="mt-2 text-sm text-[#94A2B3]">
              أول ما تنزل البطولات الجديدة هتظهر هنا بكل التفاصيل والجوائز.
            </p>
            {activeFilter !== 'all' && (
              <button
                type="button"
                onClick={() => onChangeFilter('all')}
                className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#F5B041] px-5 py-2.5 text-xs font-extrabold text-[#0B0F14] transition-colors hover:bg-[#E9A231]"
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
                  className="flex flex-col justify-between rounded-[20px] border border-[#222C3A] bg-[#11161E] p-5 transition-colors hover:border-[#F5B041]/35"
                >
                  <div>
                    {/* Top Meta Row: Sport + Location */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 flex-1 items-center gap-2.5">
                        <GameCategoryIcon category={item.category} className="h-9 w-9 shrink-0" />
                        <div className="min-w-0">
                          <span className="inline-flex items-center rounded-full border border-[#F5B041]/30 px-2 py-0.5 text-[10px] font-extrabold tracking-wide text-[#F5B041]">
                            {getGameCategoryLabel(item.category)}
                          </span>
                          <span className="flex items-center gap-1 text-xs font-semibold text-[#94A2B3] truncate">
                            <MapPin className="h-3 w-3 shrink-0 text-[#F5B041]" aria-hidden="true" />
                            <span className="truncate">{item.location}</span>
                          </span>
                        </div>
                      </div>

                      {/* Remaining spots / Status label */}
                      <span
                        className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-extrabold tabular-nums ${
                          isOpen ? 'bg-[#F5B041]/12 text-[#F5B041]' : 'bg-[#EF6B6B]/12 text-[#EF6B6B]'
                        }`}
                      >
                        {isOpen
                          ? `فاضل ${item.remainingSpots} مكان`
                          : TOURNAMENT_STATUS_LABELS[item.status]}
                      </span>
                    </div>

                    {/* Title */}
                    <h3 className="font-display mt-3 text-[22px] font-extrabold leading-snug tracking-[-0.01em] text-[#F2F5F9]">
                      {item.title}
                    </h3>

                    {/* Key Metrics: Prize, Date, Players/Teams */}
                    <div className="mt-4 space-y-2.5 border-t border-[#222C3A] pt-4 text-sm">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#94A2B3]">
                          <Trophy className="h-4 w-4 text-[#F5B041]" aria-hidden="true" />
                          <span>الجائزة الكبرى</span>
                        </span>
                        <span className="font-brand text-xl font-extrabold text-[#F2F5F9] tabular-nums">
                          {item.prizePool.toLocaleString('en-US')}{' '}
                          <span className="font-sans text-xs font-bold text-[#94A2B3]">جنيه</span>
                        </span>
                      </div>

                      {item.dateTimeISO && (
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="inline-flex items-center gap-1.5 font-bold text-[#94A2B3]">
                            <Calendar className="h-4 w-4 text-[#94A2B3]" aria-hidden="true" />
                            <span>الميعاد</span>
                          </span>
                          <span className="font-bold text-[#F2F5F9] tabular-nums text-left">
                            {formatArabicDateTime(item.dateTimeISO)}
                          </span>
                        </div>
                      )}

                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="inline-flex items-center gap-1.5 font-bold text-[#94A2B3]">
                          <Users className="h-4 w-4 text-[#94A2B3]" aria-hidden="true" />
                          <span>المشاركين</span>
                        </span>
                        <span className="font-bold text-[#F2F5F9] tabular-nums">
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
                      className={`flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-extrabold transition-colors ${
                        isOpen
                          ? 'bg-[#F5B041] text-[#0B0F14] hover:bg-[#E5A032]'
                          : 'cursor-not-allowed bg-[#1A2230] text-[#94A2B3]'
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
