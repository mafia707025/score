import { ScoreShield } from './ScoreLogo';

interface FooterProps {
  onNavigateSection: (sectionId: string) => void;
}

export function Footer({ onNavigateSection }: FooterProps) {
  return (
    <footer className="bg-[#0E141B] py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <span className="inline-flex items-center gap-3">
            <ScoreShield className="h-11" />
            <span className="inline-flex flex-col items-start leading-none" dir="ltr">
              <span className="font-brand text-[30px] font-extrabold italic tracking-[0.04em] text-white">
                SCORE
              </span>
              <span className="mt-1 font-brand text-[11px] font-semibold tracking-[0.32em] text-[#F5B041]">
                MUREX
              </span>
            </span>
          </span>

          <div className="flex flex-wrap items-center gap-6 text-sm font-semibold text-[#94A2B3]">
            <a
              href="#upcoming-tournaments"
              onClick={(e) => {
                e.preventDefault();
                onNavigateSection('upcoming-tournaments');
              }}
              className="transition-colors hover:text-[#F5B041]"
            >
              البطولات القادمة
            </a>
            <a
              href="#today-matches"
              onClick={(e) => {
                e.preventDefault();
                onNavigateSection('today-matches');
              }}
              className="transition-colors hover:text-[#F5B041]"
            >
              مباريات النهاردة
            </a>
            <a
              href="#bracket"
              onClick={(e) => {
                e.preventDefault();
                onNavigateSection('bracket');
              }}
              className="transition-colors hover:text-[#F5B041]"
            >
              جدول المباريات
            </a>
            <a
              href="#players"
              onClick={(e) => {
                e.preventDefault();
                onNavigateSection('players');
              }}
              className="transition-colors hover:text-[#F5B041]"
            >
              اللاعبين
            </a>
            <a
              href="#hall-of-fame"
              onClick={(e) => {
                e.preventDefault();
                onNavigateSection('hall-of-fame');
              }}
              className="transition-colors hover:text-[#F5B041]"
            >
              لوحة الشرف
            </a>
          </div>
        </div>

        <div className="mt-8 border-t border-white/10 pt-6 text-xs text-[#94A2B3]">
          <p className="font-semibold">© SCORE — بطولات الفيوم الرسمية</p>
        </div>
      </div>
    </footer>
  );
}
