import murexMarkUrl from '../assets/images/murex-logo-mark.webp';
import murexLogoUrl from '../assets/images/murex-logo.webp';

interface MuRexLogoProps {
  compact?: boolean;
}

/**
 * شعار موريكس الجديد (التاج + MR) — الصورة خلفيتها سودا، فبتتعرض في
 * مربع غامق مستدير عشان تبان شعار مش مستطيل أسود، في الداكن والفاتح.
 */
export function MuRexLogo({ compact = false }: MuRexLogoProps) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0">
      <MuRexMark className={compact ? 'h-8' : 'h-8 sm:h-10'} />
      <span className="inline-flex flex-col items-start leading-none" dir="ltr">
        <span
          className={`font-brand font-extrabold italic tracking-[0.06em] text-ink ${
            compact ? 'text-2xl' : 'text-2xl sm:text-[1.75rem]'
          }`}
        >
          MuRex
        </span>
        {/* Slanted royal gold underline */}
        <span
          aria-hidden="true"
          className="mt-0.5 block h-[3px] w-full bg-gold -skew-x-[22deg]"
        />
      </span>
    </span>
  );
}

/** علامة موريكس (التاج + MR) لوحدها — للهيدر والفوتر. */
export function MuRexMark({ className = 'h-10' }: { className?: string }) {
  return (
    <img
      src={murexMarkUrl}
      alt="MuRex"
      className={`w-auto shrink-0 select-none rounded-lg ${className}`}
    />
  );
}

/** الشعار الكامل (العلامة + MuRex + أيقونات الألعاب) — لشاشة الدخول وصفحة 404. */
export function MuRexLogoFull({ className = 'w-44' }: { className?: string }) {
  return (
    <img
      src={murexLogoUrl}
      alt="MuRex"
      className={`h-auto shrink-0 select-none rounded-2xl ${className}`}
    />
  );
}
