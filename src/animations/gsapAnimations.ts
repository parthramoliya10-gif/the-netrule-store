import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CategoryAnimationStyle } from '../data/types';

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

/**
 * Applies one of nine distinct honey-inspired GSAP ScrollTrigger animations
 * to each category showcase section on the Categories page.
 * Returns a cleanup function via gsap.context() so animations never leak.
 */
export function attachCategoryScrollAnimation(
  container: HTMLElement,
  style: CategoryAnimationStyle
): () => void {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return () => {};

  const ctx = gsap.context(() => {
    const media = container.querySelector<HTMLElement>('[data-anim="media"]');
    const content = container.querySelector<HTMLElement>('[data-anim="content"]');
    const cards = container.querySelectorAll<HTMLElement>('[data-anim="card"]');
    const bee = container.querySelector<HTMLElement>('[data-anim="section-bee"]');

    const triggerConfig = {
      trigger: container,
      start: 'top 80%',
      end: 'bottom 25%',
      toggleActions: 'play none none reverse',
    };

    if (media && content) {
      switch (style) {
        case 'silk-lift':
          gsap.fromTo(
            media,
            { y: 54, opacity: 0, scale: 0.96 },
            { y: 0, opacity: 1, scale: 1, duration: 0.95, ease: 'power3.out', scrollTrigger: triggerConfig }
          );
          gsap.fromTo(
            content,
            { y: 36, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.85, delay: 0.12, ease: 'power3.out', scrollTrigger: triggerConfig }
          );
          break;

        case 'curtain-reveal':
          gsap.fromTo(
            media,
            { clipPath: 'inset(18% 0% 18% 0% round 12px)', opacity: 0.25 },
            {
              clipPath: 'inset(0% 0% 0% 0% round 12px)',
              opacity: 1,
              duration: 1.05,
              ease: 'power4.out',
              scrollTrigger: triggerConfig,
            }
          );
          gsap.fromTo(
            content,
            { x: -40, opacity: 0 },
            { x: 0, opacity: 1, duration: 0.85, ease: 'power3.out', scrollTrigger: triggerConfig }
          );
          break;

        case 'glide-horizontal':
          gsap.fromTo(
            media,
            { x: -64, opacity: 0 },
            { x: 0, opacity: 1, duration: 0.9, ease: 'power3.out', scrollTrigger: triggerConfig }
          );
          gsap.fromTo(
            content,
            { x: 56, opacity: 0 },
            { x: 0, opacity: 1, duration: 0.9, delay: 0.08, ease: 'power3.out', scrollTrigger: triggerConfig }
          );
          break;

        case 'hex-zoom':
          gsap.fromTo(
            media,
            { scale: 0.86, rotate: -2, opacity: 0 },
            { scale: 1, rotate: 0, opacity: 1, duration: 0.95, ease: 'expo.out', scrollTrigger: triggerConfig }
          );
          gsap.fromTo(
            content,
            { y: 30, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.8, delay: 0.15, ease: 'power2.out', scrollTrigger: triggerConfig }
          );
          break;

        case 'editorial-split':
          gsap.fromTo(
            media,
            { y: -32, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out', scrollTrigger: triggerConfig }
          );
          gsap.fromTo(
            content,
            { y: 42, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out', scrollTrigger: triggerConfig }
          );
          break;

        case 'drift-parallax':
          gsap.fromTo(
            media,
            { y: 44, opacity: 0.3 },
            {
              y: -18,
              opacity: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: container,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.8,
              },
            }
          );
          gsap.fromTo(
            content,
            { y: 32, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.8, ease: 'power2.out', scrollTrigger: triggerConfig }
          );
          break;

        case 'aperture-unveil':
          gsap.fromTo(
            media,
            { clipPath: 'circle(24% at 50% 50%)', opacity: 0.35 },
            {
              clipPath: 'circle(85% at 50% 50%)',
              opacity: 1,
              duration: 1.1,
              ease: 'power3.out',
              scrollTrigger: triggerConfig,
            }
          );
          gsap.fromTo(
            content,
            { y: 28, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.85, delay: 0.12, ease: 'power3.out', scrollTrigger: triggerConfig }
          );
          break;

        case 'cascade-flow':
          gsap.fromTo(
            media,
            { x: 48, y: 24, opacity: 0 },
            { x: 0, y: 0, opacity: 1, duration: 0.95, ease: 'power3.out', scrollTrigger: triggerConfig }
          );
          gsap.fromTo(
            content,
            { x: -32, y: 24, opacity: 0 },
            { x: 0, y: 0, opacity: 1, duration: 0.95, ease: 'power3.out', scrollTrigger: triggerConfig }
          );
          break;

        case 'golden-horizon':
          gsap.fromTo(
            media,
            { scale: 1.08, opacity: 0 },
            { scale: 1, opacity: 1, duration: 1.05, ease: 'power2.out', scrollTrigger: triggerConfig }
          );
          gsap.fromTo(
            content,
            { y: 40, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.9, delay: 0.1, ease: 'power3.out', scrollTrigger: triggerConfig }
          );
          break;
      }
    }

    if (cards.length > 0) {
      gsap.fromTo(
        cards,
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.12,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: container,
            start: 'top 68%',
            toggleActions: 'play none none reverse',
          },
        }
      );
    }

    if (bee) {
      const dir = bee.dataset.beeDir === 'rtl' ? -1 : 1;
      gsap.fromTo(
        bee,
        { x: -64 * dir, y: 26, rotate: -18 * dir, scale: 0.84, opacity: 0 },
        {
          keyframes: [
            { x: -12 * dir, y: -18, rotate: -6 * dir, scale: 1.02, opacity: 0.95 },
            { x: 42 * dir, y: -8, rotate: 12 * dir, scale: 0.98, opacity: 0.95 },
            { x: 84 * dir, y: 18, rotate: 20 * dir, scale: 0.88, opacity: 0.35 },
          ],
          ease: 'none',
          scrollTrigger: {
            trigger: container,
            start: 'top 86%',
            end: 'bottom 18%',
            scrub: 1.0,
          },
        }
      );
    }
  }, container);

  return () => ctx.revert();
}
