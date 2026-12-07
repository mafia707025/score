import { useState } from 'react';
import { Trophy } from 'lucide-react';
import { BILLIARDS_IMAGES } from '../data/constants';
import type { Champion } from '../types';
import { formatArabicDate, sortChampions } from '../utils/championshipLogic';

interface HallOfFameSectionProps {
  champions: Champion[];
  loading: boolean;
}

const PODIUM_STYLES = [
  {
    rankLabel: 'المركز الأول',
    borderClass: 'border-[#F5B041]',
    rankTextClass: 'text-[#F5B041]',
    trophyBgClass: 'bg-[#F5B041]/15 text-[#F5B041]',
    winsTextClass: 'text-[#F5B041]',
  },
  {
    rankLabel: 'المركز الثاني',
    borderClass: 'border-[#B8C2D1]/45',
    rankTextClass: 'text-[#D6DEE8]',
    trophyBgClass: 'bg-[#B8C2D1]/12 text-[#D6DEE8]',
    winsTextClass: 'text-[#E3E9F1]',
  },
  {
    rankLabel: 'المركز الثالث',
    borderClass: 'border-[#CD7F32]/60',
    rankTextClass: 'text-[#E09B55]',
    trophyBgClass: 'bg-[#CD7F32]/15 text-[#E09B55]',
    winsTextClass: 'text-[#E09B55]',
  },
] as const;

function ChampionAvatar({
  photoUrl,
  name,
  trophyBgClass,
}: {
  photoUrl: string | null;
  name: string;
  trophyBgClass: string;
}) {
  const [imgError, setImgError] = useState(false);

  if (photoUrl && !imgError) {
    return (
      <img loading="lazy" decoding="async"
        src={photoUrl}
        alt={`صورة البطل ${name}`}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className="h-14 w-14 shrink-0 rounded-xl border border-white/15 object-cover"
      />
    );
  }

  return (
    <span
      className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${trophyBgClass}`}
    >
      <Trophy className="h-5 w-5" aria-hidden="true" />
    </span>
  );
}

export function HallOfFameSection({ champions, loading }: HallOfFameSectionProps) {
  const [tableImgError, setTableImgError] = useState(false);
  const sorted = sortChampions(champions);
  const topThree = sorted.slice(0, 3);
  const others = sorted.slice(3);

  return (
    <section
      id="hall-of-fame"
      className="border-b border-white/10 bg-[#0B0D10] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 items-stretch overflow-hidden rounded-2xl border border-white/10 bg-[#13161B] lg:grid-cols-12">
          <div className="flex flex-col justify-center p-6 sm:p-8 lg:col-span-6">
            <p className="text-xs font-extrabold tracking-wide text-[#B87D14]">التصنيف والأبطال</p>
            <h2 className="font-display mt-1.5 text-2xl font-extrabold text-white sm:text-3xl">
              لوحة الشرف
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#9CA6B5]">
              أكتر اللاعبين والفرق اللي كسبوا بطولات SCORE في الفيوم، مترتبين حسب عدد البطولات.
            </p>
          </div>

          <div className="aspect-[16/8] w-full overflow-hidden border-t border-white/10 bg-[#123C29] lg:col-span-6 lg:aspect-auto lg:min-h-[200px] lg:border-t-0 lg:border-r">
            {!tableImgError ? (
              <img loading="lazy" decoding="async"
                src={BILLIARDS_IMAGES.breakTable}
                alt="طاولة بلياردو احترافية مرصوصة الكرات تحت إضاءة الصالة"
                referrerPolicy="no-referrer"
                onError={() => setTableImgError(true)}
                className="h-full w-full object-cover object-center"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-[#123C29] text-sm font-bold text-[#DCECE3]">
                أبطال بطولات الفيوم
              </div>
            )}
          </div>
        </div>

        {loading ? (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3" aria-busy="true">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="h-44 rounded-2xl border border-white/10 bg-[#13161B] p-6 animate-pulse"
              />
            ))}
          </div>
        ) : topThree.length === 0 ? (
          <div
            data-testid="hall-of-fame-empty"
            className="mt-8 rounded-2xl border border-white/10 bg-[#13161B] px-6 py-12 text-center"
          >
            <p className="font-display text-lg font-bold text-white">
              لسه مفيش أبطال متسجلين في لوحة الشرف
            </p>
            <p className="mt-2 text-sm text-[#98A3B3]">
              أول ما تنتهي البطولات هتظهر أسماء وصور الأبطال هنا مترتبين حسب عدد مرات الفوز.
            </p>
            <a
              href="#upcoming-tournaments"
              className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-xl border border-white/15 px-6 py-2.5 text-sm font-extrabold text-white transition-colors hover:border-white/35"
            >
              شوف البطولات الجارية
            </a>
          </div>
        ) : (
          <>
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
              {topThree.map((champ, idx) => {
                const style = PODIUM_STYLES[idx] ?? PODIUM_STYLES[2];
                return (
                  <article
                    key={champ.id}
                    data-testid={`hall-of-fame-card-${idx + 1}`}
                    className={`flex flex-col justify-between rounded-2xl border bg-[#13161B] p-6 ${style.borderClass}`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <span className={`text-xs font-extrabold ${style.rankTextClass}`}>
                          {style.rankLabel}
                        </span>
                        <ChampionAvatar
                          photoUrl={champ.photoUrl}
                          name={champ.name}
                          trophyBgClass={style.trophyBgClass}
                        />
                      </div>

                      <h3 className="font-display mt-4 text-xl font-extrabold text-white">
                        {champ.name}
                      </h3>

                      <p className="mt-2 text-xs text-[#9CA6B5]">
                        <span>{champ.gameType}</span>
                        {champ.lastWinDate && (
                          <>
                            <span className="mx-2 text-white/25" aria-hidden="true">
                              /
                            </span>
                            <span>آخر فوز {formatArabicDate(champ.lastWinDate)}</span>
                          </>
                        )}
                      </p>
                    </div>

                    <div className="mt-6 flex items-baseline justify-between border-t border-white/10 pt-4">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8E99AA]">
                        <Trophy className="h-3.5 w-3.5 text-[#F5B041]" aria-hidden="true" />
                        <span>عدد البطولات</span>
                      </span>
                      <span
                        className={`font-display text-lg font-extrabold tabular-nums ${style.winsTextClass}`}
                      >
                        {champ.wins} مرات فوز
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>

            {others.length > 0 && (
              <div className="mt-6 divide-y divide-white/10 overflow-hidden rounded-2xl border border-white/10 bg-[#13161B]">
                {others.map((champ, index) => (
                  <div
                    key={champ.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-sm"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-brand text-lg font-bold text-[#8E99AA] tabular-nums">
                        #{index + 4}
                      </span>
                      {champ.photoUrl && (
                        <img loading="lazy" decoding="async"
                          src={champ.photoUrl}
                          alt={`صورة ${champ.name}`}
                          referrerPolicy="no-referrer"
                          className="h-8 w-8 rounded-lg border border-white/15 object-cover"
                        />
                      )}
                      <span className="font-bold text-white">{champ.name}</span>
                      <span className="text-xs text-[#98A3B3]">{champ.gameType}</span>
                      {champ.lastWinDate && (
                        <span className="text-xs text-[#98A3B3]">
                          · آخر فوز {formatArabicDate(champ.lastWinDate)}
                        </span>
                      )}
                    </div>
                    <span className="font-bold text-[#F5B041] tabular-nums">
                      {champ.wins} مرات فوز
                    </span>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
