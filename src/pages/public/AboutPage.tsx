import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Leaf, ShieldCheck, Sun } from 'lucide-react';
import { IMAGE_ASSETS } from '../../data/categories';
import { SafeImage } from '../../components/common/SafeImage';
import { HoneyDripDivider } from '../../components/honey-animations/HoneyDripDivider';

export const AboutPage: React.FC = () => {
  return (
    <div className="bg-[#F6F8F3] dark:bg-[#0D160B] text-[#2E5126] dark:text-[#EEF4E9] transition-colors">
      {/* Editorial Story Header */}
      <section className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-5">
              <p className="text-xs font-semibold text-[#4A783D] dark:text-[#8EC37D]">Our Apiary Story</p>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-semibold leading-tight">
                Stewards of Wild Pollinators &amp; Honest Raw Honey.
              </h1>
              <p className="text-base text-[#52664D] dark:text-[#A8BC9F] leading-relaxed">
                The Natural Store began with a single conviction: true honey tastes like the wildflowers, rainfall, and altitude of the landscape where it was gathered—never like uniform, heat-blended commercial syrup.
              </p>
              <p className="text-sm text-[#52664D] dark:text-[#A8BC9F] leading-relaxed">
                Working alongside multi-generational Indian beekeepers across highland meadows, forest corridors, and valley orchards, we bottle every harvest in small, numbered lots at hive temperature so its native enzymes, pollens, and subtle botanical notes reach your kitchen unaltered.
              </p>
              <div className="pt-3 flex flex-wrap gap-3">
                <Link
                  to="/categories"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-medium bg-[#2E5126] dark:bg-[#4A783D] text-[#F6F8F3] hover:bg-[#3F6B35] dark:hover:bg-[#5E944F] transition-colors"
                >
                  <span>Explore Nine Collections</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-medium border border-[#2E5126]/25 dark:border-[#EEF4E9]/25 text-[#2E5126] dark:text-[#EEF4E9] hover:border-[#2E5126] dark:hover:border-[#8EC37D] transition-colors"
                >
                  <span>Contact Our Apiary</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="aspect-[16/10] rounded-2xl overflow-hidden shadow-lg border border-[#2E5126]/10 dark:border-[#EEF4E9]/12">
                <SafeImage
                  src={IMAGE_ASSETS.apiary}
                  alt="Artisanal cedar beehives in a sunlit organic wildflower meadow"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <HoneyDripDivider topColor="var(--tns-canvas)" bottomColor="var(--tns-surface)" dripColor="#D9A226" />

      {/* Three Craftsmanship Pillars */}
      <section className="bg-white dark:bg-[#142211] py-20 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold text-[#4A783D] dark:text-[#8EC37D] mb-2">How We Harvest</p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold">
              Three Non-Negotiable Principles
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-7 rounded-xl bg-[#F6F8F3]/60 dark:bg-[#1C2F18] border border-[#2E5126]/10 dark:border-[#EEF4E9]/12">
              <Sun className="w-6 h-6 text-[#D9A226] mb-4" />
              <h3 className="font-display text-2xl font-semibold mb-2">01. Never Flash-Heated</h3>
              <p className="text-sm text-[#52664D] dark:text-[#A8BC9F] leading-relaxed">
                Industrial processing heats honey past 65°C to delay crystallization and speed bottling—destroying beneficial diastase enzymes. We keep extraction strictly below ambient hive warmth.
              </p>
            </div>
            <div className="p-7 rounded-xl bg-[#F6F8F3]/60 dark:bg-[#1C2F18] border border-[#2E5126]/10 dark:border-[#EEF4E9]/12">
              <Leaf className="w-6 h-6 text-[#4A783D] dark:text-[#8EC37D] mb-4" />
              <h3 className="font-display text-2xl font-semibold mb-2">02. Colony-First Ethos</h3>
              <p className="text-sm text-[#52664D] dark:text-[#A8BC9F] leading-relaxed">
                We only harvest surplus capped comb frames and never feed colonies synthetic sugar syrup during active bloom seasons, safeguarding healthy queens and thriving brood.
              </p>
            </div>
            <div className="p-7 rounded-xl bg-[#F6F8F3]/60 dark:bg-[#1C2F18] border border-[#2E5126]/10 dark:border-[#EEF4E9]/12">
              <ShieldCheck className="w-6 h-6 text-[#4A783D] dark:text-[#8EC37D] mb-4" />
              <h3 className="font-display text-2xl font-semibold mb-2">03. Full Lot Traceability</h3>
              <p className="text-sm text-[#52664D] dark:text-[#A8BC9F] leading-relaxed">
                Every glass jar carries a harvest batch identifier linked to its apiary region, bloom season, and purity check—so you know precisely where your spoonful began.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Quote & Comb Visual */}
      <section className="py-20 bg-[#1B3215] text-[#F6F8F3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5">
            <div className="aspect-[4/3] rounded-xl overflow-hidden border border-[#F6F8F3]/15">
              <SafeImage
                src={IMAGE_ASSETS.rawComb}
                alt="Fresh raw golden honeycomb glistening in sunlight"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs font-semibold text-[#8EC37D]">Natural Crystallization Promise</p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold leading-tight">
              “When raw honey thickens into fine golden crystals during winter, it is whispering that nothing artificial ever touched the jar.”
            </h2>
            <p className="text-sm text-[#F6F8F3]/75 leading-relaxed">
              Simply rest your glass jar in a bowl of warm (never boiling) water for ten minutes to return crystallized raw honey to a silky pour without harming its living nutrients.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
