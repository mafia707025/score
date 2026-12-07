import { Wifi } from 'lucide-react';
import { SCORE_LOGO_URL } from '../data/constants';
import { ScoreShield } from './ScoreLogo';

interface FooterProps {
  sections: { id: string; label: string }[];
  onNavigate: (sectionId: string) => void;
}

export function Footer({ sections, onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-hairline bg-surface py-8">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
          <span className="inline-flex items-center gap-2">
            <ScoreShield className="h-8" />
            <span className="font-brand text-xl font-extrabold italic tracking-[0.05em] text-ink" dir="ltr">
              SCORE
            </span>
          </span>

          <nav aria-label="روابط الفوتر" className="flex flex-wrap items-center gap-4 text-sm font-bold text-muted">
            {sections.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(section.id);
                }}
                className="transition-colors hover:text-gold-dark"
              >
                {section.label}
              </a>
            ))}
          </nav>
        </div>

        <p className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-muted">
          <Wifi className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
          بطولات أونلاين — فيفا موبايل وبلياردو موبايل، العب من موبايلك من أي مكان.
        </p>

        <p className="mt-4 flex justify-start border-t border-hairline pt-4 sm:justify-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-hairline bg-canvas px-3 py-1.5 text-[11px] font-extrabold text-muted">
            <img src={SCORE_LOGO_URL} alt="" className="h-4 w-4 rounded-full object-cover" loading="lazy" />
            by MuRex — تطوير موريكس
          </span>
        </p>
      </div>
    </footer>
  );
}
