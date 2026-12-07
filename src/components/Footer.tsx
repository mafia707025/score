import scoreLogoUrl from '../assets/images/score-logo.webp';

interface FooterProps {
  onNavigateSection: (sectionId: string) => void;
}

export function Footer({ onNavigateSection }: FooterProps) {
  return (
    <footer className="bg-[#0E141B] py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <img
            src={scoreLogoUrl}
            alt="SCORE — بطولات الفيوم"
            width={72}
            height={72}
            className="h-16 w-16 rounded-2xl object-cover"
          />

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
