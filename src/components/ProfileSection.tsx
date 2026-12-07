import type { CSSProperties } from 'react';
import { ClipboardCopy, Gamepad2, Mail, Phone, UserRound, Wallet } from 'lucide-react';
import type { User as SupabaseUser } from '@supabase/supabase-js';
import type { BalanceTransaction, CashoutRequest, MyProfile, StoreOrder } from '../lib/playerApi';
import type { RouteId } from '../lib/routes';
import type { TournamentItem } from '../types';
import { formatCoins } from '../utils/coins';
import { CASHOUT_STATUS_LABELS, ORDER_STATUS_LABELS } from '../data/constants';
import { formatArabicDateTime, getGameCategoryLabel, getParticipantUnitLabel } from '../utils/championshipLogic';

interface ProfileSectionProps {
  user: SupabaseUser | null;
  profile: MyProfile | null;
  transactions: BalanceTransaction[];
  orders: StoreOrder[];
  cashouts: CashoutRequest[];
  tournaments: TournamentItem[];
  loading: boolean;
  onEditProfile: () => void;
  onNavigate: (routeId: RouteId) => void;
}

export function ProfileSection({
  user,
  profile,
  transactions,
  orders,
  cashouts,
  tournaments,
  loading,
  onEditProfile,
  onNavigate,
}: ProfileSectionProps) {
  if (!user) {
    return (
      <section id="profile" className="scroll-mt-[104px] py-10 sm:py-14">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <p className="eyebrow text-xs font-extrabold tracking-wide text-gold-dark">بروفايلي</p>
          <h2 className="font-display mt-1 text-2xl font-extrabold text-ink sm:text-3xl">بروفايلي</h2>
          <div className="card card-in mt-6 p-5 sm:p-6">
            <p className="text-sm font-bold text-ink">سجّل دخول عشان تشوف بروفايلك وبياناتك.</p>
            <button
              type="button"
              onClick={() => onNavigate('tournaments')}
              className="btn-ghost mt-4 px-4 text-sm"
            >
              شوف البطولات
            </button>
          </div>
        </div>
      </section>
    );
  }

  const copyCode = async () => {
    if (!profile?.code) return;
    try {
      await navigator.clipboard.writeText(profile.code);
    } catch {
      // نسخ مش متاح
    }
  };

  return (
    <section id="profile" className="scroll-mt-[104px] py-10 sm:py-14">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <p className="eyebrow text-xs font-extrabold tracking-wide text-gold-dark">بروفايلي</p>
        <h2 className="font-display mt-1 text-2xl font-extrabold text-ink sm:text-3xl">بروفايلي</h2>

        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          {/* بياناتي */}
          <div className="card card-in p-5 sm:p-6" style={{ '--i': 0 } as CSSProperties}>
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <span className="icon-tile inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-gold-dark">
                  <UserRound className="h-6 w-6" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="font-display break-words text-lg font-extrabold text-ink">
                    {profile?.fullName ?? user.email?.split('@')[0] ?? 'لاعب'}
                  </p>
                  <button
                    type="button"
                    onClick={() => void copyCode()}
                    className="mt-0.5 inline-flex max-w-full items-center gap-1 whitespace-nowrap text-xs font-extrabold text-gold-dark"
                    aria-label="انسخ كود حسابك"
                  >
                    <span className="shrink-0">كود حسابك:</span> <span className="font-brand tracking-wide" dir="ltr">{profile?.code ?? '—'}</span>
                    <ClipboardCopy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </button>
                </div>
              </div>
              <button type="button" onClick={onEditProfile} className="btn-ghost min-h-[44px] shrink-0 px-3 text-xs sm:px-4">
                عدّل بياناتي
              </button>
            </div>

            <dl className="mt-5 space-y-3 border-t border-hairline pt-4 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="inline-flex shrink-0 items-center gap-1.5 font-bold text-muted">
                  <Gamepad2 className="h-4 w-4 text-gold" aria-hidden="true" />
                  اسمي داخل اللعبة
                </dt>
                <dd className="min-w-0 truncate font-extrabold text-ink" dir="ltr">{profile?.gameHandle ?? '—'}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="inline-flex shrink-0 items-center gap-1.5 font-bold text-muted">
                  <Phone className="h-4 w-4 text-gold" aria-hidden="true" />
                  الموبايل
                </dt>
                <dd className="min-w-0 truncate font-extrabold tabular-nums text-ink" dir="ltr">{profile?.phone ?? '—'}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="inline-flex shrink-0 items-center gap-1.5 font-bold text-muted">
                  <Mail className="h-4 w-4 text-gold" aria-hidden="true" />
                  الإيميل
                </dt>
                <dd className="max-w-[60%] truncate font-bold text-ink" dir="ltr">{profile?.email ?? user.email ?? '—'}</dd>
              </div>
            </dl>
          </div>

          {/* رصيدي المختصر */}
          <div className="card card-gold card-in p-5 sm:p-6" style={{ '--i': 1 } as CSSProperties}>
            <div className="flex items-center gap-3">
              <span className="icon-tile inline-flex h-12 w-12 items-center justify-center rounded-2xl text-gold-dark">
                <Wallet className="h-6 w-6" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-bold text-muted">رصيدك الحالي</p>
                <p className="font-brand text-3xl font-extrabold tabular-nums text-ink">
                  {formatCoins(profile?.balance ?? 0)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('balance')}
              className="btn-gold mt-5 min-h-[44px] w-full text-sm"
            >
              شوف رصيدك واشحن أو اسحب
            </button>

            <div className="mt-5 border-t border-hairline pt-4">
              <p className="text-sm font-extrabold text-ink">آخر حركات رصيدك</p>
              {loading ? (
                <p className="mt-2 text-sm font-bold text-muted">بنجيب حركاتك...</p>
              ) : transactions.length === 0 ? (
                <p className="mt-2 text-sm font-bold text-muted">مفيش حركات لسه.</p>
              ) : (
                <ul className="mt-2 divide-y divide-hairline">
                  {transactions.slice(0, 5).map((tx) => (
                    <li key={tx.id} className="py-2 text-sm">
                      <div className="flex items-center justify-between gap-3">
                        <span className="min-w-0 flex-1 break-words font-bold text-ink">{tx.label}</span>
                        <span className={`shrink-0 font-extrabold tabular-nums ${tx.direction === 'in' ? 'text-success' : 'text-danger'}`}>
                          {tx.direction === 'in' ? '+' : tx.direction === 'out' ? '−' : ''}
                          {formatCoins(tx.amount)}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs font-bold text-muted tabular-nums">
                        {formatArabicDateTime(tx.createdAtISO)}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        {/* بطولاتي */}
        <div className="card card-in mt-4 p-5 sm:p-6" style={{ '--i': 2 } as CSSProperties}>
          <p className="text-sm font-extrabold text-ink">بطولاتي</p>
          {loading ? (
            <p className="mt-2 text-sm font-bold text-muted">بنجيب بطولاتك...</p>
          ) : tournaments.length === 0 ? (
            <div className="mt-2">
              <p className="text-sm font-bold text-muted">مفيش بطولات لسه — احجز أول بطولة من قسم البطولات.</p>
              <button type="button" onClick={() => onNavigate('tournaments')} className="btn-gold mt-3 px-4 text-sm">
                شوف البطولات
              </button>
            </div>
          ) : (
            <ul className="mt-3 divide-y divide-hairline">
              {tournaments.map((t) => (
                <li key={t.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
                  <span className="font-bold text-ink">{t.title}</span>
                  <span className="pill-gold">{getGameCategoryLabel(t.category)}</span>
                  <span className="text-xs font-bold text-muted tabular-nums">
                    {formatArabicDateTime(t.dateTimeISO)}
                  </span>
                  <span className="text-xs font-bold text-muted tabular-nums">
                    {t.registeredCount} من {t.maxSpots} {getParticipantUnitLabel(t.category)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* طلباتي */}
        {(orders.length > 0 || cashouts.length > 0) && (
          <div className="card card-in mt-4 p-5 sm:p-6" style={{ '--i': 3 } as CSSProperties}>
            <p className="text-sm font-extrabold text-ink">طلباتي</p>
            <ul className="mt-3 divide-y divide-hairline">
              {orders.map((o) => (
                <li key={`o-${o.id}`} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
                  <span className="font-bold text-ink">{o.itemName} — متجر</span>
                  <span className="font-bold tabular-nums text-muted">{formatCoins(o.priceCoins)}</span>
                  <span className="rounded-full bg-gold/15 px-2.5 py-1 text-[11px] font-extrabold text-gold-dark">
                    {ORDER_STATUS_LABELS[o.status as keyof typeof ORDER_STATUS_LABELS] ?? 'مستني الشحن'}
                  </span>
                </li>
              ))}
              {cashouts.map((c) => (
                <li key={`c-${c.id}`} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
                  <span className="font-bold text-ink">سحب {formatCoins(c.coins)} — فودافون كاش</span>
                  <span className="font-bold tabular-nums text-muted">{c.egpAmount ?? ''} جنيه</span>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold ${
                      c.status === 'paid'
                        ? 'bg-success-bg text-success'
                        : c.status === 'rejected'
                          ? 'bg-danger-bg text-danger'
                          : 'bg-gold/15 text-gold-dark'
                    }`}
                  >
                    {CASHOUT_STATUS_LABELS[c.status as keyof typeof CASHOUT_STATUS_LABELS] ?? 'مستني'}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
