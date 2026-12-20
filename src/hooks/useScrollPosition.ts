import { useEffect, useState } from 'react';

export function useScrollPosition(): { scrollY: number; scrollProgress: number } {
  const [state, setState] = useState({ scrollY: 0, scrollProgress: 0 });

  useEffect(() => {
    let frameId: number | null = null;
    const handleScroll = () => {
      if (frameId !== null) return;
      frameId = window.requestAnimationFrame(() => {
        const scrollY = window.scrollY;
        const maxScroll = Math.max(
          document.documentElement.scrollHeight - window.innerHeight,
          1
        );
        setState({
          scrollY,
          scrollProgress: Math.min(Math.max(scrollY / maxScroll, 0), 1),
        });
        frameId = null;
      });
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (frameId !== null) window.cancelAnimationFrame(frameId);
    };
  }, []);

  return state;
}
