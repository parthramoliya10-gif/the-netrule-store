import React, { useEffect, useRef } from 'react';
import { useReducedMotionPreference } from '../../hooks/useReducedMotion';
import { FlyingBee } from './FlyingBee';

interface HeroBeeChoreographyProps {
  /** Ref to the interactive hero container that tracks pointer curiosity */
  hostRef: React.RefObject<HTMLDivElement | null>;
}

/**
 * Focal Hero Honey-Jar Bee Choreography:
 * - Swoops along a graceful figure-eight nectar loop with a gentle hover-pause beat.
 * - Banks and turns naturally along its flight tangent (never flies backward).
 * - Reacts to user pointer movement inside the hero showcase with a smooth damped spring.
 */
export const HeroBeeChoreography: React.FC<HeroBeeChoreographyProps> = ({ hostRef }) => {
  const beeRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<SVGPathElement>(null);
  const reducedMotion = useReducedMotionPreference();

  useEffect(() => {
    const beeEl = beeRef.current;
    const hostEl = hostRef.current;
    if (!beeEl || reducedMotion) return;

    let rafId = 0;
    const startTime = performance.now();

    // Pointer spring state (bounded curiosity offset within ±28px)
    let targetOffsetX = 0;
    let targetOffsetY = 0;
    let currentOffsetX = 0;
    let currentOffsetY = 0;
    const wakeHistory: Array<{ x: number; y: number }> = [];

    const handlePointerMove = (e: PointerEvent) => {
      if (!hostEl) return;
      const rect = hostEl.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const normX = ((e.clientX - rect.left) / rect.width - 0.72) * 2;
      const normY = ((e.clientY - rect.top) / rect.height - 0.28) * 2;
      targetOffsetX = Math.max(-28, Math.min(28, normX * 26));
      targetOffsetY = Math.max(-24, Math.min(24, normY * 22));
    };

    const handlePointerLeave = () => {
      targetOffsetX = 0;
      targetOffsetY = 0;
    };

    hostEl?.addEventListener('pointermove', handlePointerMove, { passive: true });
    hostEl?.addEventListener('pointerleave', handlePointerLeave, { passive: true });

    const sampleOrbit = (sec: number) => {
      // Gentle variable angular speed creates a subtle "pause & hover" near the jar
      const phase = sec * 0.85 + Math.sin(sec * 0.85) * 0.28;
      const cx = 76;
      const cy = 62;
      const rx = 44;
      const ry = 22;
      return {
        x: cx + Math.sin(phase) * rx,
        y: cy + Math.sin(phase * 2) * ry,
      };
    };

    const tick = (now: number) => {
      const elapsed = (now - startTime) / 1000;
      const curr = sampleOrbit(elapsed);
      const next = sampleOrbit(elapsed + 0.04);

      // Damped spring toward pointer curiosity target
      currentOffsetX += (targetOffsetX - currentOffsetX) * 0.085;
      currentOffsetY += (targetOffsetY - currentOffsetY) * 0.085;

      const x = curr.x + currentOffsetX;
      const y = curr.y + currentOffsetY;

      const dx = next.x - curr.x;
      const dy = next.y - curr.y;
      const facingLeft = dx < -0.02;
      const pitch = Math.max(
        -24,
        Math.min(24, (Math.atan2(dy, Math.max(Math.abs(dx), 0.15)) * 180) / Math.PI)
      );

      // Subtract half bee size (23px for 46px hero bee)
      beeEl.style.transform = `translate3d(${(x - 23).toFixed(1)}px, ${(y - 23).toFixed(
        1
      )}px, 0) scaleX(${facingLeft ? -1 : 1}) rotate(${pitch.toFixed(1)}deg)`;

      // Keep recent 16 wake samples for a silky dotted trailing arc
      wakeHistory.push({ x, y });
      if (wakeHistory.length > 18) wakeHistory.shift();

      if (trailRef.current && wakeHistory.length > 2) {
        const d = wakeHistory
          .map((pt, i) => `${i === 0 ? 'M' : ' L'}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`)
          .join('');
        trailRef.current.setAttribute('d', d);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      hostEl?.removeEventListener('pointermove', handlePointerMove);
      hostEl?.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, [hostRef, reducedMotion]);

  if (reducedMotion) {
    return (
      <div
        aria-hidden="true"
        className="hidden sm:block absolute top-5 right-6 pointer-events-none z-20"
      >
        <FlyingBee size={44} hoverBob={false} />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="hidden sm:block absolute top-2 right-2 w-[160px] h-[132px] pointer-events-none z-20 overflow-visible"
    >
      <svg
        viewBox="0 0 160 132"
        className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
      >
        <path
          ref={trailRef}
          d=""
          fill="none"
          stroke="#F6C84C"
          strokeOpacity="0.48"
          strokeWidth="1.6"
          strokeDasharray="2.5 5.5"
          strokeLinecap="round"
        />
      </svg>

      <div ref={beeRef} className="absolute top-0 left-0 will-change-transform pointer-events-none">
        <FlyingBee size={46} hoverBob={false} />
      </div>
    </div>
  );
};
