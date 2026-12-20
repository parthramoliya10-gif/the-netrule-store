import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { HoneyCategory, HoneyProduct } from '../../data/types';
import { attachCategoryScrollAnimation } from '../../animations/gsapAnimations';
import { useTheme } from '../../context/ThemeContext';
import { formatCurrency } from '../../utils/formatters';
import { FlyingBee } from '../bee-animations/FlyingBee';
import { HoneyDripDivider } from '../honey-animations/HoneyDripDivider';
import { SafeImage } from '../common/SafeImage';

interface CategoryShowcaseSectionProps {
  category: HoneyCategory;
  index: number;
  previewProducts: HoneyProduct[];
  nextSurfaceHex?: string;
}

export const CategoryShowcaseSection: React.FC<CategoryShowcaseSectionProps> = ({
  category,
  index,
  previewProducts,
  nextSurfaceHex = 'var(--tns-canvas)',
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const { isDark: themeIsDark } = useTheme();

  useEffect(() => {
    if (!sectionRef.current) return;
    return attachCategoryScrollAnimation(sectionRef.current, category.animationStyle);
  }, [category.animationStyle]);

  const resolvedSurface =
    themeIsDark && category.textTone === 'dark'
      ? index % 2 === 0
        ? '#0D160B'
        : '#142211'
      : category.surfaceHex;
  const isDark = category.textTone === 'light' || themeIsDark;
  const reversed = index % 2 === 1;
  const numberLabel = String(index + 1).padStart(2, '0');

  return (
    <div className="relative">
      <section
        ref={sectionRef}
        style={{ backgroundColor: resolvedSurface }}
        className={`relative py-20 lg:py-24 overflow-hidden transition-colors ${
          isDark ? 'text-[#EEF4E9]' : 'text-[#2E5126]'
        }`}
      >
        {/* Scroll-synchronized curved pollination bee arc on selected sections */}
        {category.showBeeAccent && (
          <div
            aria-hidden="true"
            className={`hidden md:block absolute top-10 ${
              reversed ? 'left-10' : 'right-10'
            } w-44 h-20 pointer-events-none z-10`}
          >
            <svg
              viewBox="0 0 176 80"
              className="w-full h-full overflow-visible pointer-events-none"
            >
              <path
                d={
                  reversed
                    ? 'M 156 58 Q 88 -4 16 48'
                    : 'M 16 58 Q 88 -4 156 48'
                }
                fill="none"
                stroke={isDark ? '#8EC37D' : '#C58917'}
                strokeOpacity="0.32"
                strokeWidth="1.5"
                strokeDasharray="3 6"
                strokeLinecap="round"
              />
            </svg>
            <div
              data-anim="section-bee"
              data-bee-dir={reversed ? 'rtl' : 'ltr'}
              className="absolute top-3 left-1/2 -translate-x-1/2 pointer-events-none"
            >
              <FlyingBee size={42} flipX={reversed} />
            </div>
          </div>
        )}

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Image Showcase Column */}
            <div
              data-anim="media"
              className={`lg:col-span-6 ${reversed ? 'lg:order-2' : 'lg:order-1'}`}
            >
              <div className="relative aspect-[4/3] rounded-xl overflow-hidden shadow-md">
                <SafeImage
                  src={category.image}
                  alt={category.name}
                  fallbackTitle={category.name}
                  className="w-full h-full object-cover"
                />
                <div
                  className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/70 via-black/30 to-transparent flex items-end p-5"
                >
                  <p className="text-xs text-[#F6F8F3]/90">
                    {category.originNote} · {category.harvestSeason}
                  </p>
                </div>
              </div>
            </div>

            {/* Editorial Copy & Preview Column */}
            <div
              data-anim="content"
              className={`lg:col-span-6 ${reversed ? 'lg:order-1' : 'lg:order-2'}`}
            >
              <p
                className="text-xs font-medium tracking-wide mb-3"
                style={{ color: isDark ? '#8EC37D' : category.accentHex }}
              >
                {numberLabel}. {category.subtitle}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold leading-tight mb-4">
                {category.name}
              </h2>
              <p
                className={`text-sm sm:text-base leading-relaxed mb-6 max-w-xl ${
                  isDark ? 'text-[#EEF4E9]/80' : 'text-[#52664D]'
                }`}
              >
                {category.longDescription}
              </p>

              {/* Inline Mini Product Previews Animated on Scroll */}
              {previewProducts.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-7">
                  {previewProducts.slice(0, 2).map((prod) => (
                    <Link
                      key={prod.id}
                      to={`/product/${prod.slug}`}
                      data-anim="card"
                      className={`group flex items-center gap-3.5 p-3 rounded-lg border transition-colors ${
                        isDark
                          ? 'border-[#EEF4E9]/14 bg-[#EEF4E9]/6 hover:border-[#8EC37D]/60'
                          : 'border-[#2E5126]/10 bg-white/90 hover:border-[#4A783D]'
                      }`}
                    >
                      <div className="w-16 h-14 rounded-md overflow-hidden shrink-0">
                        <SafeImage src={prod.images[0]} alt={prod.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate group-hover:text-[#4A783D] dark:group-hover:text-[#8EC37D] transition-colors">
                          {prod.name}
                        </p>
                        <p
                          className={`text-xs font-mono-tabular mt-0.5 ${
                            isDark ? 'text-[#8EC37D]' : 'text-[#52664D]'
                          }`}
                        >
                          {formatCurrency(prod.sellingPrice)} · {prod.weight}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-4">
                <Link
                  to={`/categories/${category.slug}`}
                  className={`inline-flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                    isDark
                      ? 'bg-[#4A783D] text-[#F6F8F3] hover:bg-[#5E944F]'
                      : 'bg-[#2E5126] text-[#F6F8F3] hover:bg-[#3F6B35]'
                  }`}
                >
                  <span>View Products</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to={`/pairing-guide?collection=${category.slug}`}
                  className={`inline-flex items-center gap-1.5 px-4 py-3 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                    isDark
                      ? 'border-[#EEF4E9]/25 text-[#EEF4E9] hover:border-[#8EC37D] hover:text-[#8EC37D]'
                      : 'border-[#2E5126]/20 text-[#2E5126] hover:border-[#4A783D] hover:text-[#4A783D]'
                  }`}
                >
                  <span>Cheese &amp; Tea Pairing</span>
                </Link>
                <span
                  className={`text-xs ${
                    isDark ? 'text-[#EEF4E9]/65' : 'text-[#52664D]'
                  }`}
                >
                  {previewProducts.length} {previewProducts.length === 1 ? 'jar' : 'jars'} currently listed
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {category.showHoneyDripAfter && (
        <HoneyDripDivider
          topColor={resolvedSurface}
          bottomColor={nextSurfaceHex}
          dripColor={category.accentHex}
        />
      )}
    </div>
  );
};
