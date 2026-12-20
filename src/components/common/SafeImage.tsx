import React, { useState } from 'react';
import { HoneyDropIcon } from '../../assets/icons/HoneyIcons';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  loading?: 'lazy' | 'eager';
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle,
  loading = 'lazy',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F7F9F4] via-[#F4E3BE] to-[#E6A817]/30 text-[#2E5126] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <HoneyDropIcon className="w-8 h-8 text-[#C58917] mb-2 opacity-80" />
        <span className="font-display text-lg font-semibold leading-snug">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
