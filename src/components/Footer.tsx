import { ScoreShield } from './ScoreLogo';

interface FooterProps {
  sections: { id: string; label: string }[];
  onNavigate: (sectionId: string) => void;
}

export function Footer({ sections, onNavigate }: FooterProps) {
  return (
    <footer className="mt-6 border-t border-[#E3E9F1] bg-white py-8">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
          <span className="inline-flex items-center gap-2">
            <ScoreShield className="h-8" />
            <span className="font-brand text-xl font-extrabold italic tracking-[0.05em] text-[#0F172A]" dir="ltr">
              SCORE
            </span>
          </span>

          <nav aria-label="روابط الفوتر" className="flex flex-wrap items-center gap-4 text-sm font-bold text-[#5C6B7F]">
            {sections.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(section.id);
                }}
                className="transition-colors hover:text-[#A86F0C]"
              >
                {section.label}
              </a>
            ))}
          </nav>
        </div>

        <p className="mt-6 border-t border-[#E3E9F1] pt-4 text-xs font-semibold text-[#5C6B7F]">
          © SCORE — بطولات الفيوم الرسمية
        </p>
      </div>
    </footer>
  );
}
