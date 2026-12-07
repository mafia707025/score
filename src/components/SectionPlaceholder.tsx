import type { CSSProperties } from 'react';
import { Hammer } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface SectionPlaceholderProps {
  icon: LucideIcon;
  title: string;
  /** جملة واحدة صادقة عن اللي هيكون في القسم لما يتفتح. */
  whatIsComing: string;
}

/**
 * صفحة مؤقتة لأقسام v2.0 اللي لسه بتتبني — بتقول بصراحة إن القسم
 * لسه بيتعمل، من غير بيانات وهمية ولا أزرار شكلية.
 */
export function SectionPlaceholder({ icon: Icon, title, whatIsComing }: SectionPlaceholderProps) {
  return (
    <section className="scroll-mt-[104px] py-10 sm:py-14">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div
          className="card card-in flex flex-col items-start gap-4 p-6 sm:p-8"
          style={{ '--i': 0 } as CSSProperties}
        >
          <span className="icon-tile inline-flex h-12 w-12 items-center justify-center rounded-2xl text-gold-dark">
            <Icon className="h-6 w-6" aria-hidden="true" />
          </span>
          <div>
            <p className="eyebrow text-xs font-extrabold tracking-wide text-gold-dark">{title}</p>
            <h2 className="font-display mt-1 text-2xl font-extrabold text-ink sm:text-3xl">
              القسم ده لسه بيتعمل
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed font-bold text-muted">
              {whatIsComing}
            </p>
          </div>
          <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-muted">
            <Hammer className="h-4 w-4 text-gold" aria-hidden="true" />
            بنبنيه دلوقتي — أول ما يجهز هيظهر هنا على طول.
          </p>
        </div>
      </div>
    </section>
  );
}
