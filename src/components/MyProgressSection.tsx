import { useMemo } from 'react';
import { CalendarClock, Hash, LogIn, Trophy } from 'lucide-react';
import type { User as SupabaseUser } from '@supabase/supabase-js';
import type { MyProfile } from '../lib/playerApi';
import type { TournamentMatch } from '../types';
import { formatArabicDateTime, getRoundLabel } from '../utils/championshipLogic';

interface MyProgressSectionProps {
  user: SupabaseUser | null;
  profile: MyProfile | null;
  matches: TournamentMatch[];
  loading: boolean;
  onSignIn: () => void;
}

function normalizeName(value: string | null | undefined): string {
  return (value ?? '').replace(/\s+/g, ' ').trim();
}

export function MyProgressSection({ user, profile, matches, loading, onSignIn }: MyProgressSectionProps) {
  const myName = normalizeName(profile?.fullName);

  const myMatches = useMemo(() => {
    if (!myName) return [];
    return matches
      .filter(
        (m) => normalizeName(m.player1Name) === myName || normalizeName(m.player2Name) === myName,
      )
      .sort((a, b) => {
        if (a.round !== b.round) return b.round - a.round;
        return a.matchNumber - b.matchNumber;
      });
  }, [matches, myName]);

  const nextMatch = useMemo(
    () => myMatches.find((m) => m.status !== 'completed') ?? null,
    [myMatches],
  );

  const played = myMatches.filter((m) => m.status === 'completed');
  const wins = played.filter((m) => normalizeName(m.winnerName) === myName).length;

  return (
    <section id="progress" className="scroll-mt-20 py-10 sm:py-14">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <p className="text-xs font-extrabold tracking-wide text-[#A86F0C]">تقدمك</p>
        <h2 className="font-display mt-1 text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
          تقدمك في البطولة
        </h2>

        {!user ? (
          <div className="card mt-6 flex flex-col items-start gap-3 p-5 sm:p-6">
            <p className="inline-flex items-center gap-2 text-sm font-bold text-[#0F172A]">
              <LogIn className="h-4 w-4 text-[#F5B041]" aria-hidden="true" />
              سجّل دخول عشان تشوف ماتشاتك ومكانك في القرعة.
            </p>
            <button type="button" onClick={onSignIn} className="btn-gold px-5 text-sm">
              سجّل دخول
            </button>
          </div>
        ) : loading ? (
          <div className="card mt-6 h-40 animate-pulse" aria-busy="true" />
        ) : myMatches.length === 0 ? (
          <div className="card mt-6 px-6 py-10 text-center">
            <p className="font-display text-lg font-extrabold text-[#0F172A]">
              مفيش ماتشات ليك لسه
            </p>
            <p className="mt-2 text-sm text-[#5C6B7F]">
              أول ما تحجز في بطولة وتنزل القرعة، ماتشاتك ومكانك هيظهروا هنا.
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            <div className="card grid grid-cols-3 divide-x divide-[#E3E9F1] p-4 text-center" dir="ltr">
              <div>
                <p className="font-brand text-2xl font-extrabold leading-none tabular-nums text-[#0F172A]">{myMatches.length}</p>
                <p className="mt-1.5 text-[11px] font-bold text-[#5C6B7F]">ماتشات</p>
              </div>
              <div>
                <p className="font-brand text-2xl font-extrabold leading-none tabular-nums text-[#1F8A5B]">{wins}</p>
                <p className="mt-1.5 text-[11px] font-bold text-[#5C6B7F]">فوز</p>
              </div>
              <div>
                <p className="font-display text-base font-extrabold leading-tight text-[#0F172A]">
                  {getRoundLabel(myMatches[0].round)}
                </p>
                <p className="mt-1.5 text-[11px] font-bold text-[#5C6B7F]">آخر دور وصلته</p>
              </div>
            </div>

            {nextMatch && (
              <div className="card border-[rgba(245,176,65,0.5)] p-5">
                <p className="text-xs font-extrabold text-[#A86F0C]">ماتشك الجاي</p>
                <p className="font-display mt-1 text-lg font-extrabold text-[#0F172A]">
                  {normalizeName(nextMatch.player1Name) === myName
                    ? nextMatch.player2Name ?? 'مستني المتأهل'
                    : nextMatch.player1Name ?? 'مستني المتأهل'}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-bold text-[#5C6B7F] tabular-nums">
                  <span className="inline-flex items-center gap-1">
                    <CalendarClock className="h-3.5 w-3.5 text-[#F5B041]" aria-hidden="true" />
                    {formatArabicDateTime(nextMatch.scheduledAtISO)}
                  </span>
                  {nextMatch.tableNumber && (
                    <span className="inline-flex items-center gap-1">
                      <Hash className="h-3.5 w-3.5 text-[#F5B041]" aria-hidden="true" />
                      طاولة {nextMatch.tableNumber}
                    </span>
                  )}
                  <span className="pill-gold">{getRoundLabel(nextMatch.round)}</span>
                </div>
              </div>
            )}

            <ul className="space-y-3">
              {myMatches.map((match) => {
                const isHome = normalizeName(match.player1Name) === myName;
                const opponent = isHome ? match.player2Name : match.player1Name;
                const myScore = isHome ? match.score1 : match.score2;
                const theirScore = isHome ? match.score2 : match.score1;
                const won = normalizeName(match.winnerName) === myName;

                return (
                  <li key={match.id} className="card flex items-center justify-between gap-3 p-4">
                    <div className="min-w-0">
                      <span className="pill-gold">{getRoundLabel(match.round)}</span>
                      <p className="mt-1.5 truncate text-sm font-bold text-[#0F172A]">
                        ضد {opponent ?? 'مستني المتأهل'}
                      </p>
                      <p className="text-[11px] font-semibold text-[#5C6B7F] tabular-nums">
                        {formatArabicDateTime(match.scheduledAtISO)}
                      </p>
                    </div>
                    {match.status === 'completed' ? (
                      <span
                        className={`shrink-0 rounded-full px-3 py-1 text-xs font-extrabold tabular-nums ${
                          won ? 'bg-[#E9F7F0] text-[#1F8A5B]' : 'bg-[#FDEEEE] text-[#D64545]'
                        }`}
                      >
                        {myScore ?? 0} - {theirScore ?? 0}
                      </span>
                    ) : (
                      <span className="shrink-0 rounded-full bg-[#EEF2F7] px-3 py-1 text-xs font-extrabold text-[#5C6B7F]">
                        {match.status === 'live' ? 'بيلعب دلوقتي' : 'لسه'}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>

            <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5C6B7F]">
              <Trophy className="h-3.5 w-3.5 text-[#F5B041]" aria-hidden="true" />
              النتايج بتتحدث من الإدارة بعد كل ماتش.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
