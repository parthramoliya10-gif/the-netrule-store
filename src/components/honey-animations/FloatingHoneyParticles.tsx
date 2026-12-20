import React from 'react';

interface FloatingHoneyParticlesProps {
  count?: number;
  tone?: 'light' | 'dark';
}

const PARTICLES = [
  { left: '8%', top: '18%', size: 6, delay: '0s', duration: '7.5s' },
  { left: '22%', top: '68%', size: 8, delay: '1.4s', duration: '9s' },
  { left: '38%', top: '26%', size: 5, delay: '2.8s', duration: '6.8s' },
  { left: '54%', top: '76%', size: 7, delay: '0.7s', duration: '8.4s' },
  { left: '68%', top: '22%', size: 9, delay: '3.2s', duration: '9.6s' },
  { left: '82%', top: '58%', size: 6, delay: '1.9s', duration: '7.2s' },
  { left: '91%', top: '30%', size: 5, delay: '4.1s', duration: '8.8s' },
  { left: '15%', top: '42%', size: 4, delay: '2.1s', duration: '6.5s' },
];

export const FloatingHoneyParticles: React.FC<FloatingHoneyParticlesProps> = ({
  count = 8,
  tone = 'light',
}) => {
  const color = tone === 'dark' ? 'rgba(230, 168, 23, 0.5)' : 'rgba(184, 117, 18, 0.28)';

  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden pointer-events-none">
      {PARTICLES.slice(0, count).map((p, i) => (
        <span
          key={i}
          className="absolute rounded-full animate-pollen"
          style={{
            left: p.left,
            top: p.top,
            width: `${p.size}px`,
            height: `${p.size}px`,
            backgroundColor: color,
            animationDelay: p.delay,
            animationDuration: p.duration,
          }}
        />
      ))}
    </div>
  );
};
