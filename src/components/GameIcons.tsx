import type { GameCategory } from '../types';

export function MuRexLaurelLogo() {
  return (
    <div className="inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0">
      <svg
        width="38"
        height="34"
        viewBox="0 0 44 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 text-[#F2F5F9] dark:text-white"
      >
        {/* Left laurel branch */}
        <path
          d="M17 34C10 31 6 24.5 6.5 16.5C7 10.5 10.5 6 15.5 4"
          stroke="#F5B041"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
        <ellipse cx="9.2" cy="11" rx="3.2" ry="1.6" transform="rotate(-35 9.2 11)" fill="#F5B041" />
        <ellipse cx="7.2" cy="17.5" rx="3.3" ry="1.6" transform="rotate(-12 7.2 17.5)" fill="#F5B041" />
        <ellipse cx="8.2" cy="24" rx="3.2" ry="1.6" transform="rotate(16 8.2 24)" fill="#F5B041" />
        <ellipse cx="12" cy="29.5" rx="3.2" ry="1.6" transform="rotate(38 12 29.5)" fill="#F5B041" />

        {/* Right laurel branch */}
        <path
          d="M27 34C34 31 38 24.5 37.5 16.5C37 10.5 33.5 6 28.5 4"
          stroke="#F5B041"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
        <ellipse cx="34.8" cy="11" rx="3.2" ry="1.6" transform="rotate(35 34.8 11)" fill="#F5B041" />
        <ellipse cx="36.8" cy="17.5" rx="3.3" ry="1.6" transform="rotate(12 36.8 17.5)" fill="#F5B041" />
        <ellipse cx="35.8" cy="24" rx="3.2" ry="1.6" transform="rotate(-16 35.8 24)" fill="#F5B041" />
        <ellipse cx="32" cy="29.5" rx="3.2" ry="1.6" transform="rotate(-38 32 29.5)" fill="#F5B041" />

        {/* Center star crown & M emblem */}
        <path
          d="M22 6L23.2 8.6L26 9L24 10.9L24.5 13.6L22 12.2L19.5 13.6L20 10.9L18 9L20.8 8.6L22 6Z"
          fill="#F5B041"
        />
        <path
          d="M15.5 27V16.5H18.3L22 22.3L25.7 16.5H28.5V27H25.9V20.5L22.7 25.4H21.3L18.1 20.5V27H15.5Z"
          fill="currentColor"
        />
        <path d="M18.5 34.5L22 33L25.5 34.5" stroke="#F5B041" strokeWidth="1.6" strokeLinecap="round" />
      </svg>

      <span
        dir="ltr"
        className="font-brand text-2xl font-extrabold tracking-wide text-white leading-none"
      >
        Mu<span className="text-gold">Rex</span>
      </span>
    </div>
  );
}

export function EightBallIcon({ className = 'h-11 w-11' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <circle cx="24" cy="24" r="21" fill="#101318" stroke="#F5B041" strokeWidth="2.2" />
      <path
        d="M12 13C15.2 9.2 20 7.2 25.5 7.5"
        stroke="#FFFFFF"
        strokeOpacity="0.28"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="24" cy="24" r="9.5" fill="#FFFFFF" />
      <text
        x="24"
        y="28.5"
        textAnchor="middle"
        fill="#0B0F14"
        fontFamily="Barlow Condensed, sans-serif"
        fontWeight="800"
        fontSize="14.5"
      >
        8
      </text>
    </svg>
  );
}

export function GamepadIcon({ className = 'h-11 w-11' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M14.5 15H33.5C38.2 15 41.8 18.6 42.3 23.3L43.2 31.2C43.6 34.6 41 37.5 37.6 37.5C35.5 37.5 33.6 36.3 32.7 34.4L30.8 30.5H17.2L15.3 34.4C14.4 36.3 12.5 37.5 10.4 37.5C7 37.5 4.4 34.6 4.8 31.2L5.7 23.3C6.2 18.6 9.8 15 14.5 15Z"
        fill="#101318"
        stroke="#F5B041"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* D-pad */}
      <path d="M15 20.5V27.5M11.5 24H18.5" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
      {/* Action buttons */}
      <circle cx="33" cy="21" r="1.7" fill="#F5B041" />
      <circle cx="36.5" cy="24" r="1.7" fill="#FFFFFF" />
      <circle cx="33" cy="27" r="1.7" fill="#F5B041" />
      <circle cx="29.5" cy="24" r="1.7" fill="#FFFFFF" />
    </svg>
  );
}

export function FcMobileIcon({ className = 'h-11 w-11' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <circle cx="24" cy="24" r="21" fill="#101318" stroke="#F5B041" strokeWidth="2.2" />
      <path
        d="M24 15.5L31 20.5L28.5 29H19.5L17 20.5L24 15.5Z"
        fill="#FFFFFF"
        stroke="#0B0F14"
        strokeWidth="1"
      />
      <path
        d="M24 15.5V9M31 20.5L37 17.5M28.5 29L31.5 35.5M19.5 29L16.5 35.5M17 20.5L11 17.5"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M12 13C15.2 9.2 20 7.2 25.5 7.5"
        stroke="#FFFFFF"
        strokeOpacity="0.28"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function GameCategoryIcon({
  category,
  className = 'h-10 w-10',
}: {
  category: GameCategory;
  className?: string;
}) {
  if (category === 'fc-mobile') return <FcMobileIcon className={className} />;
  return <EightBallIcon className={className} />;
}
