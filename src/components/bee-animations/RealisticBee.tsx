import React from 'react';

interface RealisticBeeProps {
  size?: number;
  className?: string;
  flipX?: boolean;
  /** 'flying' animates layered photorealistic beating wings with motion blur; 'perched' crossfades into the resting macro sprite */
  posture?: 'flying' | 'perched';
  hoverBob?: boolean;
  showShadow?: boolean;
}

/**
 * Photorealistic macro honeybee (Apis mellifera) sprite renderer using
 * despilled studio PNG cutouts with independent beating translucent wing layers
 * and smooth posture crossfade between mid-flight and perched states.
 */
export const RealisticBee: React.FC<RealisticBeeProps> = ({
  size = 112,
  className = '',
  flipX = false,
  posture = 'flying',
  hoverBob = false,
  showShadow = true,
}) => {
  const isPerched = posture === 'perched';
  const height = Math.round(size * 0.96);

  return (
    <span
      aria-hidden="true"
      className={`relative inline-flex items-center justify-center pointer-events-none select-none ${
        hoverBob ? 'animate-bee-hover' : ''
      } ${className}`}
      style={{
        width: size,
        height,
        transform: flipX ? 'scaleX(-1)' : undefined,
      }}
    >
      {/* Ground contact / altitude shadow */}
      {showShadow && (
        <span
          className="absolute left-1/2 -translate-x-1/2 rounded-full transition-all duration-300 pointer-events-none"
          style={{
            bottom: isPerched ? '12%' : '2%',
            width: isPerched ? '58%' : '46%',
            height: isPerched ? '13%' : '9%',
            background: isPerched
              ? 'radial-gradient(ellipse at center, rgba(12, 22, 10, 0.42) 0%, rgba(12, 22, 10, 0) 72%)'
              : 'radial-gradient(ellipse at center, rgba(12, 22, 10, 0.22) 0%, rgba(12, 22, 10, 0) 72%)',
            filter: isPerched ? 'blur(2px)' : 'blur(4px)',
          }}
        />
      )}

      {/* Flying Sprite Layer (photorealistic body + twin out-of-phase beating wings for true motion blur) */}
      <span
        className={`absolute inset-0 transition-all duration-250 ease-out ${
          isPerched ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
        }`}
      >
        <img
          src="/assets/bee/bee-flying-wing.png"
          alt=""
          draggable={false}
          className="absolute inset-0 w-full h-full object-contain animate-bee-wing-left drop-shadow-[0_1px_2px_rgba(0,0,0,0.12)]"
        />
        <img
          src="/assets/bee/bee-flying-wing.png"
          alt=""
          draggable={false}
          className="absolute inset-0 w-full h-full object-contain animate-bee-wing-right drop-shadow-[0_2px_4px_rgba(0,0,0,0.16)]"
        />
        <img
          src="/assets/bee/bee-flying-body.png"
          alt=""
          draggable={false}
          className="relative z-10 w-full h-full object-contain drop-shadow-[0_4px_8px_rgba(12,22,10,0.22)]"
        />
      </span>

      {/* Perched Sprite Layer (legs extended down onto jar lid or cosmos flower center) */}
      <span
        className={`absolute inset-0 flex items-center justify-center transition-all duration-250 ease-out ${
          isPerched ? 'opacity-100 scale-100' : 'opacity-0 scale-105'
        }`}
      >
        <img
          src="/assets/bee/bee-perched.png"
          alt=""
          draggable={false}
          className="w-[106%] h-auto max-h-full object-contain bee-perched-breathing drop-shadow-[0_6px_10px_rgba(12,22,10,0.28)]"
        />
      </span>
    </span>
  );
};
