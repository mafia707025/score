import { Calendar, Clock, Hash } from 'lucide-react';
import type { TournamentMatch } from '../types';
import {
  filterTodaysMatches,
  formatArabicDate,
  formatArabicTimeOnly,
  getLocalDateKey,
  getRoundLabel,
} from '../utils/championshipLogic';

interface TodaysMatchesSectionProps {
  matches: TournamentMatch[];
  loading: boolean;
}

export function TodaysMatchesSection({ matches, loading }: TodaysMatchesSectionProps) {
  const today = new Date();
  const todayLabel = formatArabicDate(getLocalDateKey(today));
  const todaysMatches = filterTodaysMatches(matches, today);

  return (
    <section
      id="today-matches"
      className="border-b border-white/10 bg-[#0E1116] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-extrabold tracking-wide text-[#F5B041]">المواجهات اليومية</p>
            <h2 className="font-display mt-1 text-2xl font-extrabold text-white sm:text-3xl">
              مباريات النهاردة
            </h2>
          </div>

          <div className="flex items-center gap-3 text-xs font-semibold text-[#94A2B3] tabular-nums">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-[#F5B041]" aria-hidden="true" />
              <span>{todayLabel}</span>
            </span>
            <span className="text-white/25" aria-hidden="true">
              /
            </span>
            <span className="text-white">{todaysMatches.length} مباراة</span>
          </div>
        </div>

        {loading ? (
          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2" aria-busy="true">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="h-32 rounded-[20px] border border-white/10 bg-[#11161E] p-5 animate-pulse"
              />
            ))}
          </div>
        ) : todaysMatches.length === 0 ? (
          <div
            data-testid="today-matches-empty"
            className="mt-8 rounded-[20px] border border-white/10 bg-[#11161E] px-6 py-12 text-center"
          >
            <p className="font-display text-lg font-bold text-white">
              مفيش مباريات مجدولة النهاردة ({todayLabel})
            </p>
            <p className="mt-2 text-sm text-[#94A2B3]">
              أول ما تنزل مواعيد ماتشات النهاردة وأرقام الطاولات هتظهر هنا على طول.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
            {todaysMatches.map((match) => (
              <article
                key={match.id}
                data-testid={`today-match-${match.id}`}
                className="rounded-[20px] border border-white/10 bg-[#11161E] p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3 text-xs font-bold">
                  <span className="inline-flex items-center rounded-full border border-[#F5B041]/30 px-2.5 py-1 text-[10px] font-extrabold tracking-wide text-[#F5B041]">{getRoundLabel(match.round)}</span>
                  <div className="flex items-center gap-4 text-[#94A2B3] tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-[#F5B041]" aria-hidden="true" />
                      <span>{formatArabicTimeOnly(match.scheduledAtISO)}</span>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Hash className="h-3.5 w-3.5 text-[#F5B041]" aria-hidden="true" />
                      <span>
                        {match.tableNumber ? `طاولة ${match.tableNumber}` : 'طاولة لسه هتتحدد'}
                      </span>
                    </span>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                  <div className="text-right">
                    <div
                      className={`font-display text-base font-bold ${
                        match.winnerName && match.winnerName === match.player1Name
                          ? 'text-[#F5B041]'
                          : 'text-white'
                      }`}
                    >
                      {match.player1Name || 'مستني القرعة'}
                    </div>
                  </div>

                  <div className="rounded-full border border-[#F5B041]/25 bg-[#F5B041]/[0.07] px-3 py-1 text-xs font-extrabold text-[#F5B041] tabular-nums">
                    {match.score1 !== null && match.score2 !== null
                      ? `${match.score1} - ${match.score2}`
                      : 'ضد'}
                  </div>

                  <div className="text-left">
                    <div
                      className={`font-display text-base font-bold ${
                        match.winnerName && match.winnerName === match.player2Name
                          ? 'text-[#F5B041]'
                          : 'text-white'
                      }`}
                    >
                      {match.player2Name || 'مستني القرعة'}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
