import type { RobotExpression } from '../game/gameData';

interface RobotCharacterProps {
  expression?: RobotExpression;
  pose?: 'full' | 'wave' | 'peek' | 'tilt';
  className?: string;
  showGroundShadow?: boolean;
  shake?: boolean;
}

/**
 * Exact visual recreation of the uploaded AI robot character:
 * rounded dark charcoal outer head (#3d3c44), off-white face (#e8e8e8),
 * turquoise eyes/mouth/chest core (#8cb1b4), swirl knot emblem on forehead,
 * compact rounded body with turquoise seam line.
 */
export function RobotCharacter({
  expression = 'friendly',
  pose = 'full',
  className = '',
  showGroundShadow = false,
  shake = false,
}: RobotCharacterProps) {
  const isPeek = pose === 'peek';
  const isWave = pose === 'wave';

  const renderEyes = () => {
    switch (expression) {
      case 'persuasive':
      case 'manipulative':
        return (
          <g className="anim-blink">
            {/* Slightly narrowed sneaky/persuasive turquoise eyes */}
            <path
              d="M72 95 Q81 86 90 95 Q81 101 72 95 Z"
              fill="#8cb1b4"
              stroke="#3b3a42"
              strokeWidth="2.2"
            />
            <path
              d="M110 95 Q119 86 128 95 Q119 101 110 95 Z"
              fill="#8cb1b4"
              stroke="#3b3a42"
              strokeWidth="2.2"
            />
            {/* Slight manipulative brow line */}
            <path
              d="M69 83 L92 88 M131 83 L108 88"
              stroke="#3b3a42"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
          </g>
        );
      case 'annoyed':
        return (
          <g className="anim-blink">
            <ellipse
              cx="80"
              cy="94"
              rx="8.5"
              ry="7.5"
              fill="#8cb1b4"
              stroke="#3b3a42"
              strokeWidth="2.2"
            />
            <ellipse
              cx="120"
              cy="94"
              rx="8.5"
              ry="7.5"
              fill="#8cb1b4"
              stroke="#3b3a42"
              strokeWidth="2.2"
            />
            <path
              d="M68 79 L93 87 M132 79 L107 87"
              stroke="#3b3a42"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
          </g>
        );
      case 'concerned':
        return (
          <g className="anim-blink">
            <ellipse
              cx="80"
              cy="95"
              rx="8"
              ry="8.5"
              fill="#8cb1b4"
              stroke="#3b3a42"
              strokeWidth="2.2"
            />
            <ellipse
              cx="120"
              cy="95"
              rx="8"
              ry="8.5"
              fill="#8cb1b4"
              stroke="#3b3a42"
              strokeWidth="2.2"
            />
            <path
              d="M69 84 Q80 77 90 82 M131 84 Q120 77 110 82"
              stroke="#3b3a42"
              strokeWidth="2.5"
              fill="none"
              strokeLinecap="round"
            />
          </g>
        );
      case 'shocked':
        return (
          <g>
            <circle
              cx="80"
              cy="93"
              r="10.5"
              fill="#8cb1b4"
              stroke="#3b3a42"
              strokeWidth="2.2"
            />
            <circle cx="77" cy="90" r="2.6" fill="#e8e8e8" />
            <circle
              cx="120"
              cy="93"
              r="10.5"
              fill="#8cb1b4"
              stroke="#3b3a42"
              strokeWidth="2.2"
            />
            <circle cx="117" cy="90" r="2.6" fill="#e8e8e8" />
          </g>
        );
      case 'defeated':
        return (
          <g>
            <path
              d="M72 88 L88 100 M88 88 L72 100"
              stroke="#6c9194"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <path
              d="M112 88 L128 100 M128 88 L112 100"
              stroke="#6c9194"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </g>
        );
      case 'innocent':
        return (
          <g className="anim-blink">
            <circle
              cx="80"
              cy="93"
              r="9"
              fill="#8cb1b4"
              stroke="#3b3a42"
              strokeWidth="2.2"
            />
            <circle cx="77" cy="90" r="2.8" fill="#ffffff" opacity="0.8" />
            <circle
              cx="120"
              cy="93"
              r="9"
              fill="#8cb1b4"
              stroke="#3b3a42"
              strokeWidth="2.2"
            />
            <circle cx="117" cy="90" r="2.8" fill="#ffffff" opacity="0.8" />
          </g>
        );
      case 'friendly':
      default:
        return (
          <g className="anim-blink">
            <ellipse
              cx="80"
              cy="94"
              rx="8.5"
              ry="8.8"
              fill="#8cb1b4"
              stroke="#3b3a42"
              strokeWidth="2.2"
            />
            <ellipse
              cx="120"
              cy="94"
              rx="8.5"
              ry="8.8"
              fill="#8cb1b4"
              stroke="#3b3a42"
              strokeWidth="2.2"
            />
          </g>
        );
    }
  };

  const renderMouth = () => {
    switch (expression) {
      case 'manipulative':
        return (
          <path
            d="M88 117 Q104 127 118 112"
            fill="#8cb1b4"
            stroke="#3b3a42"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        );
      case 'persuasive':
        return (
          <path
            d="M90 116 Q102 125 113 114 Q102 117 90 116 Z"
            fill="#8cb1b4"
            stroke="#3b3a42"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        );
      case 'concerned':
        return (
          <path
            d="M91 121 Q100 113 109 121"
            fill="none"
            stroke="#3b3a42"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        );
      case 'annoyed':
        return (
          <path
            d="M89 120 L111 117"
            fill="none"
            stroke="#3b3a42"
            strokeWidth="3"
            strokeLinecap="round"
          />
        );
      case 'shocked':
        return (
          <ellipse
            cx="100"
            cy="119"
            rx="7"
            ry="8.5"
            fill="#8cb1b4"
            stroke="#3b3a42"
            strokeWidth="2.2"
          />
        );
      case 'defeated':
        return (
          <path
            d="M88 122 Q94 116 100 121 Q106 116 112 122"
            fill="none"
            stroke="#3b3a42"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        );
      case 'innocent':
        return (
          <circle
            cx="100"
            cy="118"
            r="4.2"
            fill="#8cb1b4"
            stroke="#3b3a42"
            strokeWidth="2"
          />
        );
      case 'friendly':
      default:
        return (
          <path
            d="M92 115 L108 115 Q107 124 100 124 Q93 124 92 115 Z"
            fill="#8cb1b4"
            stroke="#3b3a42"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
        );
    }
  };

  return (
    <div
      className={`inline-flex flex-col items-center select-none ${
        shake ? 'anim-robot-shake' : ''
      } ${className}`}
    >
      <svg
        viewBox={isPeek ? '15 15 170 165' : '15 15 170 232'}
        className={`w-full h-auto ${
          pose === 'tilt' ? '-rotate-12' : ''
        } transition-transform duration-300`}
        role="img"
        aria-label="AI robot companion"
      >
        {/* Body & arms when not strictly peek */}
        {!isPeek && (
          <g>
            {/* Left arm (waving in welcome/challenge 2/win/level complete) */}
            {isWave ? (
              <g className="anim-wave-arm">
                <path
                  d="M74 166 C56 164 42 152 46 146 C51 140 66 149 77 156 Z"
                  fill="#3d3c44"
                  stroke="#27262d"
                  strokeWidth="2.2"
                />
              </g>
            ) : (
              <ellipse
                cx="66"
                cy="176"
                rx="11"
                ry="18"
                transform="rotate(14 66 176)"
                fill="#3d3c44"
                stroke="#27262d"
                strokeWidth="2.2"
              />
            )}

            {/* Right arm tucked slightly behind */}
            <ellipse
              cx="132"
              cy="175"
              rx="10.5"
              ry="18"
              transform="rotate(-12 132 175)"
              fill="#3d3c44"
              stroke="#27262d"
              strokeWidth="2.2"
            />

            {/* Two rounded hovering feet/legs */}
            <path
              d="M84 210 Q84 234 98 232 L98 210 Z"
              fill="#3d3c44"
              stroke="#27262d"
              strokeWidth="2.2"
            />
            <path
              d="M116 210 Q116 234 102 232 L102 210 Z"
              fill="#3d3c44"
              stroke="#27262d"
              strokeWidth="2.2"
            />

            {/* Rounded torso */}
            <path
              d="M70 151 Q100 144 130 151 L130 184 Q128 218 100 218 Q72 218 70 184 Z"
              fill="#3f3e46"
              stroke="#27262d"
              strokeWidth="2.3"
            />

            {/* Turquoise seam line */}
            <path
              d="M72 193 L86 198 L91 203 L109 203 L114 198 L128 193"
              fill="none"
              stroke="#8cb1b4"
              strokeWidth="1.6"
              opacity="0.85"
            />

            {/* Glowing chest core */}
            <circle cx="100" cy="176" r="10.5" fill="#2b2a31" />
            <circle
              cx="100"
              cy="176"
              r="7.6"
              fill="#8cb1b4"
              stroke="#23222b"
              strokeWidth="1.6"
            />
          </g>
        )}

        {/* Head outer charcoal shell */}
        <path
          d="M100 24 C144 24 166 56 164 96 C162 135 138 153 100 153 C62 153 38 135 36 96 C34 56 56 24 100 24 Z"
          fill="#3f3e46"
          stroke="#27262d"
          strokeWidth="2.4"
        />

        {/* White rounded inner face */}
        <path
          d="M100 45 C132 45 148 68 147 96 C146 122 128 134 100 134 C72 134 54 122 53 96 C52 68 68 45 100 45 Z"
          fill="#eaeaea"
          stroke="#2f2e36"
          strokeWidth="1.8"
        />

        {/* AI knot / swirl emblem on forehead */}
        <g transform="translate(100 62) scale(0.72)">
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <path
              key={deg}
              d="M0 -13 C7 -13 11 -7 9 -1 C7 4 1 6 -3 4"
              transform={`rotate(${deg})`}
              fill="none"
              stroke="#4d4c55"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
          ))}
        </g>

        {/* Eyes & Mouth */}
        {renderEyes()}
        {renderMouth()}

        {/* Little dark hands gripping bubble top when in peek mode */}
        {isPeek && (
          <g>
            <path
              d="M72 146 L76 170 Q79 175 83 170 L82 146 Z"
              fill="#3f3e46"
              stroke="#27262d"
              strokeWidth="2"
            />
            <path
              d="M128 146 L124 170 Q121 175 117 170 L118 146 Z"
              fill="#3f3e46"
              stroke="#27262d"
              strokeWidth="2"
            />
          </g>
        )}
      </svg>

      {showGroundShadow && (
        <div
          aria-hidden="true"
          className="h-2.5 w-16 rounded-full bg-[#23222f]/35 -mt-1"
        />
      )}
    </div>
  );
}
