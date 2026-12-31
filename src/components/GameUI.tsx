import { Volume2, VolumeX } from 'lucide-react';
import { GoldStar } from './GameIcons';

interface ChallengeHeaderProps {
  challengeNumber: 1 | 2 | 3;
  questionNumber?: number;
  totalQuestions?: number;
  score: number;
  muted: boolean;
  onToggleMute: () => void;
  scoreDelta?: number | null;
  scoreDeltaKey?: number;
}

/**
 * Faithful top HUD matching Challenge 1, 2 & 3 reference layouts:
 * - Top-left charcoal-rimmed turquoise pill with yellow star + CHALLENGE X
 * - Optional QUESTION. X sub-pill directly underneath
 * - Top-right progress dots + compact yellow coin/score indicator + sound toggle
 */
export function ChallengeHeader({
  challengeNumber,
  questionNumber,
  totalQuestions = 3,
  score,
  muted,
  onToggleMute,
  scoreDelta,
  scoreDeltaKey,
}: ChallengeHeaderProps) {
  const dots =
    challengeNumber === 3
      ? [{ done: true }, { done: true }, { active: true }]
      : Array.from({ length: totalQuestions }, (_, idx) => {
          const n = idx + 1;
          return { active: n === questionNumber, done: n < (questionNumber ?? 1) };
        });

  return (
    <header className="relative z-30 flex items-start justify-between px-3 pt-3.5 pb-1">
      {/* Left: Challenge pill + Question sub-pill */}
      <div className="flex flex-col items-start gap-2">
        <div className="relative flex items-center">
          <div className="relative z-10 flex h-[48px] w-[48px] items-center justify-center rounded-full border-[5px] border-[#404048] bg-[#8cb1b4] shadow-md">
            <GoldStar className="w-7 h-7" />
          </div>
          <div className="-ml-4 flex h-[38px] items-center rounded-r-full border-y-[5px] border-r-[5px] border-[#404048] bg-[#8cb1b4] pl-6 pr-5 shadow-md">
            <span className="font-display text-[15px] font-medium tracking-wider text-white whitespace-nowrap">
              CHALLENGE {challengeNumber}
            </span>
          </div>
        </div>

        {questionNumber !== undefined && (
          <div className="flex h-[32px] items-center rounded-full border-[4px] border-[#404048] bg-[#8cb1b4] px-4 shadow-sm">
            <span className="font-display text-[13px] font-medium tracking-wider text-white whitespace-nowrap">
              QUESTION. {questionNumber}
            </span>
          </div>
        )}
      </div>

      {/* Right: Progress circles + unobtrusive score star badge + mute button */}
      <div className="flex flex-col items-end gap-1.5 pt-1">
        <div className="flex items-center gap-2">
          {dots.map((dot, i) => (
            <span
              key={i}
              className={`h-4 w-4 rounded-full transition-colors duration-300 ${
                dot.active
                  ? 'bg-white ring-2 ring-[#404048]/30'
                  : 'bg-[#8cb1b4]'
              }`}
            />
          ))}
        </div>

        <div className="relative flex items-center gap-1.5">
          {/* Score indicator using the gold star token from references */}
          <div
            className="flex items-center gap-1 rounded-full bg-[#404048]/80 px-2.5 py-0.5 text-white shadow-sm"
            aria-label={`Score: ${score}`}
          >
            <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#d4aa39]">
              <GoldStar className="w-3 h-3" />
            </span>
            <span className="font-display text-[12px] font-semibold tabular-nums">
              {score}
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            className="flex h-6 w-6 items-center justify-center rounded-full bg-[#404048]/65 text-white/90 transition hover:bg-[#404048]"
          >
            {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
          </button>

          {scoreDelta !== null && scoreDelta !== undefined && (
            <span
              key={scoreDeltaKey}
              className={`anim-score-float pointer-events-none absolute left-4 -bottom-5 font-comic text-[18px] font-bold drop-shadow-[0_2px_2px_rgba(0,0,0,0.6)] ${
                scoreDelta > 0 ? 'text-[#9ff0c4]' : 'text-[#ff9c9c]'
              }`}
            >
              {scoreDelta > 0 ? '+1' : '-1'}
            </span>
          )}
        </div>
      </div>
    </header>
  );
}

/**
 * Stepped octagonal-corner card matching Level 1/2 Completed & Win screens:
 * charcoal outer border -> light off-white bevel -> dusty turquoise fill.
 */
export function NotchedTurquoisePanel({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`notched-card-wrap w-full max-w-[348px] ${className}`}>
      <div className="notched-outer bg-[#404048] p-[3.5px]">
        <div className="notched-outer bg-[#eaeaea] p-[6.5px]">
          <div className="notched-outer bg-[#8cb1b4] px-6 py-8 text-center">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Stepped dark charcoal dialogue box matching Challenge 2 & Challenge 3 references.
 */
export function NotchedDarkDialogue({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`notched-sm bg-[#42424a] px-5 py-4 text-white shadow-md ${className}`}>
      {children}
    </div>
  );
}

/**
 * Layered 3D-style pill button matching Challenge 1 & 2 answer options.
 */
export function AnswerPillButton({
  text,
  onClick,
  disabled,
  state = 'default',
  compact = false,
}: {
  text: string;
  onClick: () => void;
  disabled: boolean;
  state?: 'default' | 'correct' | 'wrong' | 'muted';
  compact?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`game-answer-btn w-full ${
        state === 'correct'
          ? 'is-correct'
          : state === 'wrong'
            ? 'is-wrong'
            : state === 'muted'
              ? 'opacity-55'
              : ''
      }`}
    >
      <div className="game-answer-btn-inner">
        <div
          className={`game-answer-btn-core ${
            compact ? 'text-[13.5px] px-4 py-2' : 'text-[14.5px] px-5 py-2.5'
          }`}
        >
          <span>{text}</span>
        </div>
      </div>
    </button>
  );
}
