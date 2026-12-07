// الحجز بالرصيد شغال — الخصم بيحصل على السيرفر عن طريق
// register_with_balance، والدخول + الرصيد هما الطريقة الوحيدة للحجز.
export const BALANCE_BOOKING_ENABLED = true;

// الموقع بيتنشر على /score/ مش على الجذر، فأي مسار يبدأ بـ / هيروح لـ github.io/ مباشرة ويرجع 404.
// BASE_URL بيخلي المسار يشتغل في التطوير وعلى GitHub Pages.
const ASSETS_BASE = `${import.meta.env.BASE_URL}src/assets/images/`;

export const MUREX_LOGO_URL = `${ASSETS_BASE}murex-logo-mark.webp`;

/** الشعار الكامل (العلامة + MuRex + أيقونات الألعاب) — لشاشة الدخول وصفحة 404. */
export const MUREX_LOGO_FULL_URL = `${ASSETS_BASE}murex-logo.webp`;

/** البطولات أونلاين بس: ألعاب موبايل، من غير مكان ولا حضور. */
export const GAME_CATEGORIES = [
  { id: 'fc-mobile', label: 'فيفا موبايل', unitLabel: 'لاعب' },
  { id: 'pool', label: 'بلياردو موبايل', unitLabel: 'لاعب' },
] as const;

export const TOURNAMENT_STATUS_LABELS = {
  open: 'التسجيل مفتوح',
  full: 'اكتمل العدد',
  finished: 'انتهت البطولة',
} as const;

export const REGISTRATION_STATUS_LABELS = {
  confirmed: 'مؤكد',
  pending: 'مستني التأكيد',
  cancelled: 'ملغي',
} as const;

export const ORDER_STATUS_LABELS = {
  pending: 'مستني التوصيل',
  delivered: 'تم التوصيل',
  cancelled: 'ملغي',
} as const;

export const CASHOUT_STATUS_LABELS = {
  pending: 'مستني',
  paid: 'تم الدفع',
  rejected: 'مرفوض',
} as const;

export const EXCHANGE_METHOD_LABELS = {
  vodafone_cash: 'فودافون كاش',
  instant: 'سحب فوري',
  paypal: 'باي بال',
} as const;

export const TOPUP_ORDER_STATUS_LABELS = {
  pending: 'مستني',
  delivered: 'اتشحن',
  rejected: 'اترفض',
} as const;
