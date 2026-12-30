export type MascotMood = "idle" | "happy" | "worried" | "win";

interface MascotProps {
  mood?: MascotMood;
  size?: number;
  className?: string;
}

/**
 * Wick, the WCB mascot: a green letter-tile creature that guards the chain.
 */
export function Mascot({ mood = "idle", size = 150, className = "" }: MascotProps) {
  const happyEyes = mood === "happy" || mood === "win";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 180"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Wick, the WCB mascot"
      className={className}
    >
      {/* feet */}
      <rect x="62" y="142" width="28" height="22" rx="11" fill="#3f742c" />
      <rect x="110" y="142" width="28" height="22" rx="11" fill="#3f742c" />
      {/* arms */}
      <rect x="22" y="92" width="26" height="22" rx="11" fill="#4f8f38" />
      <rect x="152" y="92" width="26" height="22" rx="11" fill="#4f8f38" />
      {/* body */}
      <rect x="40" y="34" width="120" height="120" rx="38" fill="#4f8f38" />
      {/* head band */}
      <path d="M40 72C40 53 55 34 100 34C145 34 160 53 160 72V76H40V72Z" fill="#3f742c" />
      {/* letter badge */}
      <rect x="82" y="112" width="36" height="32" rx="9" fill="#f5f5f0" />
      <text
        x="100"
        y="135"
        textAnchor="middle"
        fontFamily="Inter Tight, Inter, sans-serif"
        fontWeight="800"
        fontSize="22"
        fill="#3f742c"
      >
        W
      </text>
      {/* eyes */}
      {happyEyes ? (
        <>
          <path d="M65 88Q78 74 91 88" stroke="#f5f5f0" strokeWidth="7" strokeLinecap="round" />
          <path d="M109 88Q122 74 135 88" stroke="#f5f5f0" strokeWidth="7" strokeLinecap="round" />
        </>
      ) : (
        <>
          <ellipse cx="78" cy="88" rx="16" ry="16" fill="#f5f5f0" />
          <ellipse cx="122" cy="88" rx="16" ry="16" fill="#f5f5f0" />
          <circle cx={mood === "worried" ? 74 : 80} cy="90" r="7" fill="#15180f" />
          <circle cx={mood === "worried" ? 118 : 124} cy="90" r="7" fill="#15180f" />
        </>
      )}
      {/* mouth */}
      {mood === "win" ? (
        <path d="M84 106Q100 124 116 106Z" fill="#f5f5f0" />
      ) : mood === "worried" ? (
        <path d="M86 112Q93 105 100 109Q107 113 114 106" stroke="#f5f5f0" strokeWidth="5" strokeLinecap="round" />
      ) : (
        <path d="M86 106Q100 118 114 106" stroke="#f5f5f0" strokeWidth="5" strokeLinecap="round" />
      )}
      {mood === "worried" ? (
        <path d="M150 56Q158 64 150 72Q142 64 150 56Z" fill="#bfe0f0" />
      ) : null}
    </svg>
  );
}
