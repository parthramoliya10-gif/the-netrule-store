import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotionPreference } from '../../hooks/useReducedMotion';

/**
 * Video-2 Inspired Editorial Honey Ring Cursor:
 * Smooth spring-lagged circular ring + pinpoint core for fine-pointer desktop viewports.
 * Expands gracefully over links, buttons, and cards; automatically disabled on touch & reduced motion.
 */
export const HoneyRingCursor: React.FC = () => {
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotionPreference();
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') {
      setEnabled(false);
      return;
    }

    const finePointerQuery = window.matchMedia('(pointer: fine)');
    const syncPointer = () => setEnabled(finePointerQuery.matches && window.innerWidth >= 1024);
    syncPointer();

    finePointerQuery.addEventListener('change', syncPointer);
    window.addEventListener('resize', syncPointer);
    return () => {
      finePointerQuery.removeEventListener('change', syncPointer);
      window.removeEventListener('resize', syncPointer);
    };
  }, [reducedMotion]);

  useEffect(() => {
    if (!enabled || !ringRef.current || !dotRef.current) return;

    const ringEl = ringRef.current;
    const dotEl = dotRef.current;

    let targetX = -100;
    let targetY = -100;
    let ringX = -100;
    let ringY = -100;
    let visible = false;
    let hoveringInteractive = false;
    let rafId = 0;

    const onMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      visible = true;

      const el = e.target as HTMLElement | null;
      hoveringInteractive = Boolean(
        el?.closest('a, button, [role="button"], input, select, textarea, article')
      );
    };

    const onLeave = () => {
      visible = false;
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave, { passive: true });

    const tick = () => {
      ringX += (targetX - ringX) * 0.18;
      ringY += (targetY - ringY) * 0.18;

      const scale = hoveringInteractive ? 1.55 : 1;
      ringEl.style.transform = `translate3d(${(ringX - 17).toFixed(1)}px, ${(
        ringY - 17
      ).toFixed(1)}px, 0) scale(${scale})`;
      ringEl.style.opacity = visible ? (hoveringInteractive ? '0.95' : '0.68') : '0';

      dotEl.style.transform = `translate3d(${(targetX - 2.5).toFixed(1)}px, ${(
        targetY - 2.5
      ).toFixed(1)}px, 0)`;
      dotEl.style.opacity = visible ? '0.9' : '0';

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="fixed inset-0 z-50 pointer-events-none no-print">
      <div
        ref={ringRef}
        className="w-[34px] h-[34px] rounded-full border-[1.5px] border-[#D9A226] dark:border-[#F6C84C] bg-[#D9A226]/5 fixed top-0 left-0 transition-[border-color,background-color] duration-150 will-change-transform opacity-0"
      />
      <div
        ref={dotRef}
        className="w-[5px] h-[5px] rounded-full bg-[#2E5126] dark:bg-[#F6C84C] fixed top-0 left-0 will-change-transform opacity-0"
      />
    </div>
  );
};
