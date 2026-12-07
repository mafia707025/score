import { useMemo, useState } from 'react';
import { CheckCircle2, Clock, Search, Users } from 'lucide-react';
import { REGISTRATION_STATUS_LABELS, WHATSAPP_DIRECT_URL } from '../data/constants';
import type { PublicPlayer } from '../types';

interface PlayersListSectionProps {
  players: PublicPlayer[];
  loading: boolean;
}

export function PlayersListSection({ players, loading }: PlayersListSectionProps) {
  const [query, setQuery] = useState('');

  const confirmedCount = useMemo(
    () => players.filter((p) => p.paymentStatus === 'confirmed').length,
    [players],
  );
  const pendingCount = players.length - confirmedCount;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return players;
    return players.filter((p) => p.playerName.toLowerCase().includes(q));
  }, [players, query]);

  return (
    <section
      id="players"
      className="border-b border-white/10 bg-[#0E1116] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-extrabold tracking-wide text-[#F5B041]">المشاركين في البطولات</p>
            <h2 className="font-display mt-1 text-2xl font-extrabold text-white sm:text-3xl">
              قائمة اللاعبين المسجلين
            </h2>
            <p className="mt-1 text-xs text-[#94A2B3]">
              بتظهر أسماء اللاعبين وحالة التأكيد بس، وأرقام التليفونات سرية تماماً.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-bold tabular-nums">
            <span className="inline-flex items-center gap-1.5 text-white">
              <Users className="h-4 w-4 text-[#F5B041]" aria-hidden="true" />
              <span>الإجمالي: {players.length}</span>
            </span>
            <span className="text-[#F5B041]">مؤكد: {confirmedCount}</span>
            <span className="text-[#F5B041]">مستني التأكيد: {pendingCount}</span>
          </div>
        </div>

        {players.length > 0 && (
          <div className="mt-6 max-w-sm">
            <label htmlFor="players-search" className="sr-only">
              ابحث عن اسم لاعب
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A2B3]"
                aria-hidden="true"
              />
              <input
                id="players-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="دوّر باسم اللاعب..."
                className="min-h-[44px] w-full rounded-xl border border-white/12 bg-[#13161B] py-2 pr-10 pl-4 text-sm text-white placeholder:text-[#94A2B3] focus:border-[#F5B041] focus:outline-none"
              />
            </div>
          </div>
        )}

        {loading ? (
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-16 rounded-xl border border-white/10 bg-[#13161B] animate-pulse"
              />
            ))}
          </div>
        ) : players.length === 0 ? (
          <div
            data-testid="players-empty"
            className="mt-8 rounded-[20px] border border-white/10 bg-[#11161E] px-6 py-12 text-center"
          >
            <p className="font-display text-lg font-bold text-white">
              لسه مفيش لاعبين مسجلين دلوقتي
            </p>
            <p className="mt-2 text-sm text-[#94A2B3]">
              أول ما أي لاعب يسجّل في البطولة هيظهر اسمه وحالة تأكيده هنا على طول.
            </p>
            <a
              href="#register"
              className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#F5B041] px-6 py-2.5 text-sm font-extrabold text-[#0B0F14] transition-colors hover:bg-[#E5A032]"
            >
              سجّل نفسك في البطولة
            </a>
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-6 rounded-[20px] border border-white/10 bg-[#11161E] px-6 py-10 text-center text-sm text-[#94A2B3]">
            مفيش لاعب بالاسم ده «{query}».
          </div>
        ) : (
          <div
            data-testid="public-players-grid"
            className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
          >
            {filtered.map((player, idx) => {
              const isConfirmed = player.paymentStatus === 'confirmed';
              return (
                <div
                  key={player.id}
                  className="flex items-center justify-between gap-3 rounded-[14px] border border-white/10 bg-[#11161E] px-4 py-3.5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="font-brand text-lg font-bold text-[#94A2B3] tabular-nums">
                      #{idx + 1}
                    </span>
                    <span className="truncate text-sm font-bold text-white">
                      {player.playerName}
                    </span>
                  </div>

                  <span
                    className={`inline-flex shrink-0 items-center gap-1.5 text-xs font-bold whitespace-nowrap ${
                      isConfirmed ? 'text-[#F5B041]' : 'text-[#94A2B3]'
                    }`}
                  >
                    {isConfirmed ? (
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{REGISTRATION_STATUS_LABELS[player.paymentStatus]}</span>
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
