// Digital store helpers — the store sells digital products only (game coins /
// in-game money, plus MuRex vouchers and badges). No physical products.
// Classification is by product name, because store_items has no game column.

export type DigitalKind = 'fc-mobile' | 'pool' | 'voucher' | 'badge';

export interface DigitalProduct {
  kind: DigitalKind;
  /** Big display amount, e.g. "1,000 كوينز" — null for vouchers/badges. */
  amount: string | null;
  /** Game label for game-currency items, e.g. "فيفا موبايل". */
  gameLabel: string | null;
}

const AMOUNT_RE = /(\d[\d,]*)\s*(كوينز|كوين|كاش)/;

function formatAmountNumber(raw: string): string {
  const n = Number(raw.replace(/,/g, ''));
  return Number.isFinite(n) ? n.toLocaleString('en-US') : raw;
}

export function classifyStoreItem(name: string | null): DigitalProduct {
  const n = name ?? '';
  if (n.includes('فيفا')) {
    const m = n.match(AMOUNT_RE);
    return {
      kind: 'fc-mobile',
      amount: m ? `${formatAmountNumber(m[1])} كوينز` : null,
      gameLabel: 'فيفا موبايل',
    };
  }
  if (n.includes('بلياردو')) {
    const m = n.match(AMOUNT_RE);
    return {
      kind: 'pool',
      amount: m ? `${formatAmountNumber(m[1])} كاش` : null,
      gameLabel: 'بلياردو موبايل',
    };
  }
  if (n.includes('قسيمة')) return { kind: 'voucher', amount: null, gameLabel: null };
  if (n.includes('شارة')) return { kind: 'badge', amount: null, gameLabel: null };
  // Unknown item — treat as a generic MuRex digital product.
  return { kind: 'voucher', amount: null, gameLabel: null };
}

/**
 * المنتجات الملموسة اللي اتشالت بأمر المالك (القفاز والطباشير).
 * الصفوف دي لسه موجودة في `store_items` بـ is_active=true، والتصنيف بالاسم
 * بيعتبرها "بلياردو" فبتطلع كأنها كاش داخل اللعبة — فالواجهة بتخفيها هنا
 * لحد ما تتمسح من الداتابيز (أو تتحوّل is_active=false).
 */
const RETIRED_PHYSICAL_NAME_RE = /قفاز|طباشير/;

export function isRetiredPhysicalItem(name: string | null): boolean {
  return RETIRED_PHYSICAL_NAME_RE.test(name ?? '');
}

/** True when the product is game currency delivered in-game. */
export function isGameCurrency(kind: DigitalKind): boolean {
  return kind === 'fc-mobile' || kind === 'pool';
}
