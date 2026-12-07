import { ArrowDownLeft, ArrowUpRight, Loader2, LogIn, Wallet } from 'lucide-react';
import type { User as SupabaseUser } from '@supabase/supabase-js';
import type { BalanceTransaction, MyProfile } from '../lib/playerApi';
import { WHATSAPP_DIRECT_URL } from '../data/constants';
import { formatArabicDateTime } from '../utils/championshipLogic';

interface BalanceSectionProps {
  user: SupabaseUser | null;
  profile: MyProfile | null;
  transactions: BalanceTransaction[];
  loading: boolean;
  onSignIn: () => void;
}

export function BalanceSection({ user, profile, transactions, loading, onSignIn }: BalanceSectionProps) {
  return (
    <section id="balance" className="scroll-mt-20 py-10 sm:py-14">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <p className="text-xs font-extrabold tracking-wide text-[#A86F0C]">الرصيد</p>
        <h2 className="font-display mt-1 text-2xl font-extrabold text-[#0F172A] sm:text-3xl">رصيدي</h2>

        {!user ? (
          <div className="card mt-6 flex flex-col items-start gap-3 p-5 sm:p-6">
            <p className="inline-flex items-center gap-2 text-sm font-bold text-[#0F172A]">
              <LogIn className="h-4 w-4 text-[#F5B041]" aria-hidden="true" />
              سجّل دخول عشان تشوف رصيدك وسجل الحركات.
            </p>
            <button type="button" onClick={onSignIn} className="btn-gold px-5 text-sm">
              سجّل دخول
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-[280px_1fr]">
            <div className="card flex flex-col justify-between p-5">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#5C6B7F]">
                  <Wallet className="h-4 w-4 text-[#F5B041]" aria-hidden="true" />
                  الرصيد الحالي
                </span>
                {!loading && profile && profile.balance === null ? (
                  <div className="mt-2">
                    <p className="font-brand text-3xl font-extrabold text-[#5C6B7F]">—</p>
                    <p className="mt-1 text-xs font-bold text-[#D64545]">
                      مش قادرين نقرا رصيدك دلوقتي. حدّث الصفحة، ولو فضلت زي ما هي كلّمنا على واتساب
                      ومتحاولش تحجز قبل ما الرصيد يظهر.
                    </p>
                    <a
                      href={WHATSAPP_DIRECT_URL}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 inline-block text-xs font-extrabold text-[#A86F0C] underline"
                    >
                      كلّمنا على واتساب
                    </a>
                  </div>
                ) : (
                  <p className="font-brand mt-2 text-4xl font-extrabold tabular-nums text-[#0F172A]">
                    {loading ? '—' : (profile?.balance ?? 0).toLocaleString('en-US')}
                    <span className="font-sans text-sm font-bold text-[#5C6B7F]"> جنيه</span>
                  </p>
                )}
              </div>
              <div className="mt-4 border-t border-[#E3E9F1] pt-3 text-xs font-bold text-[#5C6B7F]">
                <p>
                  كود اللاعب:{' '}
                  <span className="font-brand text-base tracking-wide text-[#0F172A]" dir="ltr">
                    {profile?.code ?? '—'}
                  </span>
                </p>
                <p className="mt-1">الشحن بيتم من الإدارة أو وكيل الشحن، مش من الموقع.</p>
              </div>
            </div>

            <div className="card p-5">
              <p className="text-sm font-extrabold text-[#0F172A]">سجل الشحن والخصم</p>

              {loading ? (
                <p className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#5C6B7F]">
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  بنجيب حركاتك...
                </p>
              ) : transactions.length === 0 ? (
                <p className="mt-4 text-sm text-[#5C6B7F]">مفيش حركات على رصيدك لسه.</p>
              ) : (
                <ul className="mt-3 divide-y divide-[#E3E9F1]">
                  {transactions.map((tx) => {
                    const isIn = tx.direction === 'in';
                    const Icon = isIn ? ArrowDownLeft : ArrowUpRight;
                    return (
                      <li key={tx.id} className="flex items-center justify-between gap-3 py-3">
                        <span className="flex min-w-0 items-center gap-2.5">
                          <span
                            className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                              isIn ? 'bg-[#E9F7F0] text-[#1F8A5B]' : 'bg-[#FDEEEE] text-[#D64545]'
                            }`}
                          >
                            <Icon className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-bold text-[#0F172A]">
                              {tx.label ?? (isIn ? 'شحن رصيد' : 'خصم')}
                            </span>
                            <span className="block text-[11px] font-semibold text-[#5C6B7F] tabular-nums">
                              {formatArabicDateTime(tx.createdAtISO)}
                            </span>
                          </span>
                        </span>
                        <span
                          className={`shrink-0 text-sm font-extrabold tabular-nums ${
                            isIn ? 'text-[#1F8A5B]' : 'text-[#D64545]'
                          }`}
                        >
                          {isIn ? '+' : '−'}
                          {(tx.amount ?? 0).toLocaleString('en-US')}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
