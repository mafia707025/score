import { useMemo, useState } from 'react';
import { Trophy } from 'lucide-react';
import type { BracketRoundKey, BracketSlot, TournamentMatch } from '../types';
import {
  BRACKET_ROUNDS,
  buildFullKnockoutBracket,
  formatArabicTimeOnly,
} from '../utils/championshipLogic';

interface BracketSectionProps {
  matches: TournamentMatch[];
  loading: boolean;
}

type BracketRegion = 'q1' | 'q2' | 'q3' | 'q4' | 'finals';

const REGION_TABS: { id: BracketRegion; label: string; range: string; subtitle: string }[] = [
  { id: 'q1', label: 'الربع الأول', range: 'م1–م8', subtitle: 'من دور الـ 64 لحد ربع النهائي 1' },
  { id: 'q2', label: 'الربع الثاني', range: 'م9–م16', subtitle: 'من دور الـ 64 لحد ربع النهائي 2' },
  { id: 'q3', label: 'الربع الثالث', range: 'م17–م24', subtitle: 'من دور الـ 64 لحد ربع النهائي 3' },
  { id: 'q4', label: 'الربع الرابع', range: 'م25–م32', subtitle: 'من دور الـ 64 لحد ربع النهائي 4' },
  {
    id: 'finals',
    label: 'الأدوار النهائية',
    range: 'الـ 16 ← النهائي',
    subtitle: 'من دور الـ 16 لحد النهائي',
  },
];

interface MatchCardProps {
  slot: BracketSlot;
  isFinal?: boolean;
}

function BracketMatchCard({ slot, isFinal = false }: MatchCardProps) {
  const m = slot.match;
  const p1 = m?.player1Name ?? null;
  const p2 = m?.player2Name ?? null;
  const winner = m?.winnerName ?? null;
  const p1Won = Boolean(winner && p1 && winner === p1);
  const p2Won = Boolean(winner && p2 && winner === p2);

  return (
    <div
      data-testid={`bracket-slot-${slot.round}-${slot.matchNumber}`}
      className={`w-[232px] shrink-0 overflow-hidden rounded-[14px] border ${
        isFinal
          ? 'border-[#F5B041] bg-[#16191F]'
          : m
            ? 'border-[#2A3646]/70 bg-[#13161B]'
            : 'border-white/10 bg-[#13161B]'
      }`}
    >
      <div
        className={`flex items-center justify-between gap-2 border-b px-2.5 py-1.5 text-[11px] font-bold ${
          isFinal
            ? 'border-[#F5B041]/30 bg-[#F5B041]/10 text-[#F5B041]'
            : 'border-white/8 bg-[#0E1116] text-[#94A2B3]'
        }`}
      >
        <span className="inline-flex items-center gap-1 tabular-nums">
          {isFinal && <Trophy className="h-3 w-3 text-[#F5B041]" aria-hidden="true" />}
          <span>{slot.code}</span>
        </span>
        {slot.feedsIntoCode ? (
          <span className="text-[10px] font-semibold text-[#94A2B3] tabular-nums">
            المتأهل ← {slot.feedsIntoCode}
          </span>
        ) : (
          <span className="text-[10px] font-bold text-[#F5B041]">تتويج البطل</span>
        )}
      </div>

      <div
        className={`flex items-center justify-between gap-2 border-b border-white/8 px-2.5 py-2 text-xs ${
          p1Won ? 'bg-[#171F29]/65 font-extrabold text-[#F5B041]' : ''
        }`}
      >
        <span className={`truncate ${p1 ? 'font-bold text-white' : 'text-[#94A2B3]'}`}>
          {p1 ?? slot.player1Placeholder}
        </span>
        <span className="font-brand text-sm font-bold text-[#C9D3DF] tabular-nums">
          {m?.score1 !== null && m?.score1 !== undefined ? m.score1 : '—'}
        </span>
      </div>

      <div
        className={`flex items-center justify-between gap-2 px-2.5 py-2 text-xs ${
          p2Won ? 'bg-[#171F29]/65 font-extrabold text-[#F5B041]' : ''
        }`}
      >
        <span className={`truncate ${p2 ? 'font-bold text-white' : 'text-[#94A2B3]'}`}>
          {p2 ?? slot.player2Placeholder}
        </span>
        <span className="font-brand text-sm font-bold text-[#C9D3DF] tabular-nums">
          {m?.score2 !== null && m?.score2 !== undefined ? m.score2 : '—'}
        </span>
      </div>

      {(m?.tableNumber || m?.scheduledAtISO) && (
        <div className="flex items-center justify-between border-t border-white/8 bg-[#0E141B] px-2.5 py-1 text-[10px] font-semibold text-[#94A2B3] tabular-nums">
          <span>{m.tableNumber ? `طاولة ${m.tableNumber}` : ''}</span>
          <span>{m.scheduledAtISO ? formatArabicTimeOnly(m.scheduledAtISO) : ''}</span>
        </div>
      )}
    </div>
  );
}

interface TreeColumnSpec {
  round: BracketRoundKey;
  title: string;
  slots: BracketSlot[];
}

function formatArabicMatchCount(count: number): string {
  if (count === 1) return 'مباراة واحدة';
  if (count === 2) return 'مباراتان';
  if (count >= 3 && count <= 10) return `${count} مباريات`;
  return `${count} مباراة`;
}

export function BracketSection({ matches, loading }: BracketSectionProps) {
  const [activeRegion, setActiveRegion] = useState<BracketRegion>('q1');

  const fullBracket = useMemo(() => buildFullKnockoutBracket(matches), [matches]);
  const hasRealDraw = matches.length > 0;

  const columns = useMemo<TreeColumnSpec[]>(() => {
    if (activeRegion === 'finals') {
      return [
        { round: 16, title: 'دور الـ 16', slots: fullBracket[16] },
        { round: 8, title: 'ربع النهائي', slots: fullBracket[8] },
        { round: 4, title: 'نصف النهائي', slots: fullBracket[4] },
        { round: 2, title: 'النهائي', slots: fullBracket[2] },
      ];
    }

    const quarterIdx =
      activeRegion === 'q1' ? 0 : activeRegion === 'q2' ? 1 : activeRegion === 'q3' ? 2 : 3;

    const r64Start = quarterIdx * 8;
    const r32Start = quarterIdx * 4;
    const r16Start = quarterIdx * 2;
    const qfStart = quarterIdx;

    return [
      { round: 64, title: 'دور الـ 64', slots: fullBracket[64].slice(r64Start, r64Start + 8) },
      { round: 32, title: 'دور الـ 32', slots: fullBracket[32].slice(r32Start, r32Start + 4) },
      { round: 16, title: 'دور الـ 16', slots: fullBracket[16].slice(r16Start, r16Start + 2) },
      { round: 8, title: 'ربع النهائي', slots: fullBracket[8].slice(qfStart, qfStart + 1) },
    ];
  }, [activeRegion, fullBracket]);

  const activeRegionMeta = REGION_TABS.find((t) => t.id === activeRegion) ?? REGION_TABS[0];

  return (
    <section id="bracket" className="border-b border-white/10 bg-[#0E141B] py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-extrabold tracking-wide text-[#F5B041]">نظام خروج المغلوب</p>
            <h2 className="font-display mt-1 text-2xl font-extrabold text-white sm:text-3xl">
              جدول المباريات: من دور الـ 64 لحد النهائي
            </h2>
            <p className="mt-1.5 text-sm text-[#94A2B3]">
              تابع كل ماتش ومن اللي هيتأهل للدور اللي بعده لحد الماتش النهائي.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {BRACKET_ROUNDS.map((round) => {
            const populatedCount = fullBracket[round.key].filter((s) => s.match !== null).length;
            return (
              <div
                key={round.key}
                className="min-w-[104px] flex-1 rounded-[14px] border border-white/10 bg-[#11161E] px-3 py-2.5"
              >
                <div className="text-xs font-bold text-white">{round.label}</div>
                <div className="mt-1 text-[11px] font-semibold text-[#94A2B3] tabular-nums">
                  {formatArabicMatchCount(round.matchCount)}
                  {hasRealDraw ? ` · ${populatedCount} معلنة` : ''}
                </div>
              </div>
            );
          })}
        </div>

        {!loading && !hasRealDraw && (
          <div
            data-testid="bracket-empty-notice"
            className="mt-6 rounded-xl border border-[#2A3646] bg-[#171F29] px-5 py-4 text-sm text-[#C9D3DF]"
          >
            <p className="font-display text-base font-bold text-white">القرعة لسه متعملتش</p>
            <p className="mt-1 text-xs leading-relaxed text-[#C9D3DF]">
              جدول المباريات الكامل من دور الـ 64 لحد النهائي جاهز تحت — وأول ما القرعة تتعمل
              هتظهر أسماء اللاعبين والنتائج هنا على طول.
            </p>
          </div>
        )}

        <div
          role="tablist"
          aria-label="تصفح أدوار جدول المباريات"
          className="mt-6 flex items-center gap-1.5 overflow-x-auto rounded-full border border-white/10 bg-[#11161E] p-1.5"
        >
          {REGION_TABS.map((tab) => {
            const isActive = activeRegion === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveRegion(tab.id)}
                className={`min-h-[42px] rounded-full px-3.5 py-2 text-xs font-extrabold whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-[#F5B041] text-[#0B0F14]'
                    : 'text-[#94A2B3] hover:bg-white/5 hover:text-white'
                }`}
              >
                {tab.label}
                <span className="hidden sm:inline"> ({tab.range})</span>
              </button>
            );
          })}
        </div>

        <div className="mt-5 rounded-2xl border border-white/10 bg-[#0E1116] p-4 sm:p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3 text-xs">
            <span className="font-bold text-white">{activeRegionMeta.subtitle}</span>
            <span className="text-[#94A2B3] sm:hidden">
              اختار الدور من التابات فوق — كل دور تحت بعضه
            </span>
            <span className="hidden text-[#94A2B3] sm:inline">
              اسحب بالجنب عشان تتابع طريق التأهل من اليمين للشمال ←
            </span>
          </div>

          {loading ? (
            <div className="py-16 text-center text-sm text-[#94A2B3]">
              جاري تحميل جدول المباريات...
            </div>
          ) : (
            <>
              {/* موبايل: كل دور تحت بعضه، ماتش لكل كارت — مفيش سحب أفقي ولا فراغ */}
              <div className="space-y-8 sm:hidden">
                {columns.map((col) => (
                  <section key={`mobile-${col.round}`}>
                    <div className="mb-3 flex items-baseline justify-between border-b-2 border-[#2A3646] pb-2">
                      <h3 className="font-display text-base font-extrabold text-white">{col.title}</h3>
                      <span className="text-xs font-semibold text-[#94A2B3] tabular-nums">
                        {formatArabicMatchCount(col.slots.length)}
                      </span>
                    </div>
                    <ul className="space-y-3">
                      {col.slots.map((slot) => {
                        const m = slot.match;
                        const p1 = m?.player1Name ?? null;
                        const p2 = m?.player2Name ?? null;
                        const winner = m?.winnerName ?? null;
                        const rows = [
                          {
                            key: 'p1',
                            name: p1 ?? slot.player1Placeholder,
                            isReal: Boolean(p1),
                            score: m?.score1,
                            won: Boolean(winner && p1 && winner === p1),
                          },
                          {
                            key: 'p2',
                            name: p2 ?? slot.player2Placeholder,
                            isReal: Boolean(p2),
                            score: m?.score2,
                            won: Boolean(winner && p2 && winner === p2),
                          },
                        ];
                        return (
                          <li
                            key={slot.code}
                            className="overflow-hidden rounded-[14px] border border-white/10 bg-[#11161E]"
                          >
                            <div className="flex items-center justify-between border-b border-white/8 bg-[#0E1116] px-3 py-2 text-xs font-bold text-[#94A2B3]">
                              <span className="tabular-nums">{slot.code}</span>
                              <span className="text-[#94A2B3]">
                                {slot.feedsIntoCode
                                  ? `المتأهل ← ${slot.feedsIntoCode}`
                                  : 'تتويج البطل'}
                              </span>
                            </div>
                            {rows.map((row, rowIndex) => (
                              <div
                                key={row.key}
                                className={`flex items-center justify-between gap-3 px-3 py-2.5 text-sm ${
                                  rowIndex === 0 ? 'border-b border-white/8' : ''
                                } ${row.won ? 'bg-[#171F29]/65 font-extrabold text-[#F5B041]' : ''}`}
                              >
                                <span
                                  className={`truncate ${
                                    row.isReal ? 'font-bold text-white' : 'text-[#94A2B3]'
                                  }`}
                                >
                                  {row.name}
                                </span>
                                <span className="font-brand text-base font-bold text-[#C9D3DF] tabular-nums">
                                  {row.score !== null && row.score !== undefined ? row.score : '—'}
                                </span>
                              </div>
                            ))}
                          </li>
                        );
                      })}
                    </ul>
                  </section>
                ))}
              </div>

              <div className="hidden overflow-x-auto pb-4 sm:block">
              <div
                data-testid="bracket-tree"
                className="inline-flex min-w-max items-stretch gap-0"
              >
                {columns.map((col, colIndex) => {
                  const isLastColumn = colIndex === columns.length - 1;
                  return (
                    <div key={col.round} className="flex flex-col">
                      <div className="mb-4 w-[232px] border-b-2 border-[#2A3646] pb-2 text-center font-display text-sm font-extrabold text-white">
                        {col.title}
                      </div>

                      <div className="flex flex-1 flex-col">
                        {col.slots.map((slot, slotIdx) => {
                          const isTopOfPair = slotIdx % 2 === 0;
                          return (
                            <div
                              key={slot.code}
                              className="relative flex flex-1 items-stretch"
                            >
                              <div className="flex items-center py-2.5">
                                <BracketMatchCard slot={slot} isFinal={slot.round === 2} />
                              </div>

                              {!isLastColumn && (
                                <div
                                  aria-hidden="true"
                                  className="relative w-10 shrink-0 self-stretch"
                                >
                                  <span className="absolute right-0 top-1/2 h-[1px] w-5 bg-[#1A2230]" />
                                  <span
                                    className={`absolute left-5 w-[1px] bg-[#1A2230] ${
                                      isTopOfPair
                                        ? 'top-1/2 bottom-0'
                                        : 'top-0 bottom-1/2'
                                    }`}
                                  />
                                  {isTopOfPair && (
                                    <span className="absolute left-0 -bottom-[0.5px] h-[1px] w-5 bg-[#1A2230]" />
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            </>
          )}

          {activeRegion !== 'finals' && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 text-xs text-[#94A2B3]">
              <span>
                الكسبان من الربع ده بيتأهل على طول لـ{' '}
                <strong className="text-[#F5B041]">
                  {activeRegion === 'q1' || activeRegion === 'q2'
                    ? 'نصف النهائي الأول (نصف-1)'
                    : 'نصف النهائي الثاني (نصف-2)'}
                </strong>
              </span>
              <button
                type="button"
                onClick={() => setActiveRegion('finals')}
                className="font-bold text-[#F5B041] underline underline-offset-4 hover:text-white"
              >
                روح للأدوار النهائية ←
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
