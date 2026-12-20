import React from 'react';
import { RealisticBee } from './RealisticBee';

interface FlyingBeeProps {
  size?: number;
  className?: string;
  flipX?: boolean;
  hoverBob?: boolean;
  posture?: 'flying' | 'perched';
}

/**
 * Storefront Honeybee wrapper backed by the high-detail RealisticBee renderer.
 */
export const FlyingBee: React.FC<FlyingBeeProps> = ({
  size = 44,
  className = '',
  flipX = false,
  hoverBob = true,
  posture = 'flying',
}) => {
  return (
    <RealisticBee
      size={size}
      className={className}
      flipX={flipX}
      hoverBob={hoverBob}
      posture={posture}
    />
  );
};
