import React, { useMemo } from 'react';
import { useStoreData } from '../../context/StoreDataContext';
import { useTheme } from '../../context/ThemeContext';
import { CategoryShowcaseSection } from '../../components/categories/CategoryShowcaseSection';
import { HoneyDripDivider } from '../../components/honey-animations/HoneyDripDivider';
import { FloatingHoneyParticles } from '../../components/honey-animations/FloatingHoneyParticles';

export const CategoriesPage: React.FC = () => {
  const { categories, products } = useStoreData();
  const { isDark } = useTheme();

  const activeCategories = useMemo(
    () => [...categories].filter((c) => c.isActive).sort((a, b) => a.displayOrder - b.displayOrder),
    [categories]
  );

  const resolveSurface = (cat: (typeof activeCategories)[number] | undefined, idx: number) => {
    if (!cat) return isDark ? '#0D160B' : '#2E5126';
    if (!isDark) return cat.surfaceHex;
    if (cat.textTone === 'light') return cat.surfaceHex;
    return idx % 2 === 0 ? '#0D160B' : '#142211';
  };

  const scrollToCategory = (id: string) => {
    const el = document.getElementById(`category-section-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="bg-[#F6F8F3] dark:bg-[#0D160B] transition-colors">
      {/* Page Introduction Header */}
      <section className="relative py-16 lg:py-20 bg-[#1B3215] text-[#F6F8F3] overflow-hidden">
        <FloatingHoneyParticles count={6} tone="dark" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <p className="text-xs font-semibold text-[#8EC37D] mb-3">
            Interactive Scroll Tour · {activeCategories.length} Editable Honey Collections
          </p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold max-w-3xl leading-tight mb-5">
            Nine Harvest Stories, Shaped by Season &amp; Flora.
          </h1>
          <p className="text-sm sm:text-base text-[#F6F8F3]/80 max-w-2xl leading-relaxed mb-8">
            Scroll gently through all nine dynamic honey categories—each styled with its own palette, GSAP scroll choreography, honey drip transitions, and live product previews. Every category name and description can be updated anytime from the Admin Panel.
          </p>

          {/* Quick Jump Anchor Bar */}
          <div className="flex flex-wrap gap-2">
            {activeCategories.map((cat, idx) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => scrollToCategory(cat.id)}
                className="px-3.5 py-2 rounded-lg text-xs font-medium bg-[#F6F8F3]/10 text-[#F6F8F3] hover:bg-[#4A783D] hover:text-[#F6F8F3] transition-colors whitespace-nowrap"
              >
                {String(idx + 1).padStart(2, '0')}. {cat.name.replace(/^Demo Category \d+\s—\s/, '')}
              </button>
            ))}
          </div>
        </div>
      </section>

      <HoneyDripDivider
        topColor="#1B3215"
        bottomColor={resolveSurface(activeCategories[0], 0)}
        dripColor="#D9A226"
      />

      {/* Nine Dynamically Animated Category Sections */}
      <div>
        {activeCategories.map((cat, idx) => {
          const catProducts = products.filter(
            (p) => p.categoryId === cat.id && p.status !== 'Draft'
          );
          const nextSurface = resolveSurface(activeCategories[idx + 1], idx + 1);
          return (
            <div key={cat.id} id={`category-section-${cat.id}`}>
              <CategoryShowcaseSection
                category={cat}
                index={idx}
                previewProducts={catProducts}
                nextSurfaceHex={nextSurface}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};
