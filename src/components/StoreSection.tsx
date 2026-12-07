import { useState } from 'react';
import { BadgeCheck, CheckCircle2, Loader2, ShoppingCart, Ticket, Zap } from 'lucide-react';
import type { StoreItem, StoreOrder } from '../lib/playerApi';
import { buyStoreItem, fetchMyOrders } from '../lib/playerApi';
import { formatCoins } from '../utils/coins';
import { ORDER_STATUS_LABELS } from '../data/constants';
import { formatArabicDateTime } from '../utils/championshipLogic';
import { EightBallIcon, FcMobileIcon } from './GameIcons';
import { classifyStoreItem, isGameCurrency, isRetiredPhysicalItem, type DigitalKind } from '../utils/store';

interface StoreSectionProps {
  items: StoreItem[];
  loading: boolean;
  loggedIn: boolean;
  /** The player's saved in-game name (user_profiles.game_handle). */
  gameHandle: string | null;
  onSignIn: () => void;
  onBought: () => void;
}

function ProductIcon({ kind }: { kind: DigitalKind }) {
  if (kind === 'fc-mobile') return <FcMobileIcon className="h-7 w-7" />;
  if (kind === 'pool') return <EightBallIcon className="h-7 w-7" />;
  if (kind === 'badge') return <BadgeCheck className="h-6 w-6" aria-hidden="true" />;
  return <Ticket className="h-6 w-6" aria-hidden="true" />;
}

function iconTileClass(kind: DigitalKind): string {
  if (kind === 'fc-mobile') return 'bg-violet-500/15 text-violet-600 dark:text-violet-400';
  if (kind === 'pool') return 'bg-sky-500/15 text-sky-600 dark:text-sky-400';
  return 'bg-gold/15 text-gold-dark';
}

export function StoreSection({ items, loading, loggedIn, gameHandle, onSignIn, onBought }: StoreSectionProps) {
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [buyingId, setBuyingId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [orders, setOrders] = useState<StoreOrder[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);

  // القفاز والطباشير اتشالوا بأمر المالك، بس الصفوف لسه في الجدول — بنخفيها هنا.
  const visibleItems = items.filter((item) => !isRetiredPhysicalItem(item.name));

  const handleBuy = async (item: StoreItem) => {
    if (!loggedIn) {
      onSignIn();
      return;
    }
    setBuyingId(item.id);
    setMessage(null);
    try {
      const res = await buyStoreItem(item.id);
      const digital = classifyStoreItem(item.name);
      const delivery = isGameCurrency(digital.kind)
        ? gameHandle
          ? `هيتشحن على اسمك داخل اللعبة (${gameHandle}) بعد ما الإدارة تأكد الطلب.`
          : 'ضيف اسمك داخل اللعبة من البروفايل عشان يوصلك الشحن.'
        : 'هيتفعّل على حسابك بعد ما الإدارة تأكد الطلب.';
      setMessage({
        type: 'ok',
        text: `تم الشراء — ${item.name ?? 'المنتج'}. ${delivery} ${res.newBalance === null ? '' : `رصيدك دلوقتي: ${formatCoins(res.newBalance)}`}`,
      });
      setConfirmId(null);
      onBought();
    } catch (err) {
      setMessage({ type: 'err', text: err instanceof Error ? err.message : 'الشراء مشتمش، حاول تاني.' });
    } finally {
      setBuyingId(null);
    }
  };

  const toggleOrders = async () => {
    const next = !ordersOpen;
    setOrdersOpen(next);
    if (next && loggedIn) {
      setOrdersLoading(true);
      try {
        setOrders(await fetchMyOrders());
      } finally {
        setOrdersLoading(false);
      }
    }
  };

  return (
    <section id="store" className="scroll-mt-20 py-10 sm:py-14">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <p className="text-xs font-extrabold tracking-wide text-gold-dark">المتجر الرقمي</p>
        <h2 className="font-display mt-1 text-2xl font-extrabold text-ink sm:text-3xl">
          اشتري بعملاتك
        </h2>
        <p className="mt-1 text-sm text-muted">
          كوينز وفلوس داخل الألعاب بس — مفيش منتجات ملموسة ولا شحن ولا توصيل. التسليم رقمي على
          اسمك داخل اللعبة.
        </p>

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

        {loading ? (
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2" aria-busy="true">
            {[1, 2].map((i) => (
              <div key={i} className="card h-44 animate-pulse" />
            ))}
          </div>
        ) : visibleItems.length === 0 ? (
          <div className="card mt-6 px-6 py-12 text-center">
            <p className="font-display text-lg font-extrabold text-ink">المتجر لسه فاضي</p>
            <p className="mt-2 text-sm text-muted">أول ما تنزل منتجات جديدة هتظهر هنا.</p>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {visibleItems.map((item) => {
              const outOfStock = item.stock === 0;
              const confirming = confirmId === item.id;
              const digital = classifyStoreItem(item.name);
              const gameCurrency = isGameCurrency(digital.kind);
              const deliveryNote = gameCurrency
                ? gameHandle
                  ? `التسليم رقمي على: ${gameHandle}`
                  : 'التسليم رقمي — ضيف اسمك داخل اللعبة من البروفايل'
                : 'بيتفعّل على حسابك بعد تأكيد الطلب';
              return (
                <article key={item.id} className="card flex flex-col justify-between p-5">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl ${iconTileClass(digital.kind)}`}
                      >
                        <ProductIcon kind={digital.kind} />
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-gold/15 px-2.5 py-1 text-[11px] font-extrabold text-gold-dark">
                        <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                        تسليم رقمي
                      </span>
                    </div>
                    {digital.amount ? (
                      <>
                        <p className="font-brand mt-3 text-3xl font-extrabold tabular-nums text-ink" dir="ltr">
                          {digital.amount}
                        </p>
                        <p className="mt-1 text-sm font-extrabold text-muted">{digital.gameLabel}</p>
                      </>
                    ) : (
                      <h3 className="font-display mt-3 text-lg font-extrabold text-ink">{item.name}</h3>
                    )}
                    {item.description && (
                      <p className="mt-1 text-sm leading-relaxed text-muted">{item.description}</p>
                    )}
                    <p className="mt-2 text-xs font-bold text-muted">{deliveryNote}</p>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3 border-t border-hairline pt-4">
                    <span className="font-brand text-2xl font-extrabold tabular-nums text-ink">
                      {formatCoins(item.priceCoins)}
                    </span>
                    {confirming ? (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => void handleBuy(item)}
                          disabled={buyingId === item.id}
                          className="btn-gold min-h-[44px] px-4 text-xs"
                        >
                          {buyingId === item.id ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                              بنشتري...
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                              تأكيد — اخصم {formatCoins(item.priceCoins)}
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmId(null)}
                          className="btn-ghost min-h-[44px] px-4 text-xs"
                        >
                          إلغاء
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          if (!loggedIn) {
                            onSignIn();
                            return;
                          }
                          setConfirmId(item.id);
                        }}
                        disabled={outOfStock}
                        className="btn-gold min-h-[44px] px-5 text-sm"
                      >
                        <ShoppingCart className="h-4 w-4" aria-hidden="true" />
                        {outOfStock ? 'خلص' : 'اشتري'}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {loggedIn && (
          <div className="card mt-4 p-5">
            <button
              type="button"
              onClick={() => void toggleOrders()}
              aria-expanded={ordersOpen}
              className="flex min-h-[44px] w-full items-center justify-between text-sm font-extrabold text-ink"
            >
              <span>طلباتي من المتجر</span>
              <span className="text-xs font-bold text-gold-dark">{ordersOpen ? 'إخفاء' : 'عرض'}</span>
            </button>
            {ordersOpen && (
              ordersLoading ? (
                <p className="mt-3 text-sm font-bold text-muted">بنجيب طلباتك...</p>
              ) : orders.length === 0 ? (
                <p className="mt-3 text-sm font-bold text-muted">مفيش طلبات لسه — أول شراء هيظهر هنا.</p>
              ) : (
                <ul className="mt-3 divide-y divide-hairline">
                  {orders.map((o) => (
                    <li key={o.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
                      <span className="font-bold text-ink">{o.itemName}</span>
                      <span className="font-bold tabular-nums text-muted">{formatCoins(o.priceCoins)}</span>
                      <span className="text-xs font-bold text-muted tabular-nums">
                        {formatArabicDateTime(o.createdAtISO)}
                      </span>
                      <span className="rounded-full bg-gold/15 px-2.5 py-1 text-[11px] font-extrabold text-gold-dark">
                        {ORDER_STATUS_LABELS[o.status as keyof typeof ORDER_STATUS_LABELS] ?? 'مستني الشحن'}
                      </span>
                    </li>
                  ))}
                </ul>
              )
            )}
          </div>
        )}
      </div>
    </section>
  );
}
