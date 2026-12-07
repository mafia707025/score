import type { CSSProperties } from 'react';
import {
  ArrowLeft,
  CalendarDays,
  FolderKanban,
  Lightbulb,
  MessagesSquare,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import type { User as SupabaseUser } from '@supabase/supabase-js';
import type { MyProfile } from '../lib/playerApi';
import type { RouteId } from '../lib/routes';

interface HomeSectionProps {
  user: SupabaseUser | null;
  profile: MyProfile | null;
  onNavigate: (routeId: RouteId) => void;
  onSignIn: () => void;
}

const HOME_SECTIONS: {
  id: RouteId;
  icon: typeof MessagesSquare;
  title: string;
  text: string;
  cta: string;
}[] = [
  {
    id: 'community',
    icon: MessagesSquare,
    title: 'آخر المنشورات',
    text: 'لسه مفيش منشورات — كن أول واحد يشارك مع المجتمع.',
    cta: 'روح للمجتمع',
  },
  {
    id: 'ideas',
    icon: Lightbulb,
    title: 'أفكار مفتوحة للشركاء',
    text: 'لسه مفيش أفكار معروضة — انشر فكرتك ولاقي شركاء يبنوها معاك.',
    cta: 'شوف الأفكار',
  },
  {
    id: 'projects',
    icon: FolderKanban,
    title: 'مشاريع مقترحة ليك',
    text: 'لسه مفيش مشاريع مفتوحة للانضمام — أول ما تتفتح مشاريع هتظهر هنا.',
    cta: 'استكشف المشاريع',
  },
  {
    id: 'challenges',
    icon: Trophy,
    title: 'تحديات نشطة',
    text: 'لسه مفيش تحديات مفتوحة — التحديات البرمجية هتظهر هنا أول ما تبدأ.',
    cta: 'شوف التحديات',
  },
  {
    id: 'events',
    icon: CalendarDays,
    title: 'فعاليات قادمة',
    text: 'لسه مفيش فعاليات مجدولة — الهاكاثونات وورش العمل هتظهر هنا.',
    cta: 'شوف الفعاليات',
  },
];

export function HomeSection({ user, profile, onNavigate, onSignIn }: HomeSectionProps) {
  const displayName =
    profile?.fullName?.trim() || (user?.email ? user.email.split('@')[0] : '');

  return (
    <div>
      {/* Hero */}
      <section className="mx-auto max-w-5xl px-4 pt-10 pb-8 sm:px-6 sm:pt-14">
        <p className="eyebrow text-xs font-extrabold tracking-wide text-gold-dark">
          MuRex — مجتمع المطورين
        </p>
        <h1 className="font-display mt-3 text-4xl leading-[1.15] font-extrabold text-ink sm:text-5xl">
          {user && displayName ? (
            <>
              أهلاً، {displayName}.
              <br />
              ماذا ستبني اليوم؟
            </>
          ) : (
            <>
              ابنِ معًا.
              <br />
              انمُ معًا.
            </>
          )}
        </h1>
        <p className="mt-2 text-base font-bold text-teal sm:text-lg" dir="ltr">
          Build Together. Grow Together.
        </p>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed font-bold text-muted sm:text-base">
          اكتشف أفكارًا جديدة، وتواصل مع المطورين، وابدأ مشروعك القادم — منشورات وأفكار
          ومشاريع وفرق وتحديات برمجية، كلها في مكان واحد.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button type="button" onClick={() => onNavigate('projects')} className="btn-gold px-5 text-sm">
            <FolderKanban className="h-4 w-4" aria-hidden="true" />
            استكشف المشاريع
          </button>
          <button type="button" onClick={() => onNavigate('ideas')} className="btn-ghost px-5 text-sm">
            <Lightbulb className="h-4 w-4" aria-hidden="true" />
            انشر فكرة
          </button>
          <button type="button" onClick={() => onNavigate('partner')} className="btn-ghost px-5 text-sm">
            <Users className="h-4 w-4" aria-hidden="true" />
            ابحث عن شريك
          </button>
          {!user && (
            <button type="button" onClick={onSignIn} className="btn-ghost px-5 text-sm">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              سجّل دخول
            </button>
          )}
        </div>
      </section>

      {/* أقسام الرئيسية — بيانات حقيقية بس؛ لحد ما تتفتح الأقسام،
          كل قسم بيقول بصراحة إنه لسه فاضي (مفيش بيانات وهمية). */}
      <section className="mx-auto max-w-5xl px-4 pb-14 sm:px-6">
        <div className="grid gap-4 md:grid-cols-2">
          {HOME_SECTIONS.map((section, i) => {
            const Icon = section.icon;
            return (
              <article
                key={section.id}
                className="card card-in p-5 sm:p-6"
                style={{ '--i': i } as CSSProperties}
              >
                <div className="flex items-center gap-3">
                  <span className="icon-tile inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-gold-dark">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h2 className="font-display text-lg font-extrabold text-ink">{section.title}</h2>
                </div>
                <p className="mt-3 text-sm leading-relaxed font-bold text-muted">{section.text}</p>
                <button
                  type="button"
                  onClick={() => onNavigate(section.id)}
                  className="mt-4 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-extrabold text-gold-dark transition-colors hover:text-ink"
                >
                  {section.cta}
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </button>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
