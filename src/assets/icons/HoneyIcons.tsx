import React from 'react';

export const HoneycombHexIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className} aria-hidden="true">
    <path d="M12 2.5l5.5 3.2v6.4L12 15.3 6.5 12.1V5.7L12 2.5z" />
    <path d="M17.5 12.1l4 2.3v4.6l-4 2.3-4-2.3v-4.6l4-2.3z" />
    <path d="M6.5 12.1l4 2.3v4.6l-4 2.3-4-2.3v-4.6l4-2.3z" />
  </svg>
);

export const HoneyDipperIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" className={className} aria-hidden="true">
    <path d="M14.5 9.5L4 20" />
    <ellipse cx="16.5" cy="7.5" rx="4.2" ry="3.2" transform="rotate(-45 16.5 7.5)" />
    <path d="M14 5l5 5" />
    <path d="M12.5 7l4.5 4.5" />
    <path d="M17 15.5c0 1.4-1 2.5-2.2 2.5S12.6 16.9 12.6 15.5c0-1.2 1.2-2.7 2.2-3.7 1 1 2.2 2.5 2.2 3.7z" />
  </svg>
);

export const HoneyDropIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M12 2.5C12 2.5 5.5 10.6 5.5 15.1C5.5 18.7 8.4 21.5 12 21.5C15.6 21.5 18.5 18.7 18.5 15.1C18.5 10.6 12 2.5 12 2.5Z" />
  </svg>
);
