import React from 'react';
import { useTheme } from '../../context/ThemeContext';

export const LIGHT_LOGO_SRC = '/assets/aistudio/the_natural_store_logo_light.png';
export const DARK_LOGO_SRC = '/assets/aistudio/the_natural_store_logo_dark.png';

interface BrandLogoProps {
  /**
   * 'dark' = #2E5126 botanical forest ink PNG (for light surfaces)
   * 'light' = #EEF4E9 botanical ivory transparent PNG (for dark surfaces — seamless, zero white box)
   * 'auto' = adapts automatically between light and dark theme
   */
  variant?: 'dark' | 'light' | 'auto';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'auto',
  size = 'md',
  className = '',
}) => {
  const { isDark } = useTheme();

  const resolvedVariant: 'dark' | 'light' =
    variant === 'auto' ? (isDark ? 'light' : 'dark') : variant;

  const heightClass =
    size === 'sm'
      ? 'h-10 sm:h-11'
      : size === 'lg'
      ? 'h-20 sm:h-24'
      : 'h-12 sm:h-[54px]';

  const src = resolvedVariant === 'light' ? DARK_LOGO_SRC : LIGHT_LOGO_SRC;

  return (
    <span className={`inline-flex items-center shrink-0 ${className}`}>
      <img
        src={src}
        alt="The Natural Store"
        className={`${heightClass} w-auto object-contain block select-none`}
        referrerPolicy="no-referrer"
      />
    </span>
  );
};
