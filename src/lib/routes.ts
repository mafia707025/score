// صفحات الموقع — MuRex v2.0: منصة مجتمع للمطورين.
// كل قسم بقى صفحة لوحدها بالهاش راوتينج (#/home …) عشان يشتغل على
// GitHub Pages من غير سيرفر: الرجوع والتقدّم في المتصفح شغالين،
// والرابط العميق (أو تحديث الصفحة) بيفتح نفس الصفحة على طول.
//
// الصفحات القديمة (tournaments, booking, balance, store, exchange,
// progress) اتجمدت: ملفاتها موجودة زي ما هي، بس مش في التنقل ولا ليها
// روتات — أي لينك قديم ليها بيقع على الرئيسية.

export const ROUTE_IDS = [
  'home',
  'community',
  'explore',
  'ideas',
  'projects',
  'partner',
  'challenges',
  'events',
  'messages',
  'profile',
] as const;

export type RouteId = (typeof ROUTE_IDS)[number];

// أقسام التنقل الرئيسية — البروفايل مش في القائمة (بيتفتح من زرار البروفايل).
export const ROUTES: { id: RouteId; label: string }[] = [
  { id: 'home', label: 'الرئيسية' },
  { id: 'community', label: 'المجتمع' },
  { id: 'explore', label: 'استكشاف' },
  { id: 'ideas', label: 'الأفكار' },
  { id: 'projects', label: 'المشاريع' },
  { id: 'partner', label: 'ابحث عن شريك' },
  { id: 'challenges', label: 'التحديات' },
  { id: 'events', label: 'الفعاليات' },
  { id: 'messages', label: 'الرسائل' },
];

// الأقسام الأساسية في الهيدر على الديسكتوب — الباقي في قائمة "المزيد".
export const PRIMARY_NAV_IDS: RouteId[] = [
  'home',
  'community',
  'ideas',
  'projects',
  'challenges',
  'messages',
];

export const MORE_NAV_IDS: RouteId[] = ['explore', 'partner', 'events'];

export function isRouteId(value: string): value is RouteId {
  return (ROUTE_IDS as readonly string[]).includes(value);
}

// يقبل #/home (الجديد) و #home (روابط قديمة)،
// وأي هاش غريب أو فاضي بيرجّع الرئيسية — بما فيها لينكات الصفحات
// القديمة المتجمدة (#/tournaments, #/balance …).
export function parseRoute(hash: string): RouteId {
  const raw = hash
    .replace(/^#\/?/, '')
    .split(/[?/]/)[0]
    .trim();
  return isRouteId(raw) ? raw : 'home';
}

export function routeHref(id: RouteId): string {
  return `#/${id}`;
}

export function routeLabel(id: RouteId): string {
  return ROUTES.find((r) => r.id === id)?.label ?? (id === 'profile' ? 'بروفايلي' : id);
}
