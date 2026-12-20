import React, { useEffect, useId, useRef, useState } from 'react';
import { ScrollTrigger } from '../../animations/gsapAnimations';
import type { BeeTrajectoryPreset } from '../../assets/animations/beePaths';
import { useBeeMotion } from '../../context/BeeMotionContext';
import { useReducedMotionPreference } from '../../hooks/useReducedMotion';
import { RealisticBee } from './RealisticBee';

interface AnchorPoint {
  x: number;
  y: number;
  el: HTMLElement | null;
}

interface ScrollCheckpoint {
  progress: number;
  x: number;
  y: number;
  facingLeft: boolean;
  rotate: number;
  scale: number;
  perched: boolean;
  opacity: number;
  flowerEl?: HTMLElement | null;
}

interface PollenGrain {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  maxAge: number;
  radius: number;
  active: boolean;
}

const BEE_BASE_SIZE = 136;
const POLLEN_POOL_SIZE = 32;

/**
 * Video-1 Inspired Scroll-Choreographed Photorealistic Honeybee Journey:
 * - Uses despilled macro honeybee sprites with animated translucent wing motion blur.
 * - Caches DOM anchor positions cleanly (zero layout thrashing inside rAF).
 * - Scales up mid-flight for realistic depth parallax as the bee glides across the viewport,
 *   turns smoothly along its flight vector, lands on real blush cosmos flower stamens,
 *   and sheds glowing golden pollen dust particles synced to the corner control widget.
 */
export const ScrollBeeJourney: React.FC = () => {
  const uid = useId().replace(/:/g, '');
  const glowFilterId = `sb-glow-${uid}`;
  const wakeGradId = `sb-wake-${uid}`;

  const beeWrapRef = useRef<HTMLDivElement>(null);
  const wakePathRef = useRef<SVGPathElement>(null);
  const pollenCoreRefs = useRef<Array<SVGCircleElement | null>>([]);
  const pollenHaloRefs = useRef<Array<SVGCircleElement | null>>([]);

  const reducedMotion = useReducedMotionPreference();
  const { flightSpeed, pollenIntensity, trajectoryPreset } = useBeeMotion();
  const speedRef = useRef(flightSpeed);
  const pollenRef = useRef(pollenIntensity);
  const presetRef = useRef<BeeTrajectoryPreset>(trajectoryPreset);
  speedRef.current = flightSpeed;
  pollenRef.current = pollenIntensity;
  presetRef.current = trajectoryPreset;

  const [posture, setPosture] = useState<'flying' | 'perched'>('perched');

  useEffect(() => {
    if (reducedMotion || !beeWrapRef.current) return;

    const beeNode = beeWrapRef.current;
    const wakeNode = wakePathRef.current;
    const trailPoints: Array<{ x: number; y: number }> = [];

    const pollenPool: PollenGrain[] = Array.from({ length: POLLEN_POOL_SIZE }, () => ({
      x: -60,
      y: -60,
      vx: 0,
      vy: 0,
      age: 1,
      maxAge: 1,
      radius: 2,
      active: false,
    }));
    let poolCursor = 0;

    let cachedHero: AnchorPoint = { x: window.innerWidth * 0.72, y: 205, el: null };
    let cachedColFlower: AnchorPoint = { x: window.innerWidth * 0.84, y: 360, el: null };
    let cachedHoneycomb: AnchorPoint = { x: window.innerWidth * 0.34, y: 320, el: null };
    let cachedRitualFlower: AnchorPoint = { x: window.innerWidth * 0.8, y: 340, el: null };
    let cachedBestPt: AnchorPoint = { x: window.innerWidth * 0.82, y: 380, el: null };
    let activeHoveredFlower: { el: HTMLElement; rect: DOMRect } | null = null;
    let lastAnchorRefresh = 0;

    const measureAnchor = (
      selector: string,
      fallbackXRatio: number,
      fallbackYRatio: number,
      anchorXOffset: number,
      anchorYOffset: number
    ): AnchorPoint => {
      const el = document.querySelector<HTMLElement>(selector);
      if (!el) {
        return {
          x: window.innerWidth * fallbackXRatio,
          y: window.innerHeight * fallbackYRatio,
          el: null,
        };
      }
      const rect = el.getBoundingClientRect();
      return {
        x: rect.left + rect.width * anchorXOffset,
        y: rect.top + rect.height * anchorYOffset,
        el,
      };
    };

    const refreshAnchors = () => {
      cachedHero = measureAnchor('[data-bee-stop="hero"]', 0.74, 0.28, 0.68, 0.32);
      cachedColFlower = measureAnchor('[data-flower-bloom="collections"]', 0.84, 0.42, 0.48, 0.36);
      cachedHoneycomb = measureAnchor('[data-bee-stop="honeycomb"]', 0.35, 0.32, 0.28, 0.26);
      cachedRitualFlower = measureAnchor('[data-flower-bloom="ritual"]', 0.8, 0.42, 0.48, 0.36);
      cachedBestPt = measureAnchor('[data-bee-stop="bestsellers"]', 0.82, 0.45, 0.88, 0.14);

      const hovered = document.querySelector<HTMLElement>(
        '[data-flower-bloom][data-flower-active="true"]'
      );
      if (hovered) {
        const rect = hovered.getBoundingClientRect();
        if (rect.bottom > 40 && rect.top < window.innerHeight - 40) {
          activeHoveredFlower = { el: hovered, rect };
        } else {
          activeHoveredFlower = null;
        }
      } else {
        activeHoveredFlower = null;
      }
      lastAnchorRefresh = performance.now();
    };

    let lastPosture: 'flying' | 'perched' = 'perched';
    let targetX = window.innerWidth * 0.72;
    let targetY = 205;
    let targetScale = 1;
    let targetRotate = -5;
    let targetFacing = -1; // -1 facing left, +1 facing right
    let targetOpacity = 0.98;
    let activeAutoFlower: HTMLElement | null = null;

    let currentX = targetX;
    let currentY = targetY;
    let currentScale = targetScale;
    let currentRotate = targetRotate;
    let currentFacing = targetFacing;
    let currentOpacity = targetOpacity;
    let prevX = targetX;
    let prevY = targetY;
    let lastSpawnMs = 0;
    let lastFrameMs = performance.now();
    let rafId = 0;

    const spawnPollen = (x: number, y: number, boost = false) => {
      const grain = pollenPool[poolCursor];
      poolCursor = (poolCursor + 1) % POLLEN_POOL_SIZE;

      const spread = boost ? 28 : 16;
      grain.x = x + (Math.random() - 0.5) * (boost ? 18 : 8);
      grain.y = y + (Math.random() - 0.5) * (boost ? 12 : 6);
      grain.vx = (Math.random() - 0.5) * spread;
      grain.vy = 10 + Math.random() * (boost ? 26 : 16);
      grain.age = 0;
      grain.maxAge = 0.95 + Math.random() * 0.8;
      grain.radius = boost ? 1.9 + Math.random() * 2.0 : 1.3 + Math.random() * 1.4;
      grain.active = true;
    };

    const setAutoFlowerClass = (nextEl: HTMLElement | null) => {
      if (activeAutoFlower && activeAutoFlower !== nextEl) {
        activeAutoFlower.classList.remove('flower-pollinating');
      }
      if (nextEl && !nextEl.classList.contains('flower-pollinating')) {
        nextEl.classList.add('flower-pollinating');
      }
      activeAutoFlower = nextEl;
    };

    const computePoseFromScroll = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const isMobile = vw < 768;

      if (activeHoveredFlower) {
        const fRect = activeHoveredFlower.rect;
        const stamenX = fRect.left + fRect.width * 0.48;
        const stamenY = fRect.top + fRect.height * 0.36;
        const flyFromLeft = currentX <= stamenX;

        targetX = Math.min(vw - 64, Math.max(64, stamenX + (flyFromLeft ? -26 : 26)));
        targetY = Math.max(78, Math.min(vh - 64, stamenY - 24));
        targetFacing = flyFromLeft ? 1 : -1;
        targetRotate = flyFromLeft ? 12 : -12;
        targetScale = isMobile ? 0.82 : 1.02;
        targetOpacity = 1;

        setAutoFlowerClass(activeHoveredFlower.el);
        if (lastPosture !== 'perched') {
          lastPosture = 'perched';
          setPosture('perched');
        }
        return true;
      }

      const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      const p = Math.max(0, Math.min(1, window.scrollY / maxScroll));

      const checkpoints: ScrollCheckpoint[] = [
        // 1. Perched gently on the hero honey jar scene
        {
          progress: 0,
          x: Math.min(vw - 82, Math.max(72, cachedHero.x)),
          y: Math.max(106, Math.min(vh * 0.62, cachedHero.y)),
          facingLeft: true,
          rotate: -6,
          scale: isMobile ? 0.68 : 0.94,
          perched: true,
          opacity: 0.99,
        },
        // 2. Dramatic Video-1 mid-flight swoop close to the camera across typography
        {
          progress: 0.14,
          x: vw * (isMobile ? 0.36 : 0.44),
          y: vh * 0.42,
          facingLeft: true,
          rotate: 16,
          scale: isMobile ? 0.86 : 1.48,
          perched: false,
          opacity: 0.99,
        },
        // 3. Lands on real blush cosmos flower stamen beside the collection spotlight
        {
          progress: 0.28,
          x: Math.min(vw - 74, Math.max(72, cachedColFlower.x - 18)),
          y: Math.max(102, Math.min(vh * 0.78, cachedColFlower.y - 26)),
          facingLeft: false,
          rotate: 12,
          scale: isMobile ? 0.74 : 1.02,
          perched: true,
          opacity: 0.99,
          flowerEl: cachedColFlower.el,
        },
        // 4. Sweeps smoothly rightward toward best sellers
        {
          progress: 0.42,
          x: vw * (isMobile ? 0.52 : 0.6),
          y: vh * 0.46,
          facingLeft: false,
          rotate: 12,
          scale: isMobile ? 0.82 : 1.32,
          perched: false,
          opacity: 0.98,
        },
        // 5. Hovers near Video-2 dripping golden honeycomb edge
        {
          progress: 0.56,
          x: Math.min(vw - 72, Math.max(72, cachedHoneycomb.x)),
          y: Math.max(104, Math.min(vh * 0.66, cachedHoneycomb.y)),
          facingLeft: false,
          rotate: -6,
          scale: isMobile ? 0.74 : 1.12,
          perched: false,
          opacity: 0.99,
        },
        // 6. Visits ritual macro cosmos flower
        {
          progress: 0.68,
          x: Math.min(vw - 74, Math.max(72, cachedRitualFlower.x + 14)),
          y: Math.max(108, Math.min(vh * 0.76, cachedRitualFlower.y - 24)),
          facingLeft: true,
          rotate: 10,
          scale: isMobile ? 0.72 : 1.0,
          perched: true,
          opacity: 0.98,
          flowerEl: cachedRitualFlower.el,
        },
        // 7. Gentle departure upward past best sellers
        {
          progress: 0.82,
          x: Math.min(vw - 78, Math.max(72, cachedBestPt.x)),
          y: Math.max(110, Math.min(vh * 0.68, cachedBestPt.y)),
          facingLeft: true,
          rotate: 8,
          scale: isMobile ? 0.68 : 0.92,
          perched: false,
          opacity: 0.86,
        },
        {
          progress: 0.94,
          x: vw * 0.88,
          y: vh * 0.22,
          facingLeft: false,
          rotate: -18,
          scale: 0.78,
          perched: false,
          opacity: 0,
        },
      ];

      let prev = checkpoints[0];
      let next = checkpoints[checkpoints.length - 1];
      for (let i = 0; i < checkpoints.length - 1; i++) {
        if (p >= checkpoints[i].progress && p <= checkpoints[i + 1].progress) {
          prev = checkpoints[i];
          next = checkpoints[i + 1];
          break;
        }
      }

      const span = Math.max(0.0001, next.progress - prev.progress);
      const rawT = Math.max(0, Math.min(1, (p - prev.progress) / span));
      const t = rawT * rawT * (3 - 2 * rawT);

      const preset = presetRef.current;
      const arcMultiplier =
        preset === 'direct-forage' ? 0.22 : preset === 'lazy-hover' ? 1.55 : 1.0;
      const liftHeight = preset === 'direct-forage' ? 12 : preset === 'lazy-hover' ? 52 : 34;
      const tiltMultiplier = preset === 'direct-forage' ? 1.15 : 1.0;

      const arcBulge = Math.sin(t * Math.PI) * (prev.facingLeft ? -56 : 56) * arcMultiplier;

      targetX = prev.x + (next.x - prev.x) * t + arcBulge;
      targetY = prev.y + (next.y - prev.y) * t - Math.sin(t * Math.PI) * liftHeight;
      targetScale = prev.scale + (next.scale - prev.scale) * t;
      targetRotate = (prev.rotate + (next.rotate - prev.rotate) * t) * tiltMultiplier;
      targetOpacity = prev.opacity + (next.opacity - prev.opacity) * t;
      targetFacing = rawT < 0.5 ? (prev.facingLeft ? -1 : 1) : next.facingLeft ? -1 : 1;

      if (rawT < 0.16 && prev.flowerEl) {
        setAutoFlowerClass(prev.flowerEl);
      } else if (rawT > 0.84 && next.flowerEl) {
        setAutoFlowerClass(next.flowerEl);
      } else {
        setAutoFlowerClass(null);
      }

      const nextPosture: 'flying' | 'perched' =
        (rawT < 0.14 && prev.perched) || (rawT > 0.86 && next.perched)
          ? 'perched'
          : 'flying';

      if (nextPosture !== lastPosture) {
        lastPosture = nextPosture;
        setPosture(nextPosture);
      }

      return false;
    };

    const onScrollOrResize = () => {
      refreshAnchors();
      computePoseFromScroll();
    };

    const st = ScrollTrigger.create({
      trigger: document.documentElement,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: onScrollOrResize,
      onRefresh: onScrollOrResize,
    });

    window.addEventListener('resize', onScrollOrResize, { passive: true });
    window.addEventListener('scroll', refreshAnchors, { passive: true });

    // Also refresh hover detection smoothly when user moves pointer onto a flower
    const onPointerOver = () => refreshAnchors();
    document.addEventListener('pointerover', onPointerOver, { passive: true });
    document.addEventListener('pointerout', onPointerOver, { passive: true });

    refreshAnchors();
    computePoseFromScroll();
    currentX = targetX;
    currentY = targetY;
    currentScale = targetScale;
    currentRotate = targetRotate;
    currentFacing = targetFacing;
    currentOpacity = targetOpacity;
    prevX = currentX;
    prevY = currentY;

    let hoverSec = 0;
    const renderLoop = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameMs) / 1000));
      lastFrameMs = now;

      // Refresh DOM anchors at most ~5Hz so layout stays buttery 60fps
      if (now - lastAnchorRefresh > 200) {
        refreshAnchors();
      }

      const speed = speedRef.current;
      const pollen = pollenRef.current;
      const preset = presetRef.current;

      const presetMotion =
        preset === 'direct-forage'
          ? {
              hoverSpeed: 1.2,
              hoverX: 3.5,
              hoverY: 2.2,
              perchX: 1.6,
              perchY: 1.4,
              driftX: 0,
              driftY: 0,
              lerpMul: 1.38,
            }
          : preset === 'lazy-hover'
            ? {
                hoverSpeed: 0.72,
                hoverX: 15,
                hoverY: 10,
                perchX: 5.5,
                perchY: 4.5,
                driftX: 24,
                driftY: 12,
                lerpMul: 0.68,
              }
            : {
                hoverSpeed: 1.0,
                hoverX: 8,
                hoverY: 5.5,
                perchX: 2.8,
                perchY: 2.2,
                driftX: 10,
                driftY: 4.5,
                lerpMul: 1.0,
              };

      hoverSec += dt * speed * presetMotion.hoverSpeed;

      const isFlowerHovering = computePoseFromScroll();

      const hoverX =
        Math.sin(hoverSec * 1.6) *
          (lastPosture === 'perched' ? presetMotion.perchX : presetMotion.hoverX) +
        (lastPosture === 'perched' ? 0 : Math.sin(hoverSec * 0.8) * presetMotion.driftX);
      const hoverY =
        Math.cos(hoverSec * 2.1) *
          (lastPosture === 'perched' ? presetMotion.perchY : presetMotion.hoverY) +
        (lastPosture === 'perched' ? 0 : Math.sin(hoverSec * 1.6) * presetMotion.driftY);

      const lerpFactor = Math.min(
        0.34,
        (isFlowerHovering ? 0.12 : 0.14) * (0.6 + 0.4 * speed) * presetMotion.lerpMul
      );
      currentX += (targetX + hoverX - currentX) * lerpFactor;
      currentY += (targetY + hoverY - currentY) * lerpFactor;
      currentScale += (targetScale - currentScale) * lerpFactor;
      currentRotate += (targetRotate - currentRotate) * lerpFactor;
      currentOpacity += (targetOpacity - currentOpacity) * lerpFactor;
      // Smooth turn-around flip so the bee pivots smoothly instead of teleporting direction
      currentFacing += (targetFacing - currentFacing) * Math.min(0.28, lerpFactor * 1.6);
      const safeFacing =
        Math.abs(currentFacing) < 0.2 ? (currentFacing < 0 ? -0.2 : 0.2) : currentFacing;

      const halfX = BEE_BASE_SIZE / 2;
      const halfY = Math.round(BEE_BASE_SIZE * 0.96) / 2;
      const sx = safeFacing * currentScale;
      beeNode.style.transform = `translate3d(${(currentX - halfX).toFixed(1)}px, ${(
        currentY - halfY
      ).toFixed(1)}px, 0) scaleX(${sx.toFixed(3)}) scaleY(${currentScale.toFixed(
        3
      )}) rotate(${currentRotate.toFixed(1)}deg)`;
      beeNode.style.opacity = currentOpacity.toFixed(2);

      // Speed calculation to spawn luminous golden pollen particles proportionally
      const frameDist = Math.hypot(currentX - prevX, currentY - prevY);
      prevX = currentX;
      prevY = currentY;

      if (pollen > 0.01) {
        const baseInterval = isFlowerHovering ? 48 : frameDist > 1.2 ? 30 : 155;
        const spawnInterval = baseInterval / ((0.35 + 0.65 * pollen) * (0.65 + 0.35 * speed));
        if (currentOpacity > 0.25 && now - lastSpawnMs >= spawnInterval) {
          lastSpawnMs = now;
          const tailOffsetX = (safeFacing < 0 ? 28 : -28) * currentScale;
          spawnPollen(currentX + tailOffsetX, currentY + 10 * currentScale, isFlowerHovering || frameDist > 6);
        }
      }

      const sizeBoost = 0.65 + 0.35 * pollen;
      for (let i = 0; i < POLLEN_POOL_SIZE; i++) {
        const g = pollenPool[i];
        const coreEl = pollenCoreRefs.current[i];
        const haloEl = pollenHaloRefs.current[i];
        if (!coreEl || !haloEl) continue;

        if (!g.active || pollen <= 0.01) {
          if (pollen <= 0.01) g.active = false;
          coreEl.setAttribute('opacity', '0');
          haloEl.setAttribute('opacity', '0');
          continue;
        }

        g.age += dt;
        if (g.age >= g.maxAge) {
          g.active = false;
          coreEl.setAttribute('opacity', '0');
          haloEl.setAttribute('opacity', '0');
          continue;
        }

        g.x += g.vx * dt;
        g.y += g.vy * dt;
        g.vx *= 0.985;

        const lifeRatio = 1 - g.age / g.maxAge;
        const alpha = Math.sin(Math.min(1, g.age * 4) * (Math.PI / 2)) * lifeRatio;
        const r = Math.max(0.4, g.radius * (0.45 + 0.55 * lifeRatio) * sizeBoost);
        const coreAlpha = Math.min(1, alpha * 0.92 * Math.min(1.2, pollen));
        const haloAlpha = Math.min(0.7, alpha * 0.36 * pollen);

        coreEl.setAttribute('cx', g.x.toFixed(1));
        coreEl.setAttribute('cy', g.y.toFixed(1));
        coreEl.setAttribute('r', r.toFixed(2));
        coreEl.setAttribute('opacity', coreAlpha.toFixed(2));

        haloEl.setAttribute('cx', g.x.toFixed(1));
        haloEl.setAttribute('cy', g.y.toFixed(1));
        haloEl.setAttribute('r', (r * 2.6).toFixed(2));
        haloEl.setAttribute('opacity', haloAlpha.toFixed(2));
      }

      const lastPt = trailPoints[trailPoints.length - 1];
      const movedDist = lastPt ? Math.hypot(currentX - lastPt.x, currentY - lastPt.y) : 999;
      if (movedDist > 5) {
        trailPoints.push({ x: currentX, y: currentY });
        if (trailPoints.length > 20) trailPoints.shift();
      } else if (trailPoints.length > 2 && lastPosture === 'perched') {
        trailPoints.shift();
      }

      if (wakeNode) {
        if (pollen <= 0.01) {
          wakeNode.setAttribute('d', '');
          wakeNode.setAttribute('stroke-opacity', '0');
        } else if (trailPoints.length > 2 && currentOpacity > 0.15) {
          const d = trailPoints
            .map((pt, i) => `${i === 0 ? 'M' : ' L'}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`)
            .join('');
          wakeNode.setAttribute('d', d);
          wakeNode.setAttribute(
            'stroke-opacity',
            Math.min(0.78, 0.44 * currentOpacity * pollen).toFixed(2)
          );
        } else {
          wakeNode.setAttribute('d', '');
        }
      }

      rafId = requestAnimationFrame(renderLoop);
    };

    rafId = requestAnimationFrame(renderLoop);

    return () => {
      cancelAnimationFrame(rafId);
      st.kill();
      window.removeEventListener('resize', onScrollOrResize);
      window.removeEventListener('scroll', refreshAnchors);
      document.removeEventListener('pointerover', onPointerOver);
      document.removeEventListener('pointerout', onPointerOver);
      setAutoFlowerClass(null);
    };
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-30 pointer-events-none overflow-hidden"
    >
      <svg className="absolute inset-0 w-full h-full pointer-events-none overflow-visible">
        <defs>
          <filter id={glowFilterId} x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="2.6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id={wakeGradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#D9A226" stopOpacity="0.08" />
            <stop offset="50%" stopColor="#F6C84C" stopOpacity="0.62" />
            <stop offset="100%" stopColor="#FFF0A8" stopOpacity="0.92" />
          </linearGradient>
        </defs>

        <path
          ref={wakePathRef}
          d=""
          fill="none"
          stroke={`url(#${wakeGradId})`}
          filter={`url(#${glowFilterId})`}
          strokeWidth="2"
          strokeDasharray="3 7"
          strokeLinecap="round"
        />

        <g filter={`url(#${glowFilterId})`}>
          {Array.from({ length: POLLEN_POOL_SIZE }).map((_, idx) => (
            <React.Fragment key={idx}>
              <circle
                ref={(el) => {
                  pollenHaloRefs.current[idx] = el;
                }}
                cx="-60"
                cy="-60"
                r="4"
                fill="#F6C84C"
                opacity="0"
              />
              <circle
                ref={(el) => {
                  pollenCoreRefs.current[idx] = el;
                }}
                cx="-60"
                cy="-60"
                r="1.8"
                fill="#FFF4B8"
                opacity="0"
              />
            </React.Fragment>
          ))}
        </g>
      </svg>

      <div
        ref={beeWrapRef}
        className="absolute top-0 left-0 will-change-transform pointer-events-none"
      >
        <RealisticBee size={BEE_BASE_SIZE} posture={posture} hoverBob={false} showShadow />
      </div>
    </div>
  );
};
