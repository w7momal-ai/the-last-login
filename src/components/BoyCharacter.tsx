import { useState } from 'react';
import { BOY_SPRITE_PATHS, type BoyPose } from '../game/gameData';

interface BoyCharacterProps {
  pose: BoyPose;
  className?: string;
  alt?: string;
  animation?: 'idle' | 'walk-in' | 'pop' | 'none';
  showShadow?: boolean;
  flipX?: boolean;
}

/**
 * Renders the EXACT uploaded teenage boy character artwork extracted from
 * the user's character reference sheet (transparent PNG sprites).
 */
export function BoyCharacter({
  pose,
  className = '',
  alt = 'Teenage boy character',
  animation = 'idle',
  showShadow = true,
  flipX = false,
}: BoyCharacterProps) {
  const [failed, setFailed] = useState(false);

  const animClass =
    animation === 'walk-in'
      ? 'anim-boy-walk-in'
      : animation === 'pop'
        ? 'anim-boy-pop'
        : animation === 'idle'
          ? 'anim-boy-idle'
          : '';

  return (
    <div
      className={`relative inline-flex flex-col items-center justify-end select-none ${className}`}
    >
      {failed ? (
        <div className="flex h-24 w-20 items-center justify-center rounded-2xl bg-[#404048]/80 text-xs text-white/80">
          Player
        </div>
      ) : (
        <img
          key={pose}
          src={BOY_SPRITE_PATHS[pose]}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          draggable={false}
          className={`max-h-full w-auto object-contain drop-shadow-[0_6px_12px_rgba(35,34,47,0.35)] ${animClass} ${
            flipX ? '-scale-x-100' : ''
          }`}
        />
      )}
      {showShadow && (
        <div
          aria-hidden="true"
          className="h-2.5 w-[72%] -mt-1.5 rounded-full bg-[#23222f]/35"
        />
      )}
    </div>
  );
}
