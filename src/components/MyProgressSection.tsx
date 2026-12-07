import { useMemo, type CSSProperties } from 'react';
import { CalendarClock, LogIn, Trophy } from 'lucide-react';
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
  const myHandle = normalizeName(profile?.gameHandle);

  const isMine = (value: string | null | undefined): boolean => {
    const n = normalizeName(value);
    if (!n) return false;
    if (myName && n === myName) return true;
    // القرعة والماتشات بتتسجل باسم اللاعب داخل اللعبة
    if (myHandle && n === myHandle) return true;
    return false;
  };

  const myMatches = useMemo(() => {
    if (!myName && !myHandle) return [];
    return matches
      .filter((m) => isMine(m.player1Name) || isMine(m.player2Name))
      .sort((a, b) => {
        if (a.round !== b.round) return b.round - a.round;
        return a.matchNumber - b.matchNumber;
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [matches, myName, myHandle]);

  const nextMatch = useMemo(
    () => myMatches.find((m) => m.status !== 'completed') ?? null,
    [myMatches],
  );

  const played = myMatches.filter((m) => m.status === 'completed');
  const wins = played.filter((m) => isMine(m.winnerName)).length;

  return (
    <section id="progress" className="scroll-mt-[104px] py-10 sm:py-14">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <p className="eyebrow text-xs font-extrabold tracking-wide text-gold-dark">تقدمك</p>
        <h2 className="font-display mt-1 text-2xl font-extrabold text-ink sm:text-3xl">
          تقدمك في البطولة
        </h2>

        {!user ? (
          <div className="card card-in mt-6 flex flex-col items-start gap-3 p-5 sm:p-6">
            <p className="inline-flex items-center gap-2 text-sm font-bold text-ink">
              <LogIn className="h-4 w-4 text-gold" aria-hidden="true" />
              سجّل دخول عشان تشوف ماتشاتك ومكانك في القرعة.
            </p>
            <button type="button" onClick={onSignIn} className="btn-gold px-5 text-sm">
              سجّل دخول
            </button>
          </div>
        ) : loading ? (
          <div className="card card-in mt-6 h-40 animate-pulse" aria-busy="true" />
        ) : myMatches.length === 0 ? (
          <div className="card card-in mt-6 px-6 py-10 text-center">
            <p className="font-display text-lg font-extrabold text-ink">
              مفيش ماتشات ليك لسه
            </p>
            <p className="mt-2 text-sm text-muted">
              أول ما تحجز في بطولة وتنزل القرعة، ماتشاتك ومكانك هيظهروا هنا.
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            <div className="card card-in grid grid-cols-3 divide-x divide-hairline p-4 text-center" dir="ltr">
              <div className="min-w-0 px-1">
                <p className="font-brand text-2xl font-extrabold leading-none tabular-nums text-ink">{myMatches.length}</p>
                <p className="mt-1.5 text-[11px] font-bold text-muted">ماتشات</p>
              </div>
              <div className="min-w-0 px-1">
                <p className="font-brand text-2xl font-extrabold leading-none tabular-nums text-success">{wins}</p>
                <p className="mt-1.5 text-[11px] font-bold text-muted">فوز</p>
              </div>
              <div className="min-w-0 px-1">
                <p className="font-display break-words text-base font-extrabold leading-tight text-ink">
                  {getRoundLabel(myMatches[0].round)}
                </p>
                <p className="mt-1.5 text-[11px] font-bold text-muted">آخر دور وصلته</p>
              </div>
            </div>

            {nextMatch && (
              <div className="card card-gold card-in p-5" style={{ '--i': 1 } as CSSProperties}>
                <p className="text-xs font-extrabold text-gold-dark">ماتشك الجاي</p>
                <p className="font-display mt-1 text-lg font-extrabold text-ink">
                  {isMine(nextMatch.player1Name)
                    ? nextMatch.player2Name ?? 'مستني المتأهل'
                    : nextMatch.player1Name ?? 'مستني المتأهل'}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-bold text-muted tabular-nums">
                  <span className="inline-flex items-center gap-1">
                    <CalendarClock className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                    {formatArabicDateTime(nextMatch.scheduledAtISO)}
                  </span>
                  <span className="pill-gold">{getRoundLabel(nextMatch.round)}</span>
                </div>
              </div>
            )}

            <ul className="space-y-3">
              {myMatches.map((match, idx) => {
                const isHome = isMine(match.player1Name);
                const opponent = isHome ? match.player2Name : match.player1Name;
                const myScore = isHome ? match.score1 : match.score2;
                const theirScore = isHome ? match.score2 : match.score1;
                const won = isMine(match.winnerName);

                return (
                  <li key={match.id} style={{ '--i': idx } as CSSProperties} className="card card-hover card-in flex items-center justify-between gap-3 p-4">
                    <div className="min-w-0">
                      <span className="pill-gold">{getRoundLabel(match.round)}</span>
                      <p className="mt-1.5 truncate text-sm font-bold text-ink">
                        ضد {opponent ?? 'مستني المتأهل'}
                      </p>
                      <p className="text-[11px] font-semibold text-muted tabular-nums">
                        {formatArabicDateTime(match.scheduledAtISO)}
                      </p>
                    </div>
                    {match.status === 'completed' ? (
                      <span
                        className={`shrink-0 rounded-full px-3 py-1 text-xs font-extrabold tabular-nums ${
                          won ? 'bg-success-bg text-success' : 'bg-danger-bg text-danger'
                        }`}
                      >
                        {myScore ?? 0} - {theirScore ?? 0}
                      </span>
                    ) : (
                      <span className="shrink-0 rounded-full bg-surface-2 px-3 py-1 text-xs font-extrabold text-muted">
                        {match.status === 'live' ? 'بيلعب دلوقتي' : 'لسه'}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>

            <p className="inline-flex items-center gap-1.5 text-xs font-bold text-muted">
              <Trophy className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
              النتايج بتتحدث من الإدارة بعد كل ماتش.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
