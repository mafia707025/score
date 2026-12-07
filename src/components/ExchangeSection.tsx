import { useEffect, useState } from 'react';
import {
  Banknote,
  CheckCircle2,
  DollarSign,
  Gamepad2,
  Loader2,
  LogIn,
  RefreshCw,
  Zap,
} from 'lucide-react';
import type { User as SupabaseUser } from '@supabase/supabase-js';
import type {
  ExchangeMethod,
  ExchangeRequest,
  MyProfile,
  TopupOrder,
  TopupPackage,
} from '../lib/playerApi';
import {
  buyTopupPackage,
  fetchMyExchanges,
  fetchMyTopupOrders,
  fetchTopupPackages,
  isValidCashNumber,
  isValidPaypalEmail,
  requestExchange,
} from '../lib/playerApi';
import {
  cashoutEgp,
  formatCoins,
  paypalUsd,
  CASHOUT_MIN_COINS,
  PAYPAL_COINS_PER_USD,
  PAYPAL_MIN_COINS,
  PAYPAL_MIN_USD,
} from '../utils/coins';
import { CASHOUT_STATUS_LABELS, EXCHANGE_METHOD_LABELS, TOPUP_ORDER_STATUS_LABELS } from '../data/constants';
import { formatArabicDateTime } from '../utils/championshipLogic';

type MethodTab = ExchangeMethod | 'topup';

const METHOD_TABS: { id: MethodTab; label: string; hint: string }[] = [
  { id: 'vodafone_cash', label: 'فودافون كاش', hint: 'فلوس على رقمك' },
  { id: 'instant', label: 'سحب فوري', hint: 'أولوية للإدارة' },
  { id: 'paypal', label: 'باي بال', hint: 'دولار على إيميلك' },
  { id: 'topup', label: 'شحن لعبة', hint: 'عملات داخل اللعبة' },
];

function methodIcon(id: MethodTab) {
  switch (id) {
    case 'vodafone_cash':
      return <Banknote className="h-5 w-5" aria-hidden="true" />;
    case 'instant':
      return <Zap className="h-5 w-5" aria-hidden="true" />;
    case 'paypal':
      return <DollarSign className="h-5 w-5" aria-hidden="true" />;
    case 'topup':
      return <Gamepad2 className="h-5 w-5" aria-hidden="true" />;
  }
}

interface ExchangeSectionProps {
  user: SupabaseUser | null;
  profile: MyProfile | null;
  loggedIn: boolean;
  onSignIn: () => void;
  onExchangeRequested: () => void;
}

export function ExchangeSection({
  user,
  profile,
  loggedIn,
  onSignIn,
  onExchangeRequested,
}: ExchangeSectionProps) {
  const [method, setMethod] = useState<MethodTab>('vodafone_cash');
  const [packages, setPackages] = useState<TopupPackage[]>([]);
  const [packagesLoading, setPackagesLoading] = useState(true);
  const [exchanges, setExchanges] = useState<ExchangeRequest[]>([]);
  const [topupOrders, setTopupOrders] = useState<TopupOrder[]>([]);
  const [listsLoading, setListsLoading] = useState(false);
  const [listsOpen, setListsOpen] = useState(false);

  const [coins, setCoins] = useState('100');
  const [target, setTarget] = useState('');
  const [selectedPackageId, setSelectedPackageId] = useState<string | null>(null);
  const [gameId, setGameId] = useState('');
  const [confirmTopup, setConfirmTopup] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const balance = profile?.balance ?? 0;
  const coinsNum = Number(coins) || 0;
  // طلبات التبديل/السحب اللي لسه مستنية — عملاتها محجوزة لحد ما الإدارة
  // تخلّصها، فالسيرفر بيرفض أي طلب جديد يتخطى الرصيد المتاح فعلًا.
  const pendingExchangeCoins = exchanges
    .filter((x) => x.status === 'pending')
    .reduce((sum, x) => sum + (x.coins ?? 0), 0);
  const availableExchangeCoins = Math.max(0, balance - pendingExchangeCoins);

  const isTopup = method === 'topup';
  const minCoins = method === 'paypal' ? PAYPAL_MIN_COINS : CASHOUT_MIN_COINS;
  const targetValid = method === 'paypal' ? isValidPaypalEmail(target) : isValidCashNumber(target);
  const amountValid =
    Number.isInteger(coinsNum) && coinsNum >= minCoins && coinsNum <= balance;

  const selectedPackage = packages.find((p) => p.id === selectedPackageId) ?? null;
  const gameIdValid = gameId.trim().length >= 2;
  const topupValid =
    Boolean(selectedPackage) && gameIdValid && (selectedPackage?.priceCoins ?? 0) <= balance;

  useEffect(() => {
    let mounted = true;
    setPackagesLoading(true);
    fetchTopupPackages()
      .then((items) => {
        if (mounted) setPackages(items);
      })
      .finally(() => {
        if (mounted) setPackagesLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!user) {
      setExchanges([]);
      setTopupOrders([]);
      return;
    }
    let mounted = true;
    setListsLoading(true);
    Promise.all([fetchMyExchanges(), fetchMyTopupOrders()])
      .then(([ex, orders]) => {
        if (!mounted) return;
        setExchanges(ex);
        setTopupOrders(orders);
      })
      .finally(() => {
        if (mounted) setListsLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [user]);

  const refreshLists = async () => {
    if (!user) return;
    const [ex, orders] = await Promise.all([fetchMyExchanges(), fetchMyTopupOrders()]);
    setExchanges(ex);
    setTopupOrders(orders);
  };

  const handleExchange = async () => {
    if (!amountValid || !targetValid || isTopup) return;
    setSubmitting(true);
    setMessage(null);
    try {
      const res = await requestExchange(coinsNum, method as ExchangeMethod, target);
      const payoutText =
        res.payoutCurrency === 'USD'
          ? `$${res.payoutAmount ?? paypalUsd(coinsNum)}`
          : `${res.payoutAmount ?? cashoutEgp(coinsNum)} جنيه`;
      setMessage({
        type: 'ok',
        text: `تم استلام طلبك — هتستلم ${payoutText}، والطلب مستني لحد ما الإدارة ترسل وتوافق.`,
      });
      setCoins(method === 'paypal' ? String(PAYPAL_MIN_COINS) : '100');
      setTarget('');
      await refreshLists();
      onExchangeRequested();
    } catch (err) {
      setMessage({ type: 'err', text: err instanceof Error ? err.message : 'الطلب مشتمش، حاول تاني.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleTopup = async () => {
    if (!selectedPackage || !topupValid) return;
    setSubmitting(true);
    setMessage(null);
    try {
      await buyTopupPackage(selectedPackage.id, gameId);
      setMessage({
        type: 'ok',
        text: `تم الشراء — اتخصم ${formatCoins(selectedPackage.priceCoins)} من رصيدك، والشحن هيوصلك في اللعبة بعد ما الإدارة تنفذ الطلب.`,
      });
      setConfirmTopup(false);
      setSelectedPackageId(null);
      setGameId('');
      await refreshLists();
      onExchangeRequested();
    } catch (err) {
      setMessage({ type: 'err', text: err instanceof Error ? err.message : 'الشراء مشتمش، حاول تاني.' });
    } finally {
      setSubmitting(false);
    }
  };

  const switchMethod = (next: MethodTab) => {
    setMethod(next);
    setMessage(null);
    setConfirmTopup(false);
    setCoins(next === 'paypal' ? String(PAYPAL_MIN_COINS) : '100');
    setTarget('');
  };

  return (
    <section id="exchange" className="scroll-mt-[104px] py-10 sm:py-14">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <p className="eyebrow text-xs font-extrabold tracking-wide text-gold-dark">التبديل</p>
        <h2 className="font-display mt-1 text-2xl font-extrabold text-ink sm:text-3xl">
          بدّل عملاتك
        </h2>
        <p className="mt-1 text-sm text-muted">
          حوّل العملات اللي كسبتها لفلوس على فودافون كاش أو باي بال، أو اشحن عملات داخل اللعبة.
        </p>

        {!loggedIn ? (
          <div className="card mt-6 flex flex-col items-start gap-3 p-5 sm:p-6">
            <p className="inline-flex items-center gap-2 text-sm font-bold text-ink">
              <LogIn className="h-4 w-4 text-gold" aria-hidden="true" />
              سجّل دخول الأول عشان تبدّل عملاتك.
            </p>
            <button type="button" onClick={onSignIn} className="btn-gold px-5 text-sm">
              سجّل دخول
            </button>
          </div>
        ) : (
          <>
            {/* اختيار طريقة التبديل */}
            <div className="mt-6 grid grid-cols-2 gap-2 lg:grid-cols-4" role="tablist" aria-label="طرق التبديل">
              {METHOD_TABS.map((tab) => {
                const active = method === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => switchMethod(tab.id)}
                    className={`flex min-h-[64px] flex-col items-start justify-center gap-1 rounded-2xl border px-3 py-3 text-start transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.98] ${
                      active
                        ? 'border-gold bg-gradient-to-b from-gold/20 to-gold/10 text-ink shadow-[0_6px_18px_rgba(245,176,65,0.25)]'
                        : 'border-hairline bg-surface text-ink hover:border-gold/60'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5 text-sm font-extrabold">
                      <span className="text-gold-dark">{methodIcon(tab.id)}</span>
                      {tab.label}
                    </span>
                    <span className="text-[11px] font-bold text-muted">{tab.hint}</span>
                  </button>
                );
              })}
            </div>

            {message && (
              <p
                role="status"
                className={`mt-5 rounded-xl px-4 py-3 text-sm font-bold ${
                  message.type === 'ok' ? 'bg-success-bg text-success' : 'bg-danger-bg text-danger'
                }`}
              >
                {message.text}
              </p>
            )}

            {/* فورم السحب (فودافون / فوري / باي بال) */}
            {!isTopup && (
              <div className="card card-in mt-4 p-5 sm:p-6">
                <p className="text-lg font-extrabold text-ink">
                  {method === 'instant' ? 'سحب فوري' : method === 'paypal' ? 'سحب باي بال' : 'سحب فودافون كاش'}
                </p>
                <p className="mt-1 text-xs font-bold text-muted">
                  {method === 'paypal'
                    ? `${PAYPAL_COINS_PER_USD} عملة = 1$ — الحد الأدنى $${PAYPAL_MIN_USD} (${PAYPAL_MIN_COINS} عملة)`
                    : `1 عملة = 0.80 جنيه — الحد الأدنى ${CASHOUT_MIN_COINS} عملة`}
                </p>

                {method === 'instant' && (
                  <p className="mt-3 rounded-xl bg-gold/10 px-4 py-3 text-sm font-bold text-gold-dark">
                    الفوري بيتبعت أول ما الإدارة توافق — مفيش دفع أوتوماتيك لسه، والإدارة بتشوف طلبك قبل باقي الطلبات.
                  </p>
                )}

                <div className="mt-4 space-y-3">
                  <label className="block">
                    <span className="text-xs font-extrabold text-muted">عدد العملات</span>
                    <input
                      type="number"
                      inputMode="numeric"
                      min={minCoins}
                      max={Math.max(minCoins, Math.floor(balance))}
                      value={coins}
                      onChange={(e) => setCoins(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-hairline bg-surface px-3 py-3 text-sm font-bold tabular-nums text-ink placeholder:text-placeholder focus:border-gold focus:outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-extrabold text-muted">
                      {method === 'paypal' ? 'إيميل باي بال' : 'رقم فودافون كاش'}
                    </span>
                    <input
                      type={method === 'paypal' ? 'email' : 'tel'}
                      inputMode={method === 'paypal' ? 'email' : 'tel'}
                      dir="ltr"
                      value={target}
                      onChange={(e) => setTarget(e.target.value)}
                      placeholder={method === 'paypal' ? 'name@example.com' : '01xxxxxxxxx'}
                      className="mt-1.5 w-full rounded-xl border border-hairline bg-surface px-3 py-3 text-left text-sm font-bold tabular-nums text-ink placeholder:text-placeholder focus:border-gold focus:outline-none"
                    />
                  </label>

                  <p className="rounded-xl bg-canvas px-4 py-3 text-sm font-bold text-ink tabular-nums">
                    {method === 'paypal' ? (
                      <>
                        هتستلم: <strong dir="ltr">${paypalUsd(coinsNum)}</strong> ({coinsNum || 0} عملة ÷ {PAYPAL_COINS_PER_USD})
                      </>
                    ) : (
                      <>
                        هتستلم: <strong>{cashoutEgp(coinsNum)} جنيه</strong> ({coinsNum || 0} عملة × 0.80)
                      </>
                    )}
                  </p>

                  {coinsNum > 0 && coinsNum < minCoins && (
                    <p className="text-xs font-bold text-danger">
                      الحد الأدنى للسحب {method === 'paypal' ? `$${PAYPAL_MIN_USD} (${PAYPAL_MIN_COINS} عملة)` : `${CASHOUT_MIN_COINS} عملة`}.
                    </p>
                  )}
                  {coinsNum > balance && (
                    <p className="text-xs font-bold text-danger">العدد ده أكبر من رصيدك ({formatCoins(balance)}).</p>
                  )}
                  {target && !targetValid && (
                    <p className="text-xs font-bold text-danger">
                      {method === 'paypal'
                        ? 'اكتب إيميل باي بال صحيح.'
                        : 'اكتب رقم فودافون كاش صحيح (11 رقم وبيبدأ بـ 01).'}
                    </p>
                  )}
                  {pendingExchangeCoins > 0 && (
                    <p className="rounded-xl bg-gold/10 px-4 py-3 text-xs font-bold leading-relaxed text-gold-dark">
                      عندك طلبات تبديل مستنية بمجموع {formatCoins(pendingExchangeCoins)} — المتاح
                      للتبديل دلوقتي {formatCoins(availableExchangeCoins)}، والطلب الجديد لازم
                      يكون في حدوده.
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={() => void handleExchange()}
                    disabled={submitting || !amountValid || !targetValid}
                    className="btn-gold w-full text-sm"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        بنبعت الطلب...
                      </>
                    ) : (
                      'ابعت طلب التبديل'
                    )}
                  </button>
                  <p className="text-[11px] font-semibold leading-relaxed text-muted">
                    الطلب هيفضل "مستني" لحد ما الإدارة ترسل الفلوس وتوافق عليه — والخصم من رصيدك بيحصل لما الطلب يتوافق عليه بس.
                  </p>
                </div>
              </div>
            )}

            {/* شحن عملات داخل الألعاب */}
            {isTopup && (
              <div className="card card-in mt-4 p-5 sm:p-6">
                <p className="text-lg font-extrabold text-ink">شحن عملات داخل اللعبة</p>
                <p className="mt-1 text-xs font-bold text-muted">
                  اختار الباقة واكتب الـ ID بتاعك داخل اللعبة — الخصم بيحصل على طول، والشحن بيوصلك بعد ما الإدارة تنفذ الطلب.
                </p>

                {packagesLoading ? (
                  <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2" aria-busy="true">
                    {[1, 2].map((i) => (
                      <div key={i} className="h-28 animate-pulse rounded-2xl bg-surface-2" />
                    ))}
                  </div>
                ) : packages.length === 0 ? (
                  <p className="mt-5 rounded-xl bg-canvas px-4 py-3 text-sm font-bold text-muted">
                    مفيش باقات شحن نازلة دلوقتي — أول ما تنزل هتظهر هنا.
                  </p>
                ) : (
                  <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {packages.map((pkg) => {
                      const selected = selectedPackageId === pkg.id;
                      return (
                        <button
                          key={pkg.id}
                          type="button"
                          onClick={() => {
                            setSelectedPackageId(pkg.id);
                            setConfirmTopup(false);
                            setMessage(null);
                          }}
                          aria-pressed={selected}
                          className={`flex min-h-[88px] flex-col items-start justify-center gap-1 rounded-2xl border px-4 py-3 text-start transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.98] ${
                            selected
                              ? 'border-gold bg-gradient-to-b from-gold/20 to-gold/10 shadow-[0_6px_18px_rgba(245,176,65,0.25)]'
                              : 'border-hairline bg-canvas hover:border-gold/60'
                          }`}
                        >
                          <span className="pill-gold">{pkg.game ?? 'لعبة'}</span>
                          <span className="text-sm font-extrabold text-ink">{pkg.title}</span>
                          <span className="text-xs font-bold text-muted tabular-nums" dir="ltr">
                            {pkg.inGameAmount}
                          </span>
                          <span className="text-sm font-extrabold tabular-nums text-ink">
                            {formatCoins(pkg.priceCoins)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {selectedPackage && (
                  <div className="mt-4 space-y-3 rounded-2xl border border-hairline bg-canvas p-4">
                    <p className="text-sm font-extrabold text-ink">
                      {selectedPackage.title} — {formatCoins(selectedPackage.priceCoins)}
                    </p>
                    <label className="block">
                      <span className="text-xs font-extrabold text-muted">الـ ID بتاعك داخل اللعبة</span>
                      <input
                        type="text"
                        dir="ltr"
                        value={gameId}
                        onChange={(e) => setGameId(e.target.value)}
                        placeholder="مثال: Ahmed_FC_99"
                        className="mt-1.5 w-full rounded-xl border border-hairline bg-surface px-3 py-3 text-left text-sm font-bold text-ink placeholder:text-placeholder focus:border-gold focus:outline-none"
                      />
                    </label>
                    {gameId && !gameIdValid && (
                      <p className="text-xs font-bold text-danger">اكتب الـ ID بتاعك داخل اللعبة.</p>
                    )}
                    {(selectedPackage.priceCoins ?? 0) > balance && (
                      <p className="text-xs font-bold text-danger">
                        سعر الباقة أكبر من رصيدك ({formatCoins(balance)}).
                      </p>
                    )}

                    {confirmTopup ? (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => void handleTopup()}
                          disabled={submitting || !topupValid}
                          className="btn-gold min-h-[44px] flex-1 text-xs"
                        >
                          {submitting ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                              بنشتري...
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                              تأكيد — اخصم {formatCoins(selectedPackage.priceCoins)}
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmTopup(false)}
                          className="btn-ghost min-h-[44px] px-4 text-xs"
                        >
                          إلغاء
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmTopup(true)}
                        disabled={!topupValid}
                        className="btn-gold min-h-[44px] w-full text-sm"
                      >
                        اشتري الشحن
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* طلباتي */}
            <div className="card card-in mt-4 p-5 sm:p-6">
              <button
                type="button"
                onClick={() => setListsOpen((prev) => !prev)}
                aria-expanded={listsOpen}
                className="flex min-h-[44px] w-full items-center justify-between text-sm font-extrabold text-ink"
              >
                <span className="inline-flex items-center gap-1.5">
                  <RefreshCw className="h-4 w-4 text-gold" aria-hidden="true" />
                  طلبات التبديل بتاعتي
                </span>
                <span className="text-xs font-bold text-gold-dark">{listsOpen ? 'إخفاء' : 'عرض'}</span>
              </button>
              {listsOpen && (
                listsLoading ? (
                  <p className="mt-3 text-sm font-bold text-muted">بنجيب طلباتك...</p>
                ) : exchanges.length === 0 && topupOrders.length === 0 ? (
                  <p className="mt-3 text-sm font-bold text-muted">
                    مفيش طلبات تبديل لسه — أول طلب هيظهر هنا.
                  </p>
                ) : (
                  <ul className="mt-3 divide-y divide-hairline">
                    {exchanges.map((x) => (
                      <li key={x.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
                        <span className="font-bold text-ink">
                          {EXCHANGE_METHOD_LABELS[x.method as keyof typeof EXCHANGE_METHOD_LABELS] ?? 'تبديل'} — {formatCoins(x.coins)}
                        </span>
                        <span className="font-bold tabular-nums text-muted" dir="ltr">
                          {x.payoutCurrency === 'USD' ? `$${x.payoutAmount ?? ''}` : `${x.payoutAmount ?? ''} جنيه`}
                        </span>
                        {x.target && (
                          <span className="max-w-full truncate text-xs font-bold text-muted" dir="ltr">
                            {x.target}
                          </span>
                        )}
                        <span className="text-xs font-bold text-muted tabular-nums">
                          {formatArabicDateTime(x.createdAtISO)}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold ${
                            x.status === 'paid'
                              ? 'bg-success-bg text-success'
                              : x.status === 'rejected'
                                ? 'bg-danger-bg text-danger'
                                : 'bg-gold/15 text-gold-dark'
                          }`}
                        >
                          {CASHOUT_STATUS_LABELS[x.status as keyof typeof CASHOUT_STATUS_LABELS] ?? 'مستني'}
                        </span>
                      </li>
                    ))}
                    {topupOrders.map((o) => (
                      <li key={o.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
                        <span className="font-bold text-ink">
                          شحن {o.game ?? 'لعبة'} — {o.title}
                        </span>
                        <span className="font-bold tabular-nums text-muted">{formatCoins(o.priceCoins)}</span>
                        <span className="min-w-0 break-all text-xs font-bold text-muted" dir="ltr">{o.gameId}</span>
                        <span className="text-xs font-bold text-muted tabular-nums">
                          {formatArabicDateTime(o.createdAtISO)}
                        </span>
                        <span className="rounded-full bg-gold/15 px-2.5 py-1 text-[11px] font-extrabold text-gold-dark">
                          {TOPUP_ORDER_STATUS_LABELS[o.status as keyof typeof TOPUP_ORDER_STATUS_LABELS] ?? 'مستني'}
                        </span>
                      </li>
                    ))}
                  </ul>
                )
              )}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
