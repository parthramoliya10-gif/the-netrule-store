import React, { useState } from 'react';
import { useReducedMotionPreference } from '../../hooks/useReducedMotion';

interface BotanicalFlowerProps {
  size?: number;
  variant?: 'meadow' | 'blossom';
  bloomId: string;
  className?: string;
}

/**
 * Photorealistic macro blush cosmos blossom:
 * - Natural gentle botanical breeze sway anchored to the lower stem.
 * - Exposes `[data-flower-bloom]` so the scrolling honeybee targets its real golden stamen center.
 * - Hovering/tapping dips the flower head, boosts nectar aura, and attracts the bee cleanly.
 */
export const BotanicalFlower: React.FC<BotanicalFlowerProps> = ({
  size = 148,
  variant = 'blossom',
  bloomId,
  className = '',
}) => {
  const reducedMotion = useReducedMotionPreference();
  const [isPollinating, setIsPollinating] = useState(false);
  const hueFilter =
    variant === 'meadow'
      ? 'sepia(0.16) saturate(1.18) hue-rotate(-6deg)'
      : 'saturate(1.06)';

  return (
    <div
      data-flower-bloom={bloomId}
      data-flower-active={isPollinating ? 'true' : 'false'}
      onPointerEnter={() => setIsPollinating(true)}
      onPointerLeave={() => setIsPollinating(false)}
      onClick={() => setIsPollinating((prev) => !prev)}
      role="presentation"
      className={`relative inline-flex items-center justify-center select-none cursor-pointer transition-transform duration-300 ${
        isPollinating ? 'flower-pollinating scale-[1.04]' : ''
      } ${className}`}
      style={{ width: size, height: Math.round(size * 1.18) }}
    >
      {/* Warm golden nectar aura centered behind the real stamen crown */}
      <span
        aria-hidden="true"
        className={`absolute rounded-full pointer-events-none transition-opacity duration-300 ${
          reducedMotion ? '' : 'animate-stamen-glow'
        }`}
        style={{
          left: '48%',
          top: '40%',
          width: size * 0.72,
          height: size * 0.72,
          transform: 'translate(-50%, -50%)',
          opacity: isPollinating ? 0.92 : 0.42,
          background:
            'radial-gradient(circle, rgba(246, 200, 76, 0.46) 0%, rgba(142, 195, 125, 0.14) 52%, rgba(246, 200, 76, 0) 76%)',
        }}
      />

      <div className={`relative w-full h-full ${reducedMotion ? '' : 'animate-flower-sway'}`}>
        <img
          src="/assets/bee/cosmos-flower.png"
          alt=""
          draggable={false}
          className="w-full h-full object-contain drop-shadow-[0_10px_18px_rgba(12,22,10,0.28)]"
          style={{ filter: hueFilter }}
        />
      </div>
    </div>
  );
};
