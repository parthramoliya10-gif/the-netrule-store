import React, { useEffect, useId, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { gsap } from '../../animations/gsapAnimations';
import {
  type BeeTrajectoryPreset,
  buildTrailingWakeSvgPath,
  getAnchorsForPreset,
  GLOBAL_BEE_PROFILES,
  sampleBeePose,
} from '../../assets/animations/beePaths';
import { useBeeMotion } from '../../context/BeeMotionContext';
import { useReducedMotionPreference } from '../../hooks/useReducedMotion';
import { FlyingBee } from './FlyingBee';

function getPresetTimeMultiplier(preset: BeeTrajectoryPreset): number {
  if (preset === 'direct-forage') return 1.25;
  if (preset === 'lazy-hover') return 0.72;
  return 1.0;
}

/**
 * Global Botanical Honeybee Animation Layer for interior public storefront pages.
 * - Uses smooth closed-loop Catmull-Rom splines so bees always fly forward and bank naturally.
 * - Supports Meadow Drift, Direct Forage, and Lazy Hover trajectory presets with smooth blending.
 * - Draws a glowing golden pollen particle trail + soft luminous motes behind each bee.
 * - Strictly `pointer-events-none` and `aria-hidden="true"`.
 */
export const GlobalBeeSystem: React.FC = () => {
  const uid = useId().replace(/:/g, '');
  const glowId = `gb-glow-${uid}`;
  const containerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotionPreference();
  const { pathname } = useLocation();
  const { flightSpeed, pollenIntensity, trajectoryPreset } = useBeeMotion();

  const speedRef = useRef(flightSpeed);
  const pollenRef = useRef(pollenIntensity);
  const presetRef = useRef<BeeTrajectoryPreset>(trajectoryPreset);
  speedRef.current = flightSpeed;
  pollenRef.current = pollenIntensity;
  presetRef.current = trajectoryPreset;

  const tweensRef = useRef<gsap.core.Tween[]>([]);
  const frameUpdatersRef = useRef<Array<() => void>>([]);

  const isHomepage = pathname === '/';

  useEffect(() => {
    if (reducedMotion || isHomepage || !containerRef.current) return;

    tweensRef.current = [];
    frameUpdatersRef.current = [];

    const ctx = gsap.context(() => {
      const beeNodes = containerRef.current?.querySelectorAll<HTMLElement>('[data-global-bee]');
      const wakePaths = containerRef.current?.querySelectorAll<SVGPathElement>('[data-bee-wake]');
      const scrollWraps = containerRef.current?.querySelectorAll<HTMLElement>('[data-bee-scroll-wrap]');

      if (!beeNodes || beeNodes.length === 0) return;

      const isMobile = window.innerWidth < 768;

      beeNodes.forEach((node, idx) => {
        const profile = GLOBAL_BEE_PROFILES[idx];
        const wakeEl = wakePaths?.[idx];
        const moteCores = containerRef.current?.querySelectorAll<SVGCircleElement>(
          `[data-bee-mote="${profile?.id}"]`
        );
        const moteHalos = containerRef.current?.querySelectorAll<SVGCircleElement>(
          `[data-bee-halo="${profile?.id}"]`
        );

        if (!profile) return;

        if (isMobile && !profile.mobileVisible) {
          gsap.set(node, { autoAlpha: 0 });
          if (wakeEl) wakeEl.setAttribute('d', '');
          moteCores?.forEach((m) => m.setAttribute('opacity', '0'));
          moteHalos?.forEach((m) => m.setAttribute('opacity', '0'));
          return;
        }

        const state = { progress: profile.startOffset };
        const halfSize = profile.size / 2;

        let hasPose = false;
        let dispX = 0;
        let dispY = 0;
        let dispTilt = 0;
        let dispScale = 1;

        const applyFrame = () => {
          const vw = window.innerWidth;
          const vh = window.innerHeight;
          const preset = presetRef.current;
          const activeAnchors = getAnchorsForPreset(profile.id, preset, profile.anchors);
          const pose = sampleBeePose(activeAnchors, state.progress, vw, vh);

          // Lazy Hover adds a gentle floating figure-8 bob along the spline
          const bobX =
            preset === 'lazy-hover' ? Math.sin(state.progress * Math.PI * 16) * 10 : 0;
          const bobY =
            preset === 'lazy-hover' ? Math.sin(state.progress * Math.PI * 32) * 6 : 0;

          const targetX = pose.x + bobX;
          const targetY = pose.y + bobY;

          if (!hasPose) {
            dispX = targetX;
            dispY = targetY;
            dispTilt = pose.tiltDeg;
            dispScale = pose.scale;
            hasPose = true;
          } else {
            const blend = 0.18;
            dispX += (targetX - dispX) * blend;
            dispY += (targetY - dispY) * blend;
            dispTilt += (pose.tiltDeg - dispTilt) * blend;
            dispScale += (pose.scale - dispScale) * blend;
          }

          const scaleX = pose.facingLeft ? -dispScale : dispScale;

          node.style.transform = `translate3d(${(dispX - halfSize).toFixed(1)}px, ${(
            dispY - halfSize
          ).toFixed(1)}px, 0) scaleX(${scaleX.toFixed(3)}) scaleY(${dispScale.toFixed(
            3
          )}) rotate(${dispTilt.toFixed(1)}deg)`;
          node.style.opacity = String(profile.baseOpacity);

          const pollen = pollenRef.current;
          const trailSpan = preset === 'direct-forage' ? 0.065 : preset === 'lazy-hover' ? 0.105 : 0.085;
          const trail = buildTrailingWakeSvgPath(activeAnchors, state.progress, vw, vh, trailSpan, 16);
          if (wakeEl) {
            if (pollen <= 0.01) {
              wakeEl.setAttribute('d', '');
              wakeEl.setAttribute('stroke-opacity', '0');
            } else {
              wakeEl.setAttribute('d', trail.d);
              wakeEl.setAttribute('stroke-opacity', Math.min(0.78, 0.45 * pollen).toFixed(2));
            }
          }
          if (moteCores && moteHalos) {
            const sizeScale = 0.65 + 0.35 * pollen;
            trail.motes.forEach((mote, mIdx) => {
              const core = moteCores[mIdx];
              const halo = moteHalos[mIdx];
              if (core) {
                core.setAttribute('cx', mote.x.toFixed(1));
                core.setAttribute('cy', mote.y.toFixed(1));
                core.setAttribute('r', (mote.r * sizeScale).toFixed(2));
                core.setAttribute(
                  'opacity',
                  pollen <= 0.01 ? '0' : Math.min(0.98, mote.opacity * 1.2 * pollen).toFixed(2)
                );
              }
              if (halo) {
                halo.setAttribute('cx', mote.x.toFixed(1));
                halo.setAttribute('cy', mote.y.toFixed(1));
                halo.setAttribute('r', (mote.r * 2.6 * sizeScale).toFixed(2));
                halo.setAttribute(
                  'opacity',
                  pollen <= 0.01 ? '0' : Math.min(0.75, mote.opacity * 0.42 * pollen).toFixed(2)
                );
              }
            });
          }
        };

        applyFrame();
        frameUpdatersRef.current.push(applyFrame);

        const tw = gsap.to(state, {
          progress: profile.startOffset + 1,
          duration: profile.duration,
          repeat: -1,
          ease: 'none',
          onUpdate: applyFrame,
        });
        tw.timeScale(speedRef.current * getPresetTimeMultiplier(presetRef.current));
        tweensRef.current.push(tw);
      });

      if (scrollWraps && scrollWraps.length > 0) {
        scrollWraps.forEach((wrap, idx) => {
          const direction = idx % 2 === 0 ? -1 : 1;
          gsap.to(wrap, {
            y: direction * 48,
            ease: 'none',
            scrollTrigger: {
              trigger: document.documentElement,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 1.4,
            },
          });
        });
      }
    }, containerRef);

    return () => {
      tweensRef.current = [];
      frameUpdatersRef.current = [];
      ctx.revert();
    };
  }, [reducedMotion, pathname, isHomepage]);

  useEffect(() => {
    const timeScale = flightSpeed * getPresetTimeMultiplier(trajectoryPreset);
    tweensRef.current.forEach((tw) => {
      tw.timeScale(timeScale);
    });
    frameUpdatersRef.current.forEach((fn) => fn());
  }, [flightSpeed, pollenIntensity, trajectoryPreset]);

  if (reducedMotion || isHomepage) return null;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="fixed inset-0 z-30 pointer-events-none overflow-hidden"
    >
      {GLOBAL_BEE_PROFILES.map((profile) => (
        <div key={profile.id} data-bee-scroll-wrap className="absolute inset-0 pointer-events-none">
          <svg className="absolute inset-0 w-full h-full pointer-events-none overflow-visible">
            <defs>
              <filter id={`${glowId}-${profile.id}`} x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="2.2" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <g filter={`url(#${glowId}-${profile.id})`}>
              <path
                data-bee-wake
                d=""
                fill="none"
                stroke="#F6C84C"
                strokeOpacity="0.45"
                strokeWidth="1.6"
                strokeDasharray="2 7"
                strokeLinecap="round"
              />
              {[0, 1, 2].map((moteIdx) => (
                <React.Fragment key={moteIdx}>
                  <circle
                    data-bee-halo={profile.id}
                    cx="-20"
                    cy="-20"
                    r="4"
                    fill="#E6A817"
                    opacity="0"
                  />
                  <circle
                    data-bee-mote={profile.id}
                    cx="-20"
                    cy="-20"
                    r="1.8"
                    fill="#FFF3B2"
                    opacity="0"
                  />
                </React.Fragment>
              ))}
            </g>
          </svg>

          <div
            data-global-bee
            className="absolute top-0 left-0 will-change-transform pointer-events-none"
          >
            <FlyingBee size={profile.size} hoverBob={false} />
          </div>
        </div>
      ))}
    </div>
  );
};
