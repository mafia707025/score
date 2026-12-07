import { Wifi } from 'lucide-react';
import { MUREX_LOGO_URL } from '../data/constants';
import { ROUTES, routeHref } from '../lib/routes';
import { MuRexLogo } from './MuRexLogo';

export function Footer() {
  return (
    <footer className="bg-surface">
      <div aria-hidden="true" className="h-0.5 bg-gradient-to-l from-transparent via-gold/60 to-transparent" />
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
          <span className="inline-flex items-center gap-2">
            <MuRexLogo compact />
          </span>

          <nav aria-label="روابط الفوتر" className="flex flex-wrap items-center gap-4 text-sm font-bold text-muted">
            {ROUTES.map((route) => (
              <a
                key={route.id}
                href={routeHref(route.id)}
                className="transition-colors hover:text-gold-dark"
              >
                {route.label}
              </a>
            ))}
          </nav>
        </div>

        <p className="mt-5 max-w-xl text-sm leading-relaxed font-bold text-muted">
          عن MuRex — مجتمع للمطورين والمصممين وأصحاب الأفكار: شارك أفكارك، لاقي شركاء،
          ابنِ مشاريع مع فرق، ونافس في تحديات برمجية. ابنِ معًا. انمُ معًا.
        </p>

        <p className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-muted">
          <Wifi className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
          Build Together. Grow Together.
        </p>

        <p className="mt-4 flex justify-start border-t border-hairline pt-4 sm:justify-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-hairline bg-canvas px-3 py-1.5 text-[11px] font-extrabold text-muted">
            <img src={MUREX_LOGO_URL} alt="" className="h-4 w-4 rounded-full object-cover" loading="lazy" />
            by MuRex — تطوير موريكس
          </span>
        </p>
      </div>
    </footer>
  );
}
