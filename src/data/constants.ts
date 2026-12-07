// الحجز من الرصيد بيتفتح بس لما RPC «register_with_balance» تبقى موجودة وشغالة في Supabase.
// لحد ساعتها الواجهة بتقول الحقيقة: مفيش خصم ومفيش حجز أونلاين.
export const BALANCE_BOOKING_ENABLED = true;

export const VODAFONE_CASH_NUMBER = '01060291032';
export const WHATSAPP_INTERNATIONAL_NUMBER = '201060291032';

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_INTERNATIONAL_NUMBER}?text=${encodeURIComponent(message)}`;
}

export const WHATSAPP_TOPUP_URL = buildWhatsAppUrl(
  'السلام عليكم، عايز أشحن رصيد في SCORE.',
);

export const WHATSAPP_DIRECT_URL = `https://wa.me/${WHATSAPP_INTERNATIONAL_NUMBER}?text=${encodeURIComponent(
  'السلام عليكم، عايز أستفسر عن بطولات SCORE في الفيوم.',
)}`;

// الموقع بيتنشر على /score/ مش على الجذر، فأي مسار يبدأ بـ / هيروح لـ github.io/ مباشرة ويرجع 404.
// BASE_URL بيخلي المسار يشتغل في التطوير وعلى GitHub Pages.
const ASSETS_BASE = `${import.meta.env.BASE_URL}src/assets/images/`;

export const BILLIARDS_IMAGES = {
  heroEightBall: `${ASSETS_BASE}billiards_hero_eightball_1796297254883.jpg`,
  breakTable: `${ASSETS_BASE}billiards_break_table_1796297254800.jpg`,
  chalkCue: `${ASSETS_BASE}billiards_chalk_cue_1796297255914.jpg`,
} as const;

export const GAME_CATEGORIES = [
  { id: 'billiards', label: 'بلياردو', unitLabel: 'لاعب' },
  { id: 'playstation', label: 'بلايستيشن', unitLabel: 'لاعب' },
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

export const CHAMPIONSHIP_RULES = [
  {
    number: '01',
    title: 'الحضور قبل الميعاد بـ 15 دقيقة',
    description:
      'لازم كل لاعب يكون موجود في المكان قبل ميعاد ماتشه بربع ساعة على الأقل عشان يسجّل حضوره.',
  },
  {
    number: '02',
    title: 'تأكيد الحجز بالتحويل خلال 30 دقيقة',
    description:
      'مكانك بيكون محجوز لمدة نص ساعة بعد التسجيل لحد ما تبعت صورة التحويل على واتساب ويتأكد من الإدارة.',
  },
  {
    number: '03',
    title: 'نظام خروج المغلوب',
    description:
      'كل الماتشات بتتلعب بنظام خروج المغلوب المباشر حسب القرعة الرسمية لحد الماتش النهائي وتحديد البطل.',
  },
] as const;
