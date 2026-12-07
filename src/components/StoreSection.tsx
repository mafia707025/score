import { useState } from 'react';
import { CheckCircle2, Loader2, ShoppingBag, ShoppingCart } from 'lucide-react';
import type { StoreItem, StoreOrder } from '../lib/playerApi';
import { buyStoreItem, fetchMyOrders } from '../lib/playerApi';
import { formatCoins } from '../utils/coins';
import { ORDER_STATUS_LABELS } from '../data/constants';
import { formatArabicDateTime } from '../utils/championshipLogic';

interface StoreSectionProps {
  items: StoreItem[];
  loading: boolean;
  loggedIn: boolean;
  onSignIn: () => void;
  onBought: () => void;
}

export function StoreSection({ items, loading, loggedIn, onSignIn, onBought }: StoreSectionProps) {
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [buyingId, setBuyingId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [orders, setOrders] = useState<StoreOrder[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);

  const handleBuy = async (item: StoreItem) => {
    if (!loggedIn) {
      onSignIn();
      return;
    }
    setBuyingId(item.id);
    setMessage(null);
    try {
      const res = await buyStoreItem(item.id);
      setMessage({
        type: 'ok',
        text: `تم الشراء — ${item.name ?? 'المنتج'} بقى بتاعك. ${res.newBalance === null ? '' : `رصيدك دلوقتي: ${formatCoins(res.newBalance)}`}`,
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
        <p className="text-xs font-extrabold tracking-wide text-gold-dark">المتجر</p>
        <h2 className="font-display mt-1 text-2xl font-extrabold text-ink sm:text-3xl">
          اشتري بعملاتك
        </h2>
        <p className="mt-1 text-sm text-muted">
          حوّل العملات اللي كسبتها في البطولات لمنتجات — الشراء بيخصم من رصيدك على طول.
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
              <div key={i} className="card h-40 animate-pulse" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="card mt-6 px-6 py-12 text-center">
            <p className="font-display text-lg font-extrabold text-ink">المتجر لسه فاضي</p>
            <p className="mt-2 text-sm text-muted">أول ما تنزل منتجات جديدة هتظهر هنا.</p>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {items.map((item) => {
              const outOfStock = item.stock === 0;
              const confirming = confirmId === item.id;
              return (
                <article key={item.id} className="card flex flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gold/15 text-gold-dark">
                        <ShoppingBag className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="font-brand text-2xl font-extrabold tabular-nums text-ink">
                        {formatCoins(item.priceCoins)}
                      </span>
                    </div>
                    <h3 className="font-display mt-3 text-lg font-extrabold text-ink">{item.name}</h3>
                    {item.description && (
                      <p className="mt-1 text-sm leading-relaxed text-muted">{item.description}</p>
                    )}
                    <p className="mt-2 text-xs font-bold text-muted">
                      {outOfStock ? 'خلص من المخزون' : item.stock > 0 ? `متاح: ${item.stock}` : 'متاح'}
                    </p>
                  </div>

                  {confirming ? (
                    <div className="mt-4 flex gap-2">
                      <button
                        type="button"
                        onClick={() => void handleBuy(item)}
                        disabled={buyingId === item.id}
                        className="btn-gold min-h-[44px] flex-1 text-xs"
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
                      className="btn-gold mt-4 min-h-[44px] w-full text-sm"
                    >
                      <ShoppingCart className="h-4 w-4" aria-hidden="true" />
                      {outOfStock ? 'خلص' : 'اشتري'}
                    </button>
                  )}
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
                        {ORDER_STATUS_LABELS[o.status as keyof typeof ORDER_STATUS_LABELS] ?? 'مستني التوصيل'}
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
