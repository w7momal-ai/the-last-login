import { useState } from 'react';

export function GoldStar({
  className = 'w-8 h-8',
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      style={style}
      aria-hidden="true"
    >
      <polygon
        points="32,4 40.2,21.5 59.5,24.1 45.4,37.4 48.9,56.5 32,47.3 15.1,56.5 18.6,37.4 4.5,24.1 23.8,21.5"
        fill="#efd574"
        stroke="#c59c34"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <polygon
        points="32,12 37.5,23.6 50.2,25.3 41,34.2 43.2,46.8 32,40.7"
        fill="#f7e499"
        opacity="0.45"
      />
    </svg>
  );
}

/**
 * Recreates the exact top title lockup silhouette from Screen 1 reference:
 * horned AI shadow overarching the boy silhouette inside the white portal,
 * displaying the exact requested game title: THE LAST LOGIC.
 */
export function TitleLogoLockup() {
  return (
    <div className="flex flex-col items-center select-none">
      <div className="relative w-44 h-40 flex items-end justify-center">
        <svg viewBox="0 0 220 200" className="w-full h-full drop-shadow-lg" aria-hidden="true">
          {/* Ground shadow */}
          <ellipse cx="110" cy="186" rx="84" ry="8" fill="#181721" />
          {/* Horned monster arching silhouette */}
          <path
            d="M84 30 L74 4 L92 22 Q110 14 128 22 L146 4 L136 30 C156 38 158 58 148 70 C178 86 196 122 184 168 C176 144 164 132 152 132 L152 180 L68 180 L68 132 C56 132 44 144 36 168 C24 122 42 86 72 70 C62 58 64 38 84 30 Z"
            fill="#1e1d27"
          />
          {/* Glowing angled eyes */}
          <path d="M88 46 Q99 50 106 58 Q93 62 87 54 Z" fill="#b7d8da" />
          <path d="M132 46 Q121 50 114 58 Q127 62 133 54 Z" fill="#b7d8da" />
          {/* White glowing doorway behind boy */}
          <path
            d="M72 180 L72 126 C72 90 148 90 148 126 L148 180 Z"
            fill="#eef0f2"
          />
          {/* Boy silhouette standing in doorway */}
          <path
            d="M97 180 L97 154 L91 148 L96 138 Q92 134 95 129 Q90 124 96 120 Q96 112 106 111 Q118 109 124 118 Q131 122 128 129 Q130 135 124 138 L129 148 L123 154 L123 180 Z"
            fill="#1e1d27"
          />
        </svg>

        {/* Exact title text layered inside upper silhouette just like reference */}
        <div className="pointer-events-none absolute top-[61px] left-1/2 -translate-x-1/2 text-center leading-none w-full">
          <div className="font-comic text-[17px] font-bold tracking-wide text-white drop-shadow-[0_2px_3px_rgba(0,0,0,0.65)]">
            THE LAST
          </div>
          <div className="font-comic text-[22px] font-bold tracking-wider text-[#b7d8da] drop-shadow-[0_2px_3px_rgba(0,0,0,0.75)] -mt-0.5">
            LOGIC
          </div>
        </div>
      </div>
    </div>
  );
}

/** Left door icon: Maze / Circuit pattern matching Challenge 3 reference */
export function MazeDoorIcon({ className = 'w-9 h-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" stroke="#f0f4f4" strokeWidth="2.4" strokeLinecap="square" aria-hidden="true">
      <rect x="6" y="6" width="36" height="36" rx="2" />
      <path d="M14 6 V18 H22 V12 H30 V24 H18 V32 H34 V14" />
      <path d="M6 26 H12 V36 H26 V42" />
      <path d="M36 30 H42" />
      <path d="M22 20 V26" />
      <path d="M12 12 H18" />
      <path d="M36 20 H30" />
    </svg>
  );
}

/** Middle door icon: AI swirl knot matching Challenge 3 reference */
export function AIDoorIcon({ className = 'w-9 h-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" stroke="#f0f4f4" strokeWidth="2.3" strokeLinecap="round" aria-hidden="true">
      <g transform="translate(24 24)">
        {[0, 60, 120, 180, 240, 300].map((deg) => (
          <path
            key={deg}
            d="M0 -14 C8 -14 12 -7 10 -1 C8 4 1 7 -4 4"
            transform={`rotate(${deg})`}
          />
        ))}
      </g>
    </svg>
  );
}

/** Right door icon: Castle exit matching Challenge 3 reference (CORRECT DOOR) */
export function CastleDoorIcon({ className = 'w-11 h-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 48" className={className} fill="none" stroke="#f0f4f4" strokeWidth="2.4" strokeLinejoin="round" aria-hidden="true">
      {/* Left tower */}
      <path d="M6 42 V10 H10 V14 H14 V10 H18 V14 H22 V10 V42" />
      <rect x="11" y="21" width="6" height="8" rx="1" />
      {/* Center gate wall */}
      <path d="M22 20 H27 V24 H37 V20 H42" />
      <path d="M26 42 V33 C26 28 38 28 38 33 V42" />
      {/* Right tower */}
      <path d="M42 42 V10 H46 V14 H50 V10 H54 V14 H58 V10 V42" />
      <rect x="47" y="21" width="6" height="8" rx="1" />
    </svg>
  );
}

/** Gold coin stack icon for COLLECT YOUR COINS button */
export function CoinStackIcon({ className = 'w-10 h-9' }: { className?: string }) {
  const [imgErr, setImgErr] = useState(false);

  if (!imgErr) {
    return (
      <img
        src="/sprites/coin_stack.png"
        alt="Gold coins"
        referrerPolicy="no-referrer"
        onError={() => setImgErr(true)}
        className={`${className} object-contain drop-shadow-sm`}
      />
    );
  }

  return (
    <svg viewBox="0 0 48 42" className={className} aria-hidden="true">
      {[28, 22, 16, 10].map((y, idx) => (
        <g key={y} transform={`translate(${idx % 2 === 0 ? 0 : 1}, ${y})`}>
          <ellipse cx="18" cy="6" rx="13" ry="5" fill="#9c6a16" stroke="#4a2e08" strokeWidth="1.5" />
          <ellipse cx="18" cy="3" rx="13" ry="5" fill="#efd574" stroke="#4a2e08" strokeWidth="1.5" />
        </g>
      ))}
      <g transform="translate(29, 26) rotate(-25)">
        <ellipse cx="0" cy="0" rx="6" ry="11" fill="#efd574" stroke="#4a2e08" strokeWidth="1.5" />
        <ellipse cx="0" cy="0" rx="3" ry="6" fill="none" stroke="#b88422" strokeWidth="1.4" />
      </g>
    </svg>
  );
}
