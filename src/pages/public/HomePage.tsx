import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Droplets,
  Leaf,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { useStoreData } from '../../context/StoreDataContext';
import { useToast } from '../../context/ToastContext';
import { IMAGE_ASSETS } from '../../data/categories';
import { isValidEmail } from '../../utils/validators';
import { gsap, ScrollTrigger } from '../../animations/gsapAnimations';
import { fadeUpVariant, staggerContainerVariant } from '../../animations/framerVariants';
import { useReducedMotionPreference } from '../../hooks/useReducedMotion';
import { ProductCard } from '../../components/products/ProductCard';
import { HoneyDripDivider } from '../../components/honey-animations/HoneyDripDivider';
import { FloatingHoneyParticles } from '../../components/honey-animations/FloatingHoneyParticles';
import { ScrollBeeJourney } from '../../components/bee-animations/ScrollBeeJourney';
import { BotanicalFlower } from '../../components/bee-animations/BotanicalFlower';
import { SafeImage } from '../../components/common/SafeImage';

const RITUAL_BEATS = [
  {
    step: '01',
    verb: 'DRIZZLE',
    title: 'Raw Meadow Pour',
    detail:
      'Cold-spun directly from hand-uncapped cedar frames at hive temperature so live floral enzymes and golden pollen grains flow untouched.',
    metric: 'Unheated Below 35°C',
    image: IMAGE_ASSETS.drizzleRitual,
  },
  {
    step: '02',
    verb: 'DIP',
    title: 'Velvet Spoon Ribbons',
    detail:
      'Lifted thick and luminous straight from the jar—dense nectar clarity, suspended pollen bubbles, and slow golden viscosity.',
    metric: '100% Untreated Apiaries',
    image: IMAGE_ASSETS.dipRitual,
  },
  {
    step: '03',
    verb: 'STIR',
    title: 'Sealed Raw Honeycomb',
    detail:
      'Harvested only when honeybees seal every hexagonal wax cell—nature’s sign that valley flora moisture and aroma have fully matured.',
    metric: 'Zero Added Syrups',
    image: IMAGE_ASSETS.honeycombHero,
  },
  {
    step: '04',
    verb: 'HARVEST',
    title: 'Traceable Apothecary Lots',
    detail:
      'Sealed in heavy-gauge reusable glass jars with independent batch purity screening and shipped plastic-free in honeycomb kraft protection.',
    metric: 'Small-Batch Certified',
    image: IMAGE_ASSETS.apiary,
  },
];

const WHY_CHOOSE_ITEMS = [
  {
    icon: Droplets,
    title: '100% Raw & Unheated',
    description:
      'Cold-spun directly from cedar frames so live enzymes, natural antioxidants, and delicate blossom aromatics remain intact.',
  },
  {
    icon: ShieldCheck,
    title: 'Verified Batch Purity',
    description:
      'Every harvest lot undergoes rigorous purity screening with zero added sugar syrups, antibiotics, or artificial flavours.',
  },
  {
    icon: Leaf,
    title: 'Bee-First Apiaries',
    description:
      'Sustainable harvesting protects pollinator biodiversity across highland meadows, orchards, and wild woodland corridors.',
  },
  {
    icon: Award,
    title: 'Reusable Glass & Eco Wrap',
    description:
      'Packed in heavy-gauge food-safe glass jars cushioned with plastic-free honeycomb kraft protection across India.',
  },
];

export const HomePage: React.FC = () => {
  const { categories, products, reviews, homepageContent, addSubscriber } = useStoreData();
  const { showToast } = useToast();
  const reducedMotion = useReducedMotionPreference();

  const pageRef = useRef<HTMLDivElement>(null);
  const heroPhotoRef = useRef<HTMLImageElement | null>(null);
  const honeycombImgRef = useRef<HTMLDivElement>(null);
  const collectionTrackRef = useRef<HTMLDivElement>(null);
  const ritualSectionRef = useRef<HTMLElement>(null);
  const quoteRef = useRef<HTMLParagraphElement>(null);

  const [activeCollectionIdx, setActiveCollectionIdx] = useState(0);
  const [activeStage, setActiveStage] = useState(0);
  const [manualStageLock, setManualStageLock] = useState(false);

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterError, setNewsletterError] = useState('');
  const [newsletterSuccess, setNewsletterSuccess] = useState(false);

  const activeCategories = [...categories]
    .filter((c) => c.isActive)
    .sort((a, b) => a.displayOrder - b.displayOrder)
    .slice(0, 9);

  const bestSellers = products
    .filter((p) => p.status === 'Active' && p.bestSeller)
    .slice(0, 6);

  const approvedReviews = reviews.filter((r) => r.status === 'Approved').slice(0, 3);
  const currentStage = RITUAL_BEATS[activeStage];
  const featuredCategory = activeCategories[activeCollectionIdx] || activeCategories[0];

  // Scroll-scrubbed Video-2 choreography: Hero zoom parallax, Horizontal Collection drift, Ritual beat auto-progression, Quote unveil
  useEffect(() => {
    if (reducedMotion || !pageRef.current) return;

    const ctx = gsap.context(() => {
      // 1. Hero raw honey image smooth depth zoom on scroll
      if (heroPhotoRef.current) {
        gsap.fromTo(
          heroPhotoRef.current,
          { scale: 1, y: 0 },
          {
            scale: 1.09,
            y: -16,
            ease: 'none',
            scrollTrigger: {
              trigger: '[data-bee-stop="hero"]',
              start: 'top 15%',
              end: 'bottom top',
              scrub: 0.9,
            },
          }
        );
      }

      // 2. Horizontal glide drift on the Nine Harvests collection strip as user scrolls
      if (collectionTrackRef.current) {
        gsap.fromTo(
          collectionTrackRef.current,
          { x: 24 },
          {
            x: -56,
            ease: 'none',
            scrollTrigger: {
              trigger: '[data-bee-stop="collections"]',
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1.1,
            },
          }
        );
      }

      // 2b. Video-2 Dripping Honeycomb cinematic zoom reveal on scroll
      if (honeycombImgRef.current) {
        gsap.fromTo(
          honeycombImgRef.current,
          { scale: 0.94, y: 24 },
          {
            scale: 1.04,
            y: -14,
            ease: 'none',
            scrollTrigger: {
              trigger: '[data-bee-stop="honeycomb"]',
              start: 'top 90%',
              end: 'bottom 20%',
              scrub: 1.0,
            },
          }
        );
      }

      // 3. Auto-step Drizzle -> Dip -> Stir -> Harvest as user scrolls through Ritual section (unless user manually clicked a tab)
      if (ritualSectionRef.current) {
        ScrollTrigger.create({
          trigger: ritualSectionRef.current,
          start: 'top 62%',
          end: 'bottom 38%',
          onUpdate: (self) => {
            if (manualStageLock) return;
            const idx = Math.min(
              RITUAL_BEATS.length - 1,
              Math.floor(self.progress * RITUAL_BEATS.length)
            );
            setActiveStage((prev) => (prev === idx ? prev : idx));
          },
        });
      }

      // 4. Editorial Quote cinematic unveil ("Nature's own sweetness, untouched.")
      if (quoteRef.current) {
        gsap.fromTo(
          quoteRef.current,
          { y: 28, opacity: 0.15, letterSpacing: '0.02em' },
          {
            y: 0,
            opacity: 1,
            letterSpacing: '0em',
            ease: 'power2.out',
            scrollTrigger: {
              trigger: quoteRef.current,
              start: 'top 86%',
              end: 'top 46%',
              scrub: 0.8,
            },
          }
        );
      }
    }, pageRef);

    return () => ctx.revert();
  }, [reducedMotion, manualStageLock]);

  const handleStageSelect = (idx: number) => {
    setManualStageLock(true);
    setActiveStage(idx);
  };

  const handleCycleCollection = (dir: 1 | -1) => {
    if (activeCategories.length === 0) return;
    setActiveCollectionIdx(
      (prev) => (prev + dir + activeCategories.length) % activeCategories.length
    );
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setNewsletterError('');
    setNewsletterSuccess(false);

    if (!isValidEmail(newsletterEmail)) {
      setNewsletterError('Please enter a valid email address.');
      return;
    }

    const added = addSubscriber(newsletterEmail, 'Homepage Newsletter');
    if (!added) {
      setNewsletterError('This email is already subscribed to our harvest list.');
      return;
    }

    setNewsletterEmail('');
    setNewsletterSuccess(true);
    showToast('Welcome to The Natural Store harvest list', 'success');
  };

  return (
    <div ref={pageRef} className="overflow-x-hidden relative">
      {/* Video-1 Style Scroll-Choreographed Photorealistic Honeybee Journey */}
      <ScrollBeeJourney />

      {/* B. HERO SECTION */}
      <section className="relative bg-[#F6F8F3] dark:bg-[#0D160B] pt-10 pb-16 lg:pt-14 lg:pb-24 overflow-hidden transition-colors">
        <FloatingHoneyParticles count={6} tone="light" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Editorial Copy Column */}
            <motion.div
              initial="hidden"
              animate="visible"
              variants={staggerContainerVariant}
              className="lg:col-span-6 flex flex-col justify-center"
            >
              <motion.p
                variants={fadeUpVariant}
                className="text-xs font-semibold tracking-wider text-[#4A783D] dark:text-[#8EC37D] mb-4"
              >
                {homepageContent.heroEyebrow}
              </motion.p>

              <motion.h1
                variants={fadeUpVariant}
                className="font-display text-4xl sm:text-5xl lg:text-[58px] font-semibold text-[#2E5126] dark:text-[#EEF4E9] leading-[1.08] mb-6"
              >
                {homepageContent.heroHeadline}
              </motion.h1>

              <motion.p
                variants={fadeUpVariant}
                className="text-base text-[#52664D] dark:text-[#A8BC9F] leading-relaxed max-w-xl mb-8"
              >
                {homepageContent.heroDescription}
              </motion.p>

              <motion.div
                variants={fadeUpVariant}
                className="flex flex-wrap items-center gap-3.5 mb-10"
              >
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg text-sm font-medium bg-[#2E5126] text-[#F6F8F3] hover:bg-[#3F6B35] dark:bg-[#4A783D] dark:text-[#F6F8F3] dark:hover:bg-[#5E944F] transition-colors whitespace-nowrap"
                >
                  <span>{homepageContent.primaryCtaText}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/categories"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg text-sm font-medium border border-[#2E5126]/25 dark:border-[#EEF4E9]/25 text-[#2E5126] dark:text-[#EEF4E9] hover:border-[#2E5126] dark:hover:border-[#8EC37D] hover:bg-[#2E5126]/5 dark:hover:bg-[#EEF4E9]/5 transition-colors whitespace-nowrap"
                >
                  <span>{homepageContent.secondaryCtaText}</span>
                </Link>
              </motion.div>

              <motion.div
                variants={fadeUpVariant}
                className="grid grid-cols-3 gap-6 pt-6 border-t border-[#2E5126]/12 dark:border-[#EEF4E9]/14 max-w-lg"
              >
                <div>
                  <p className="font-mono-tabular text-xl font-semibold text-[#2E5126] dark:text-[#EEF4E9]">9</p>
                  <p className="text-xs text-[#52664D] dark:text-[#A8BC9F] mt-0.5">Curated Collections</p>
                </div>
                <div>
                  <p className="font-mono-tabular text-xl font-semibold text-[#2E5126] dark:text-[#EEF4E9]">0%</p>
                  <p className="text-xs text-[#52664D] dark:text-[#A8BC9F] mt-0.5">Added Syrups or Heat</p>
                </div>
                <div>
                  <p className="font-mono-tabular text-xl font-semibold text-[#2E5126] dark:text-[#EEF4E9]">4.9/5</p>
                  <p className="text-xs text-[#52664D] dark:text-[#A8BC9F] mt-0.5">Verified Harvest Rating</p>
                </div>
              </motion.div>
            </motion.div>

            {/* Hero Photography Column (Bee Stop #1: Hero Honey Jar) */}
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 relative flex"
            >
              <div
                data-bee-stop="hero"
                className="relative w-full min-h-[340px] lg:min-h-[490px] rounded-2xl overflow-hidden shadow-lg border border-[#2E5126]/12 dark:border-[#EEF4E9]/14"
              >
                <div ref={heroPhotoRef} className="w-full h-full will-change-transform">
                  <SafeImage
                    src={IMAGE_ASSETS.hero}
                    alt="Raw golden honey pouring from an olive wood dipper into a glass apothecary jar"
                    loading="eager"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#1B3215]/90 via-[#1B3215]/40 to-transparent flex items-end justify-between p-6">
                  <div>
                    <p className="text-xs text-[#E6A817] font-medium">Winter 2026 Harvest</p>
                    <p className="font-display text-2xl text-[#F6F8F3] font-semibold">
                      Unfiltered Single-Origin Nectar
                    </p>
                  </div>
                  <Link
                    to="/product/golden-meadow-raw-reserve-500g"
                    className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-[#F6F8F3] hover:text-[#E6A817] transition-colors whitespace-nowrap"
                  >
                    <span>Explore Jar</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <HoneyDripDivider topColor="var(--tns-canvas)" bottomColor="var(--tns-surface)" dripColor="#D9A226" />

      {/* C. SINGLE-ORIGIN COLLECTION GALLERY (Video-2 Horizontal Editorial Showcase + All 9 Harvests) */}
      <section
        data-bee-stop="collections"
        className="bg-white dark:bg-[#142211] py-20 lg:py-24 transition-colors overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold text-[#4A783D] dark:text-[#8EC37D] mb-2">
                Single-Origin Gallery
              </p>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[#2E5126] dark:text-[#EEF4E9]">
                Nine Distinct Honey Harvests
              </h2>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCycleCollection(-1)}
                  aria-label="Previous honey collection"
                  className="w-10 h-10 rounded-lg border border-[#2E5126]/20 dark:border-[#EEF4E9]/20 inline-flex items-center justify-center text-[#2E5126] dark:text-[#EEF4E9] hover:bg-[#2E5126] hover:text-[#F6F8F3] dark:hover:bg-[#4A783D] transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleCycleCollection(1)}
                  aria-label="Next honey collection"
                  className="w-10 h-10 rounded-lg border border-[#2E5126]/20 dark:border-[#EEF4E9]/20 inline-flex items-center justify-center text-[#2E5126] dark:text-[#EEF4E9] hover:bg-[#2E5126] hover:text-[#F6F8F3] dark:hover:bg-[#4A783D] transition-colors"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
              <Link
                to="/categories"
                className="inline-flex items-center gap-2 text-sm font-medium text-[#2E5126] dark:text-[#EEF4E9] hover:text-[#4A783D] dark:hover:text-[#8EC37D] transition-colors whitespace-nowrap"
              >
                <span>Scroll Tour</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Spotlight Horizontal Split Showcase (like Video 2) with smooth crossfade */}
          {featuredCategory && (
            <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center p-6 sm:p-8 lg:p-10 rounded-2xl bg-[#F6F8F3] dark:bg-[#0D160B] border border-[#2E5126]/10 dark:border-[#EEF4E9]/12 mb-10">
              <div className="lg:col-span-6">
                <div className="relative aspect-[4/3] rounded-xl overflow-hidden shadow-md group bg-[#142211]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={featuredCategory.id}
                      initial={{ opacity: 0, scale: 1.04, x: 18 }}
                      animate={{ opacity: 1, scale: 1, x: 0 }}
                      exit={{ opacity: 0, scale: 0.98, x: -18 }}
                      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                      className="w-full h-full"
                    >
                      <SafeImage
                        src={featuredCategory.image}
                        alt={featuredCategory.name}
                        fallbackTitle={featuredCategory.name}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    </motion.div>
                  </AnimatePresence>
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1B3215]/75 via-transparent to-transparent flex items-end justify-between p-5 pointer-events-none">
                    <span className="font-mono-tabular text-xs text-[#E6A817]">
                      {String(activeCollectionIdx + 1).padStart(2, '0')} / {String(activeCategories.length).padStart(2, '0')}
                    </span>
                    <span className="text-xs text-[#F6F8F3]/90">{featuredCategory.harvestSeason}</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 flex flex-col justify-center space-y-4">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={featuredCategory.id}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-4"
                  >
                    <p className="text-xs font-medium text-[#4A783D] dark:text-[#8EC37D]">
                      {featuredCategory.originNote} · {featuredCategory.subtitle}
                    </p>
                    <h3 className="font-display text-3xl sm:text-4xl lg:text-[44px] font-semibold text-[#2E5126] dark:text-[#EEF4E9] leading-tight">
                      {featuredCategory.name}
                    </h3>
                    <p className="text-sm sm:text-base text-[#52664D] dark:text-[#A8BC9F] leading-relaxed">
                      {featuredCategory.longDescription}
                    </p>
                  </motion.div>
                </AnimatePresence>
                <div className="pt-2 flex flex-wrap items-center gap-3.5">
                  <Link
                    to={`/categories/${featuredCategory.slug}`}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg text-sm font-medium bg-[#2E5126] dark:bg-[#4A783D] text-[#F6F8F3] hover:bg-[#3F6B35] dark:hover:bg-[#5E944F] transition-colors whitespace-nowrap"
                  >
                    <span>Explore Harvest</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to={`/pairing-guide?collection=${featuredCategory.slug}`}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg text-sm font-medium border border-[#2E5126]/20 dark:border-[#EEF4E9]/20 text-[#2E5126] dark:text-[#EEF4E9] hover:border-[#4A783D] dark:hover:border-[#8EC37D] transition-colors whitespace-nowrap"
                  >
                    <span>Cheese &amp; Tea Pairing</span>
                  </Link>
                </div>
              </div>

              {/* Real macro blush cosmos flower (hover attracts bee + dips petals) */}
              <div className="hidden md:block absolute -bottom-5 right-4 z-20">
                <BotanicalFlower bloomId="collections" variant="blossom" size={140} />
              </div>
            </div>
          )}

          {/* Scroll-Scrubbed Horizontal Collection Strip (All 9 Harvests) */}
          <div
            ref={collectionTrackRef}
            className="flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory will-change-transform"
          >
            {activeCategories.map((cat, idx) => {
              const isSelected = idx === activeCollectionIdx;
              return (
                <article
                  key={cat.id}
                  onClick={() => setActiveCollectionIdx(idx)}
                  className={`group shrink-0 w-[260px] sm:w-[290px] snap-start rounded-xl overflow-hidden border cursor-pointer transition-all duration-200 ${
                    isSelected
                      ? 'border-[#2E5126] dark:border-[#8EC37D] bg-[#F6F8F3] dark:bg-[#1C2F18] -translate-y-1 shadow-md'
                      : 'border-[#2E5126]/10 dark:border-[#EEF4E9]/12 bg-[#F6F8F3]/50 dark:bg-[#0D160B]/70 hover:-translate-y-0.5 hover:border-[#4A783D]/50'
                  }`}
                >
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <SafeImage
                      src={cat.image}
                      alt={cat.name}
                      fallbackTitle={cat.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1B3215]/80 via-transparent to-transparent flex items-end justify-between p-3.5">
                      <span className="text-xs text-[#F6F8F3] font-mono-tabular">
                        {String(idx + 1).padStart(2, '0')} · {cat.harvestSeason}
                      </span>
                    </div>
                  </div>
                  <div className="p-4">
                    <h3 className="font-display text-xl font-semibold text-[#2E5126] dark:text-[#EEF4E9] truncate">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-[#52664D] dark:text-[#A8BC9F] mt-1 line-clamp-1">
                      {cat.shortDescription}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* D. BEST SELLING PRODUCTS (Bee Stop #4) */}
      <section
        data-bee-stop="bestsellers"
        className="bg-[#F6F8F3] dark:bg-[#0D160B] py-20 lg:py-24 border-t border-[#2E5126]/8 dark:border-[#EEF4E9]/10 transition-colors"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-xs font-semibold text-[#4A783D] dark:text-[#8EC37D] mb-2">Most Loved Jars</p>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[#2E5126] dark:text-[#EEF4E9]">
                Best Selling Honey
              </h2>
            </div>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#2E5126] dark:text-[#EEF4E9] hover:text-[#4A783D] dark:hover:text-[#8EC37D] transition-colors whitespace-nowrap"
            >
              <span>Shop All {products.filter((p) => p.status === 'Active').length} Products</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {bestSellers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      <HoneyDripDivider topColor="var(--tns-canvas)" bottomColor="#0B1409" dripColor="#D9A226" />

      {/* E. DRIZZLE · DIP · STIR — KINETIC SCROLL HONEY RITUAL (Video-2 Dark Macro Showcase) */}
      <section
        ref={ritualSectionRef}
        data-bee-stop="ritual"
        className="relative bg-[#0B1409] text-[#F6F8F3] py-20 lg:py-28 overflow-hidden"
      >
        <FloatingHoneyParticles count={8} tone="dark" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Video-2 Opening Dripping Honeycomb Spotlight (scroll bee hovers right over upper-left wax edge!) */}
          <div
            data-bee-stop="honeycomb"
            className="relative max-w-4xl mx-auto mb-20 text-center"
          >
            <div
              ref={honeycombImgRef}
              className="relative rounded-2xl overflow-hidden border border-[#F6C84C]/18 shadow-2xl bg-[#070B06] will-change-transform"
            >
              <SafeImage
                src={IMAGE_ASSETS.honeycombHero}
                alt="Backlit golden raw beeswax honeycomb dripping thick translucent amber honey"
                className="w-full h-[280px] sm:h-[380px] lg:h-[420px] object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B1409]/90 via-transparent to-[#0B1409]/35 flex flex-col items-center justify-end p-6 sm:p-10 pointer-events-none">
                <p className="text-xs font-medium text-[#F6C84C] tracking-wider mb-1.5">
                  Single-Origin Apothecary
                </p>
                <p className="font-display text-3xl sm:text-5xl lg:text-6xl font-semibold text-[#F6F8F3] tracking-wide">
                  Pure Raw Honeycomb
                </p>
              </div>
            </div>
          </div>

          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold text-[#E6A817] mb-2">
              {homepageContent.experienceSubheading}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[46px] font-semibold leading-tight mb-4 text-[#F6F8F3]">
              {homepageContent.experienceHeading}
            </h2>
            <p className="text-sm sm:text-base text-[#F6F8F3]/78 leading-relaxed">
              {homepageContent.experienceStory}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Editorial Verb & Stage Selector (DRIZZLE / DIP / STIR / HARVEST) */}
            <div className="lg:col-span-5 flex flex-col gap-3">
              {RITUAL_BEATS.map((stage, idx) => {
                const isSelected = activeStage === idx;
                return (
                  <button
                    key={stage.step}
                    type="button"
                    onClick={() => handleStageSelect(idx)}
                    className={`text-left p-5 rounded-xl border transition-all duration-300 ${
                      isSelected
                        ? 'bg-[#F6F8F3]/10 border-[#E6A817] text-[#F6F8F3] shadow-lg'
                        : 'bg-transparent border-[#F6F8F3]/12 text-[#F6F8F3]/68 hover:border-[#F6F8F3]/35 hover:text-[#F6F8F3]'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <div className="flex items-baseline gap-3">
                        <span className="font-mono-tabular text-xs text-[#E6A817]">
                          {stage.step}
                        </span>
                        <span className="font-display text-2xl sm:text-3xl font-semibold tracking-wide">
                          {stage.verb}
                        </span>
                      </div>
                      <span className="text-xs text-[#8EC37D] shrink-0">
                        {stage.metric}
                      </span>
                    </div>
                    {isSelected && (
                      <div className="mt-3 space-y-1">
                        <p className="text-sm font-semibold text-[#F6F8F3]">{stage.title}</p>
                        <p className="text-xs sm:text-sm text-[#F6F8F3]/80 leading-relaxed">
                          {stage.detail}
                        </p>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Sticky Crossfading Full-Bleed Visual Frame (zero flash between stages) */}
            <div className="lg:col-span-7 lg:sticky lg:top-24">
              <div className="relative w-full h-[360px] sm:h-[440px] lg:h-[480px] rounded-2xl overflow-hidden border border-[#F6F8F3]/15 shadow-2xl bg-[#070B06]">
                {RITUAL_BEATS.map((stage, idx) => {
                  const isActive = activeStage === idx;
                  return (
                    <div
                      key={stage.step}
                      aria-hidden={!isActive}
                      className={`absolute inset-0 transition-all duration-700 ease-out will-change-[opacity,transform] ${
                        isActive ? 'opacity-100 scale-100 z-10' : 'opacity-0 scale-105 z-0 pointer-events-none'
                      }`}
                    >
                      <SafeImage
                        src={stage.image}
                        alt={stage.title}
                        loading="eager"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  );
                })}

                <div className="hidden sm:block absolute -top-2 right-3 z-20">
                  <BotanicalFlower bloomId="ritual" variant="meadow" size={132} />
                </div>

                <div className="absolute inset-0 z-20 bg-gradient-to-t from-[#070B06]/92 via-[#070B06]/18 to-transparent flex items-end justify-between p-6 sm:p-8 pointer-events-none">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentStage.step}
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -12 }}
                      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <p className="text-xs text-[#E6A817] font-mono-tabular mb-1">
                        {currentStage.step} · {currentStage.metric}
                      </p>
                      <p className="font-display text-4xl sm:text-5xl font-semibold text-[#F6F8F3] tracking-wide">
                        {currentStage.verb}
                      </p>
                      <p className="text-sm text-[#F6F8F3]/80 mt-1">{currentStage.title}</p>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>

          {/* Poetic Full-Width Quote Transition (matching Video 2) */}
          <div className="mt-20 pt-14 border-t border-[#F6F8F3]/12 text-center">
            <p
              ref={quoteRef}
              className="font-display italic text-3xl sm:text-4xl lg:text-5xl font-medium text-[#F6F8F3] max-w-3xl mx-auto leading-snug"
            >
              “Nature’s own sweetness, untouched.”
            </p>
          </div>
        </div>
      </section>

      {/* F. WHY CHOOSE US */}
      <section className="bg-white dark:bg-[#142211] py-20 lg:py-24 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold text-[#4A783D] dark:text-[#8EC37D] mb-2">Purity Standards</p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#2E5126] dark:text-[#EEF4E9]">
              {homepageContent.whyChooseTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {WHY_CHOOSE_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-6 rounded-xl border border-[#2E5126]/10 dark:border-[#EEF4E9]/12 bg-[#F6F8F3]/60 dark:bg-[#1C2F18]/60 flex flex-col"
                >
                  <div className="w-11 h-11 rounded-lg bg-[#2E5126] dark:bg-[#4A783D] text-[#E6A817] flex items-center justify-center mb-5">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-2xl font-semibold text-[#2E5126] dark:text-[#EEF4E9] mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#52664D] dark:text-[#A8BC9F] leading-relaxed">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* G. CUSTOMER TESTIMONIALS */}
      <section className="bg-[#F6F8F3] dark:bg-[#0D160B] py-20 lg:py-24 border-t border-[#2E5126]/8 dark:border-[#EEF4E9]/10 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold text-[#4A783D] dark:text-[#8EC37D] mb-2">Verified Tasting Notes</p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#2E5126] dark:text-[#EEF4E9]">
              What Chefs, Bakers &amp; Families Say
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {approvedReviews.map((rev) => (
              <blockquote
                key={rev.id}
                className="bg-white dark:bg-[#142211] border border-[#2E5126]/10 dark:border-[#EEF4E9]/12 rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-1 mb-4" aria-label={`${rev.rating} out of 5 stars`}>
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-[#D9A226] text-[#D9A226]" />
                    ))}
                  </div>
                  <p className="text-sm text-[#2E5126] dark:text-[#EEF4E9] leading-relaxed mb-6">“{rev.comment}”</p>
                </div>
                <footer className="pt-4 border-t border-[#2E5126]/8 dark:border-[#EEF4E9]/10">
                  <p className="text-sm font-semibold text-[#2E5126] dark:text-[#EEF4E9]">{rev.customerName}</p>
                  <p className="text-xs text-[#52664D] dark:text-[#A8BC9F]">
                    {rev.role} · {rev.location}
                  </p>
                  <p className="text-xs text-[#4A783D] dark:text-[#8EC37D] mt-1">{rev.productName}</p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* H. NEWSLETTER SUBSCRIPTION */}
      <section className="bg-white dark:bg-[#142211] py-20 border-t border-[#2E5126]/10 dark:border-[#EEF4E9]/12 transition-colors">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <p className="text-xs font-semibold text-[#4A783D] dark:text-[#8EC37D] mb-2">Seasonal Harvest Dispatches</p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#2E5126] dark:text-[#EEF4E9] mb-3">
            {homepageContent.newsletterHeading}
          </h2>
          <p className="text-sm sm:text-base text-[#52664D] dark:text-[#A8BC9F] leading-relaxed mb-8">
            {homepageContent.newsletterDescription}
          </p>

          <form
            onSubmit={handleNewsletterSubmit}
            className="flex flex-col sm:flex-row gap-3 max-w-xl mx-auto"
          >
            <label htmlFor="home-newsletter-email" className="sr-only">
              Email address
            </label>
            <input
              id="home-newsletter-email"
              type="email"
              value={newsletterEmail}
              onChange={(e) => {
                setNewsletterEmail(e.target.value);
                setNewsletterError('');
              }}
              placeholder="Enter your email address"
              className="flex-1 px-4 py-3 rounded-lg border border-[#2E5126]/20 dark:border-[#EEF4E9]/20 bg-[#F6F8F3]/40 dark:bg-[#0D160B]/60 text-sm text-[#2E5126] dark:text-[#EEF4E9] placeholder:text-[#52664D]/70 dark:placeholder:text-[#A8BC9F]/60 focus:outline-none focus:border-[#4A783D]"
            />
            <button
              type="submit"
              className="px-6 py-3 rounded-lg text-sm font-medium bg-[#2E5126] text-[#F6F8F3] hover:bg-[#3F6B35] dark:bg-[#4A783D] dark:hover:bg-[#5E944F] transition-colors whitespace-nowrap"
            >
              Subscribe
            </button>
          </form>

          {newsletterError && (
            <p className="text-xs text-red-600 mt-3">{newsletterError}</p>
          )}
          {newsletterSuccess && (
            <p className="inline-flex items-center gap-1.5 text-xs text-[#4A783D] dark:text-[#8EC37D] font-medium mt-3">
              <CheckCircle2 className="w-4 h-4" />
              <span>Subscribed! You will receive our next seasonal harvest release note.</span>
            </p>
          )}
        </div>
      </section>
    </div>
  );
};
