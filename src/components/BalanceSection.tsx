import { useState, type CSSProperties } from 'react';
import { Banknote, CheckCircle2, History, Loader2, Package, Wallet } from 'lucide-react';
import type { CashoutRequest, BalanceTransaction, MyProfile } from '../lib/playerApi';
import { isValidCashNumber, requestCashout } from '../lib/playerApi';
import {
  buildRechargeMessage,
  cashoutEgp,
  formatCoins,
  rechargeWhatsappUrl,
  CASHOUT_MIN_COINS,
  RECHARGE_PACKAGES,
  type RechargePackage,
} from '../utils/coins';
import { CASHOUT_STATUS_LABELS } from '../data/constants';
import { formatArabicDateTime } from '../utils/championshipLogic';

interface BalanceSectionProps {
  profile: MyProfile | null;
  transactions: BalanceTransaction[];
  cashouts: CashoutRequest[];
  loadingTransactions: boolean;
  onCashoutRequested: () => void;
}

export function BalanceSection({
  profile,
  transactions,
  cashouts,
  loadingTransactions,
  onCashoutRequested,
}: BalanceSectionProps) {
  const [coins, setCoins] = useState('100');
  const [cashNumber, setCashNumber] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [selectedPkg, setSelectedPkg] = useState<number | null>(null);
  const [rechargeMessage, setRechargeMessage] = useState<string | null>(null);

  const balance = profile?.balance ?? 0;
  // الرصيد المجهول بيتعرض «—» مش 0 — القاعدة المشتركة في lib/balanceGuard
  const balanceKnown = profile?.balance != null;
  const coinsNum = Number(coins) || 0;
  const egp = cashoutEgp(coinsNum);
  const cashNumberValid = isValidCashNumber(cashNumber);
  const amountValid = Number.isInteger(coinsNum) && coinsNum >= CASHOUT_MIN_COINS && coinsNum <= balance;
  // طلبات السحب اللي لسه مستنية — عملاتها محجوزة لحد ما الإدارة تخلّصها،
  // فالسيرفر بيرفض أي طلب جديد يتخطى الرصيد المتاح فعلًا.
  const pendingCashoutCoins = cashouts
    .filter((c) => c.status === 'pending')
    .reduce((sum, c) => sum + (c.coins ?? 0), 0);
  const availableCashoutCoins = Math.max(0, balance - pendingCashoutCoins);

  /** دوسة على باقة: أنيميشن على الكارت الأول، وبعدها بيفتح واتساب للدفع. */
  const handlePackageClick = (pkg: RechargePackage) => {
    if (selectedPkg !== null) return;
    // من غير كود مفيش واتساب: الإدارة مش هتعرف مين اللي دفع — اللاعب
    // يكمّل بياناته الأول عشان يطلع له كود، والـ uuid الداخلي ممنوع يتبعت.
    if (!profile?.code) {
      setRechargeMessage('معندكش كود حساب لسه — كمّل بياناتك من صفحة بروفايلي الأول، وبعدها دوس على الباقة تاني.');
      return;
    }
    setRechargeMessage(null);
    setSelectedPkg(pkg.coins);
    const url = rechargeWhatsappUrl(
      buildRechargeMessage(pkg.coins, pkg.bonus, profile?.code ?? null),
    );
    window.setTimeout(() => {
      window.open(url, '_blank', 'noopener,noreferrer');
      setSelectedPkg(null);
    }, 700);
  };

  const handleCashout = async () => {
    if (!amountValid || !cashNumberValid) return;
    setSubmitting(true);
    setMessage(null);
    try {
      const res = await requestCashout(coinsNum, cashNumber);
      setMessage({
        type: 'ok',
        text: `تم استلام طلبك — هتستلم ${res.egpAmount ?? egp} جنيه على رقمك، والطلب مستني لحد ما الإدارة ترسل الفلوس وتوافق.`,
      });
      setCoins('100');
      setCashNumber('');
      onCashoutRequested();
    } catch (err) {
      setMessage({ type: 'err', text: err instanceof Error ? err.message : 'الطلب مشتمش، حاول تاني.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="balance" className="scroll-mt-[104px] py-10 sm:py-14">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <p className="eyebrow text-xs font-extrabold tracking-wide text-gold-dark">رصيدي</p>
        <h2 className="font-display mt-1 text-2xl font-extrabold text-ink sm:text-3xl">
          رصيدك بالعملات
        </h2>

        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          {/* رصيدك الحالي */}
          <div className="card card-gold card-in p-5 sm:p-6" style={{ '--i': 0 } as CSSProperties}>
            <div className="flex items-center gap-3">
              <span className="icon-tile inline-flex h-11 w-11 items-center justify-center rounded-2xl text-gold-dark">
                <Wallet className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-bold text-muted">رصيدك الحالي</p>
                <p className="font-brand text-3xl font-extrabold tabular-nums text-ink">
                  {balanceKnown ? formatCoins(balance) : '—'}
                </p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              كل حاجة في الموقع بالعملات: اشتراك البطولات، جوائز البطولات،
              والشراء من المتجر. دوس على باقة من اللي تحت عشان تكمل الدفع على واتساب —
              {profile?.code
                ? `أو ابعت للمشرف كود حسابك (${profile.code}) وقيمة الشحن.`
                : 'أو كمّل بياناتك من صفحة بروفايلي عشان يطلع لك كود حسابك.'}
            </p>
            <p className="mt-2 text-sm font-bold text-muted">
              1 عملة = 1 جنيه وقت الشراء.
            </p>

            <div className="mt-5 border-t border-hairline pt-4">
              <p className="inline-flex items-center gap-1.5 text-sm font-extrabold text-ink">
                <Package className="h-4 w-4 text-gold" aria-hidden="true" />
                باقات الشحن
              </p>
              <ul className="mt-3 grid grid-cols-2 gap-2">
                {RECHARGE_PACKAGES.map((pkg) => {
                  const selected = selectedPkg === pkg.coins;
                  return (
                    <li key={pkg.coins} className="min-w-0">
                      <button
                        type="button"
                        onClick={() => handlePackageClick(pkg)}
                        aria-pressed={selected}
                        className={`flex min-h-[76px] w-full flex-col items-center justify-center rounded-xl border px-2 py-2.5 text-center transition-all duration-200 hover:-translate-y-0.5 active:scale-95 ${
                          selected
                            ? 'scale-[1.04] border-gold bg-gold/15 shadow-[0_0_0_2px_rgba(245,176,65,0.35)]'
                            : 'border-hairline bg-canvas hover:border-gold/60'
                        }`}
                      >
                        <span className="text-sm font-extrabold tabular-nums text-ink">
                          {formatCoins(pkg.coins)}
                        </span>
                        {pkg.bonus > 0 ? (
                          <span className="mt-0.5 text-xs font-bold text-success">
                            +{formatCoins(pkg.bonus)} هدية
                          </span>
                        ) : (
                          <span className="mt-0.5 text-xs font-bold text-muted">من غير هدية</span>
                        )}
                        {selected ? (
                          <span className="mt-0.5 text-xs font-extrabold text-gold-dark">
                            تم اختيار الباقة ✓
                          </span>
                        ) : (
                          <span className="mt-0.5 text-xs font-extrabold tabular-nums text-ink">
                            {pkg.coins} جنيه
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-2.5 text-[11px] font-semibold leading-relaxed text-muted">
                دوس على الباقة عشان تكمل الدفع على واتساب — هتدفع فودافون كاش في الشات،
                والإدارة بتشحن رصيدك بعد ما تتأكد من الدفع.
              </p>
              {rechargeMessage && (
                <p role="status" className="mt-2.5 rounded-xl bg-danger-bg px-3 py-2 text-xs font-bold text-danger">
                  {rechargeMessage}
                </p>
              )}
            </div>
          </div>

          {/* اسحب رصيدك فلوس */}
          <div className="card card-in p-5 sm:p-6" style={{ '--i': 1 } as CSSProperties}>
            <div className="flex items-center gap-3">
              <span className="icon-tile inline-flex h-11 w-11 items-center justify-center rounded-2xl text-gold-dark">
                <Banknote className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-lg font-extrabold text-ink">اسحب رصيدك فلوس</p>
                <p className="text-xs font-bold text-muted">
                  الحد الأدنى {CASHOUT_MIN_COINS} عملة — 1 عملة = 0.80 جنيه
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              <label className="block">
                <span className="text-xs font-extrabold text-muted">عدد العملات</span>
                <input
                  type="number"
                  inputMode="numeric"
                  min={CASHOUT_MIN_COINS}
                  max={Math.max(CASHOUT_MIN_COINS, Math.floor(balance))}
                  value={coins}
                  onChange={(e) => setCoins(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-hairline bg-surface px-3 py-3 text-sm font-bold tabular-nums text-ink placeholder:text-placeholder focus:border-gold focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="text-xs font-extrabold text-muted">رقم فودافون كاش</span>
                <input
                  type="tel"
                  inputMode="tel"
                  dir="ltr"
                  value={cashNumber}
                  onChange={(e) => setCashNumber(e.target.value)}
                  placeholder="01xxxxxxxxx"
                  className="mt-1.5 w-full rounded-xl border border-hairline bg-surface px-3 py-3 text-left text-sm font-bold tabular-nums text-ink placeholder:text-placeholder focus:border-gold focus:outline-none"
                />
              </label>

              <p className="rounded-xl bg-canvas px-4 py-3 text-sm font-bold text-ink tabular-nums">
                هتستلم: <strong>{egp} جنيه</strong> ({coinsNum || 0} عملة × 0.80)
              </p>

              {coinsNum > 0 && coinsNum < CASHOUT_MIN_COINS && (
                <p className="text-xs font-bold text-danger">
                  الحد الأدنى للسحب {CASHOUT_MIN_COINS} عملة.
                </p>
              )}
              {coinsNum > balance && (
                <p className="text-xs font-bold text-danger">العدد ده أكبر من رصيدك.</p>
              )}
              {cashNumber && !cashNumberValid && (
                <p className="text-xs font-bold text-danger">
                  اكتب رقم فودافون كاش صحيح (11 رقم وبيبدأ بـ 01).
                </p>
              )}
              {pendingCashoutCoins > 0 && (
                <p className="rounded-xl bg-gold/10 px-4 py-3 text-xs font-bold leading-relaxed text-gold-dark">
                  عندك طلبات سحب مستنية بمجموع {formatCoins(pendingCashoutCoins)} — المتاح
                  للسحب دلوقتي {formatCoins(availableCashoutCoins)}، والطلب الجديد لازم
                  يكون في حدوده.
                </p>
              )}

              {message && (
                <p
                  role="status"
                  className={`rounded-xl px-4 py-3 text-sm font-bold ${
                    message.type === 'ok' ? 'bg-success-bg text-success' : 'bg-danger-bg text-danger'
                  }`}
                >
                  {message.text}
                </p>
              )}

              <button
                type="button"
                onClick={() => void handleCashout()}
                disabled={submitting || !amountValid || !cashNumberValid}
                className="btn-gold w-full text-sm"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    بنبعت الطلب...
                  </>
                ) : (
                  'ابعت طلب السحب'
                )}
              </button>

              <p className="text-[11px] font-semibold leading-relaxed text-muted">
                الطلب هيفضل "مستني" لحد ما الإدارة ترسل الفلوس على رقمك وتوافق عليه —
                والخصم من رصيدك بيحصل لما الطلب يتوافق عليه بس.
              </p>
            </div>
          </div>
        </div>

        {/* طلبات السحب */}
        {cashouts.length > 0 && (
          <div className="card card-in mt-4 p-5 sm:p-6" style={{ '--i': 2 } as CSSProperties}>
            <p className="text-sm font-extrabold text-ink">طلبات السحب بتاعتك</p>
            <ul className="mt-3 divide-y divide-hairline">
              {cashouts.map((c) => (
                <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
                  <span className="font-bold text-ink tabular-nums">
                    {formatCoins(c.coins)} — {c.egpAmount ?? ''} جنيه
                  </span>
                  <span className="text-xs font-bold text-muted tabular-nums">
                    {formatArabicDateTime(c.createdAtISO)}
                  </span>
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

        {/* سجل الرصيد */}
        <div className="card card-in mt-4 p-5 sm:p-6" style={{ '--i': 3 } as CSSProperties}>
          <p className="inline-flex items-center gap-1.5 text-sm font-extrabold text-ink">
            <History className="h-4 w-4 text-gold" aria-hidden="true" />
            سجل رصيدك
          </p>
          {loadingTransactions ? (
            <p className="mt-3 text-sm font-bold text-muted">بنجيب سجل رصيدك...</p>
          ) : transactions.length === 0 ? (
            <p className="mt-3 text-sm font-bold text-muted">
              مفيش حركات على رصيدك لسه — أول شحن أو خصم هيظهر هنا.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-hairline">
              {transactions.map((tx) => (
                <li key={tx.id} className="py-2.5 text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <span className="min-w-0 flex-1 break-words font-bold text-ink">{tx.label}</span>
                    <span
                      className={`shrink-0 font-extrabold tabular-nums ${
                        tx.direction === 'in' ? 'text-success' : 'text-danger'
                      }`}
                    >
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
    </section>
  );
}
