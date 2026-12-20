import React from 'react';

interface HoneyDripDividerProps {
  topColor?: string;
  bottomColor?: string;
  dripColor?: string;
  className?: string;
}

/**
 * Organic botanical & honey wave transition between storefront sections.
 * Supports CSS variables (var(--tns-canvas), var(--tns-surface)) so light/dark mode switch smoothly.
 */
export const HoneyDripDivider: React.FC<HoneyDripDividerProps> = ({
  topColor = 'var(--tns-canvas)',
  bottomColor = 'var(--tns-surface)',
  dripColor = '#D9A226',
  className = '',
}) => {
  return (
    <div
      aria-hidden="true"
      className={`relative w-full overflow-hidden pointer-events-none select-none leading-none transition-colors ${className}`}
      style={{ backgroundColor: bottomColor }}
    >
      <svg
        viewBox="0 0 1440 108"
        preserveAspectRatio="none"
        className="w-full h-14 md:h-20 block"
      >
        <path
          d="M0,0 L1440,0 L1440,28 C1340,28 1310,64 1265,64 C1220,64 1205,28 1135,28 C1050,28 1030,86 985,86 C940,86 922,30 850,30 C770,30 755,58 705,58 C655,58 635,24 550,24 C465,24 445,92 396,92 C348,92 332,32 258,32 C185,32 162,68 112,68 C62,68 45,28 0,28 Z"
          fill={topColor}
        />
        <path
          d="M0,26 C45,26 62,66 112,66 C162,66 185,30 258,30 C332,30 348,90 396,90 C445,90 465,22 550,22 C635,22 655,56 705,56 C755,56 770,28 850,28 C922,28 940,84 985,84 C1030,84 1050,26 1135,26 C1205,26 1220,62 1265,62 C1310,62 1340,26 1440,26"
          fill="none"
          stroke={dripColor}
          strokeWidth="3"
          strokeOpacity="0.45"
        />
        {/* Animated elongating amber droplets */}
        <circle
          cx="396"
          cy="94"
          r="5"
          fill={dripColor}
          fillOpacity="0.65"
          className="animate-honey-drop"
        />
        <circle
          cx="985"
          cy="88"
          r="4.5"
          fill={dripColor}
          fillOpacity="0.6"
          className="animate-honey-drop"
          style={{ animationDelay: '1.6s' }}
        />
      </svg>
    </div>
  );
};
