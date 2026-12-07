// صفحات الموقع — كل قسم بقى صفحة لوحدها (بدل السكرول الطويل).
// التنقل براوتينج بالهاش (#/tournaments …) عشان يشتغل على GitHub Pages
// من غير سيرفر: الرجوع والتقدّم في المتصفح شغالين، والرابط العميق
// (أو تحديث الصفحة) بيفتح نفس الصفحة على طول.

export const ROUTE_IDS = [
  'tournaments',
  'booking',
  'balance',
  'store',
  'exchange',
  'profile',
  'progress',
] as const;

export type RouteId = (typeof ROUTE_IDS)[number];

export const ROUTES: { id: RouteId; label: string }[] = [
  { id: 'tournaments', label: 'البطولات' },
  { id: 'booking', label: 'الحجز' },
  { id: 'balance', label: 'رصيدي' },
  { id: 'store', label: 'المتجر' },
  { id: 'exchange', label: 'التبديل' },
  { id: 'profile', label: 'بروفايلي' },
  { id: 'progress', label: 'تقدمك' },
];

export function isRouteId(value: string): value is RouteId {
  return (ROUTE_IDS as readonly string[]).includes(value);
}

// يقبل #/tournaments (الجديد) و #tournaments (روابط قديمة)،
// وأي هاش غريب أو فاضي بيرجّع صفحة البطولات.
export function parseRoute(hash: string): RouteId {
  const raw = hash
    .replace(/^#\/?/, '')
    .split(/[?/]/)[0]
    .trim();
  return isRouteId(raw) ? raw : 'tournaments';
}

export function routeHref(id: RouteId): string {
  return `#/${id}`;
}
