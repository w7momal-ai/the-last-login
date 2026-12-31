interface ShadowAIProps {
  variant?: 'full' | 'faint';
  className?: string;
}

/**
 * Intimidating shadow-like AI creature standing behind the friendly robot
 * on Title & Challenge 1 screens, matching uploaded references.
 */
export function ShadowAI({ variant = 'full', className = '' }: ShadowAIProps) {
  return (
    <svg
      viewBox="0 0 360 400"
      className={`select-none pointer-events-none ${
        variant === 'faint' ? 'opacity-[0.17]' : 'opacity-100'
      } ${className}`}
      aria-hidden="true"
    >
      {/* Clawed left arm + tendril */}
      <path
        d="M118 178 C72 182 40 205 34 244 C10 250 2 278 24 300 C21 278 30 264 42 262 C38 278 44 294 56 300 C51 280 56 268 65 266 C76 270 80 284 74 302 C92 288 94 258 76 244 C70 220 92 204 126 198 Z"
        fill="#23222f"
      />
      <path
        d="M114 218 C88 260 66 308 88 352 C74 362 72 384 96 394 C86 376 92 362 102 360 C112 364 114 378 106 392 C122 382 126 362 110 350 C96 314 114 272 138 230 Z"
        fill="#23222f"
      />

      {/* Clawed right arm + forked tendril */}
      <path
        d="M242 178 C288 182 320 205 326 244 C350 250 358 278 336 300 C339 278 330 264 318 262 C322 278 316 294 304 300 C309 280 304 268 295 266 C284 270 280 284 286 302 C268 288 266 258 284 244 C290 220 268 204 234 198 Z"
        fill="#23222f"
      />
      <path
        d="M244 218 C272 260 288 302 262 344 C250 354 246 376 266 388 C258 372 264 358 274 356 C284 360 284 376 274 388 C292 380 298 358 280 344 C284 328 294 312 300 326 C308 342 302 364 294 378 C282 386 286 400 304 400 C300 388 306 380 312 380 C318 380 322 390 318 400 C334 394 338 376 324 364 C328 338 320 302 288 266 L264 222 Z"
        fill="#23222f"
      />

      {/* Torso silhouette */}
      <path
        d="M126 146 Q180 132 234 146 L252 162 L238 176 L248 192 L236 226 L124 226 L112 192 L122 176 L108 162 Z"
        fill="#23222f"
      />

      {/* Head with horns and side headset ears */}
      <path
        d="M120 82 L106 88 L106 122 L120 128 L128 118 L128 92 Z"
        fill="#23222f"
      />
      <path
        d="M240 82 L254 88 L254 122 L240 128 L232 118 L232 92 Z"
        fill="#23222f"
      />
      <path
        d="M140 70 L132 18 L158 58 Q180 48 202 58 L228 18 L220 70 C244 86 244 128 214 142 Q180 154 146 142 C116 128 116 86 140 70 Z"
        fill="#23222f"
      />

      {/* Subtle forehead swirl emblem */}
      <g transform="translate(180 74) scale(0.72)" opacity="0.32">
        {[0, 60, 120, 180, 240, 300].map((deg) => (
          <path
            key={deg}
            d="M0 -13 C7 -13 11 -7 9 -1 C7 4 1 6 -3 4"
            transform={`rotate(${deg})`}
            fill="none"
            stroke="#8cb1b4"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        ))}
      </g>

      {/* Glowing angled turquoise eyes */}
      <path
        d="M142 96 Q160 100 172 114 Q154 120 143 108 Z"
        fill="#8cb1b4"
      />
      <path
        d="M218 96 Q200 100 188 114 Q206 120 217 108 Z"
        fill="#8cb1b4"
      />
    </svg>
  );
}

/** Subtle lurking shadow eyes motif visible in Welcome, Level Complete, C2, C3, Win */
export function ShadowEyesMark({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 92 40"
      className={`anim-shadow-eyes pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <path d="M6 10 Q22 14 34 22 Q18 28 8 18 Z" fill="#9fb7b9" />
      <path d="M86 8 Q70 14 58 22 Q74 28 84 18 Z" fill="#9fb7b9" />
      <path d="M36 28 Q48 28 58 34 Q46 37 36 32 Z" fill="#9fb7b9" opacity="0.65" />
    </svg>
  );
}
