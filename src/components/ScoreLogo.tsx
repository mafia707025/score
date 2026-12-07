import scoreShieldUrl from '../assets/images/score-shield.png';

interface ScoreLogoProps {
  compact?: boolean;
}

export function ScoreLogo({ compact = false }: ScoreLogoProps) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0">
      <svg
        width={compact ? 32 : 38}
        height={compact ? 36 : 42}
        viewBox="0 0 40 46"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Outer geometric shield */}
        <path
          d="M20 2L37 8.5V22.5C37 33.2 29.6 40.7 20 44C10.4 40.7 3 33.2 3 22.5V8.5L20 2Z"
          fill="#161A20"
          stroke="#F5B041"
          strokeWidth="2.4"
          strokeLinejoin="miter"
        />
        {/* Inner bevel line */}
        <path
          d="M20 6L33 11V22C33 30.3 27.3 36.4 20 39.2C12.7 36.4 7 30.3 7 22V11L20 6Z"
          fill="#F2F5F9"
          stroke="#F5B041"
          strokeOpacity="0.28"
          strokeWidth="1"
        />
        {/* Sharp lightning-shaped letter S */}
        <path
          d="M27.5 11.5H15.2L11.5 22.8H21.2L17.4 29.5H11.5L10.2 34H24.6L28.5 22.2H18.8L22.2 16H27.5V11.5Z"
          fill="#F5B041"
        />
      </svg>

      <span className="inline-flex flex-col items-start leading-none" dir="ltr">
        <span
          className={`font-brand font-extrabold italic tracking-[0.06em] text-white ${
            compact ? 'text-2xl' : 'text-[1.75rem]'
          }`}
        >
          SCORE
        </span>
        {/* Slanted royal gold underline */}
        <span
          aria-hidden="true"
          className="mt-0.5 block h-[3px] w-full bg-[#F5B041] -skew-x-[22deg]"
        />
      </span>
    </span>
  );
}

/**
 * الشعار المعتمد (score-logo.webp) مقصوص على الدرع بس — من غير النص،
 * عشان يقرأ على طول في الهيدر من غير مربع خلفية.
 */
export function ScoreShield({ className = 'h-10' }: { className?: string }) {
  return (
    <img
      src={scoreShieldUrl}
      alt=""
      aria-hidden="true"
      className={`w-auto shrink-0 select-none ${className}`}
    />
  );
}
