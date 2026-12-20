import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CupSoda,
  Heart,
  Search,
  ShoppingBag,
  Utensils,
  X,
} from 'lucide-react';
import { useStoreData } from '../../context/StoreDataContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { CheeseFamily, PairingIntensity, TeaFamily } from '../../data/types';
import { formatCurrency } from '../../utils/formatters';
import { SafeImage } from '../../components/common/SafeImage';
import { EmptyState } from '../../components/common/EmptyState';
import { FloatingHoneyParticles } from '../../components/honey-animations/FloatingHoneyParticles';
import { HoneyDripDivider } from '../../components/honey-animations/HoneyDripDivider';
import { FlyingBee } from '../../components/bee-animations/FlyingBee';

type PairingFocus = 'all' | 'cheese' | 'tea';

const INTENSITY_OPTIONS: ('all' | PairingIntensity)[] = [
  'all',
  'Delicate Floral',
  'Velvety & Botanical',
  'Deep & Woodland',
];

const CHEESE_FAMILIES: ('all' | CheeseFamily)[] = [
  'all',
  'Soft & Bloomy',
  'Aged & Nutty',
  'Fresh & Tangy',
  'Bold & Blue',
];

const TEA_FAMILIES: ('all' | TeaFamily)[] = [
  'all',
  'White & Green',
  'Floral Oolong',
  'Rich Black',
  'Spiced & Herbal',
];

export const PairingGuidePage: React.FC = () => {
  const { categories, products } = useStoreData();
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCollection = searchParams.get('collection') || 'all';

  const [focus, setFocus] = useState<PairingFocus>('all');
  const [intensity, setIntensity] = useState<'all' | PairingIntensity>('all');
  const [cheeseFamily, setCheeseFamily] = useState<'all' | CheeseFamily>('all');
  const [teaFamily, setTeaFamily] = useState<'all' | TeaFamily>('all');
  const [selectedCollection, setSelectedCollection] = useState<string>(initialCollection);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const param = searchParams.get('collection');
    if (param) {
      setSelectedCollection(param);
    }
  }, [searchParams]);

  const activeCategories = useMemo(
    () =>
      [...categories]
        .filter((c) => c.isActive)
        .sort((a, b) => a.displayOrder - b.displayOrder),
    [categories]
  );

  const filteredCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeCategories.filter((cat) => {
      if (selectedCollection !== 'all' && cat.slug !== selectedCollection) return false;
      if (intensity !== 'all' && cat.pairingProfile.intensity !== intensity) return false;
      if (cheeseFamily !== 'all' && cat.pairingProfile.cheese.cheeseFamily !== cheeseFamily)
        return false;
      if (teaFamily !== 'all' && cat.pairingProfile.tea.teaFamily !== teaFamily) return false;

      if (q) {
        const haystack = [
          cat.name,
          cat.originNote,
          cat.pairingProfile.intensity,
          cat.pairingProfile.idealMoment,
          cat.pairingProfile.cheese.name,
          cat.pairingProfile.cheese.cheeseFamily,
          cat.pairingProfile.cheese.pairingNote,
          cat.pairingProfile.cheese.garnishTip,
          cat.pairingProfile.tea.name,
          cat.pairingProfile.tea.teaFamily,
          cat.pairingProfile.tea.pairingNote,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }, [activeCategories, selectedCollection, intensity, cheeseFamily, teaFamily, searchQuery]);

  const hasActiveFilters =
    focus !== 'all' ||
    intensity !== 'all' ||
    cheeseFamily !== 'all' ||
    teaFamily !== 'all' ||
    selectedCollection !== 'all' ||
    searchQuery.trim() !== '';

  const resetFilters = () => {
    setFocus('all');
    setIntensity('all');
    setCheeseFamily('all');
    setTeaFamily('all');
    setSelectedCollection('all');
    setSearchQuery('');
    if (searchParams.has('collection')) {
      setSearchParams({});
    }
  };

  return (
    <div className="bg-[#F7F9F4] dark:bg-[#0E180C] min-h-screen transition-colors">
      {/* Editorial Header */}
      <section className="relative bg-[#2E5126] text-[#F7F9F4] py-16 lg:py-20 overflow-hidden">
        <FloatingHoneyParticles count={6} tone="dark" />
        <div
          aria-hidden="true"
          className="hidden md:flex items-center gap-2 absolute top-10 right-14 pointer-events-none opacity-90"
        >
          <svg viewBox="0 0 110 46" className="w-24 h-10 overflow-visible -mr-2 mt-3">
            <path
              d="M 4 36 Q 48 6 102 22"
              fill="none"
              stroke="#E6A817"
              strokeOpacity="0.4"
              strokeWidth="1.5"
              strokeDasharray="2.5 5.5"
              strokeLinecap="round"
            />
          </svg>
          <FlyingBee size={44} flipX />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <p className="text-xs font-semibold text-[#E6A817] mb-3">
            Natural Store Tasting Journal · {activeCategories.length} Curated Collections
          </p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-semibold leading-tight max-w-3xl mb-4">
            Honey, Artisan Cheese &amp; Loose-Leaf Tea Pairing Guide
          </h1>
          <p className="text-sm sm:text-base text-[#F7F9F4]/80 max-w-2xl leading-relaxed mb-8">
            Match each raw honey harvest with complementary cheese textures and tea infusions. Filter by flavor intensity, cheese style, or steep ritual, and add recommended jars straight to your basket.
          </p>

          <div className="flex flex-wrap items-center gap-6 text-xs text-[#F7F9F4]/75 pt-5 border-t border-[#F7F9F4]/15">
            <span>
              <strong className="font-mono-tabular text-base text-[#E6A817] mr-1.5">
                {activeCategories.length}
              </strong>
              Honey Harvest Profiles
            </span>
            <span aria-hidden="true">·</span>
            <span>
              <strong className="font-mono-tabular text-base text-[#E6A817] mr-1.5">4</strong>
              Artisan Cheese Families
            </span>
            <span aria-hidden="true">·</span>
            <span>
              <strong className="font-mono-tabular text-base text-[#E6A817] mr-1.5">4</strong>
              Tea Steep Rituals
            </span>
          </div>
        </div>
      </section>

      <HoneyDripDivider topColor="#2E5126" bottomColor="var(--tns-canvas)" dripColor="#D9A226" />

      {/* Explorer Controls & Results */}
      <section className="py-10 lg:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Interactive Filter Toolbar */}
          <div className="bg-white dark:bg-[#152412] border border-[#2E5126]/10 dark:border-[#EEF4E9]/12 rounded-2xl p-5 sm:p-6 mb-8 space-y-5">
            {/* Row 1: Pairing Focus + Search + Match Counter */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              {/* Pairing Focus Segmented Tabs */}
              <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#F7F9F4] dark:bg-[#1D3119] border border-[#2E5126]/10 dark:border-[#EEF4E9]/12 self-start">
                {(
                  [
                    { id: 'all', label: 'All Pairings' },
                    { id: 'cheese', label: 'Cheese Boards' },
                    { id: 'tea', label: 'Tea Rituals' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFocus(tab.id)}
                    className={`px-3.5 py-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      focus === tab.id
                        ? 'bg-[#2E5126] dark:bg-[#4A783D] text-[#F6F8F3]'
                        : 'text-[#52664D] dark:text-[#A8BC9F] hover:text-[#2E5126] dark:hover:text-[#EEF4E9]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Search Input */}
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-[#53654D] dark:text-[#A4B79D] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Brie, Stilton, Darjeeling, Kahwa, thyme..."
                  aria-label="Search cheese or tea pairings"
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#2E5126]/15 dark:border-[#EEF4E9]/15 bg-[#F7F9F4]/35 dark:bg-[#1D3119] text-sm text-[#2E5126] dark:text-[#EEF4E9] placeholder:text-[#53654D]/70 dark:placeholder:text-[#A4B79D]/70 focus:outline-none focus:border-[#C58917]"
                />
              </div>

              <p className="text-xs font-mono-tabular text-[#53654D] dark:text-[#A4B79D] whitespace-nowrap">
                Showing {filteredCategories.length} of {activeCategories.length} collections
              </p>
            </div>

            {/* Row 2: Intensity Buttons & Dropdown Filters */}
            <div className="pt-4 border-t border-[#2E5126]/8 dark:border-[#EEF4E9]/10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
                <span className="text-xs text-[#53654D] dark:text-[#A4B79D] whitespace-nowrap mr-1">Intensity:</span>
                {INTENSITY_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setIntensity(opt)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      intensity === opt
                        ? 'bg-[#C58917] text-[#F7F9F4]'
                        : 'bg-[#F7F9F4] dark:bg-[#1D3119] text-[#53654D] dark:text-[#A4B79D] hover:text-[#2E5126] dark:hover:text-[#EEF4E9]'
                    }`}
                  >
                    {opt === 'all' ? 'All Intensities' : opt}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <select
                  aria-label="Filter by honey collection"
                  value={selectedCollection}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSelectedCollection(val);
                    if (val === 'all') {
                      setSearchParams({});
                    } else {
                      setSearchParams({ collection: val });
                    }
                  }}
                  className="px-3 py-2 rounded-lg border border-[#2E5126]/15 dark:border-[#EEF4E9]/15 bg-white dark:bg-[#1D3119] text-xs font-medium text-[#2E5126] dark:text-[#EEF4E9] focus:outline-none focus:border-[#C58917]"
                >
                  <option value="all">All 9 Collections</option>
                  {activeCategories.map((c) => (
                    <option key={c.id} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Filter by cheese style"
                  value={cheeseFamily}
                  onChange={(e) => setCheeseFamily(e.target.value as 'all' | CheeseFamily)}
                  className="px-3 py-2 rounded-lg border border-[#2E5126]/15 dark:border-[#EEF4E9]/15 bg-white dark:bg-[#1D3119] text-xs font-medium text-[#2E5126] dark:text-[#EEF4E9] focus:outline-none focus:border-[#C58917]"
                >
                  {CHEESE_FAMILIES.map((cf) => (
                    <option key={cf} value={cf}>
                      {cf === 'all' ? 'Cheese: All Styles' : `Cheese: ${cf}`}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Filter by tea cultivar"
                  value={teaFamily}
                  onChange={(e) => setTeaFamily(e.target.value as 'all' | TeaFamily)}
                  className="px-3 py-2 rounded-lg border border-[#2E5126]/15 dark:border-[#EEF4E9]/15 bg-white dark:bg-[#1D3119] text-xs font-medium text-[#2E5126] dark:text-[#EEF4E9] focus:outline-none focus:border-[#C58917]"
                >
                  {TEA_FAMILIES.map((tf) => (
                    <option key={tf} value={tf}>
                      {tf === 'all' ? 'Tea: All Infusions' : `Tea: ${tf}`}
                    </option>
                  ))}
                </select>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-medium text-[#C58917] hover:bg-[#F7F9F4] transition-colors whitespace-nowrap"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Pairing Collection Cards */}
          {filteredCategories.length === 0 ? (
            <EmptyState
              title="No Pairings Match Your Selection"
              description="Try widening your cheese style, tea cultivar, or flavor intensity filter to explore all nine honey collections."
              actionLabel="Reset Pairing Filters"
              onAction={resetFilters}
            />
          ) : (
            <div className="space-y-8">
              {filteredCategories.map((cat) => {
                const matchingProducts = products.filter(
                  (p) => p.categoryId === cat.id && p.status !== 'Draft'
                );
                const { pairingProfile } = cat;
                const numLabel = String(cat.displayOrder).padStart(2, '0');

                return (
                  <motion.article
                    key={cat.id}
                    layout="position"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                    className="bg-white dark:bg-[#152412] border border-[#2E5126]/10 dark:border-[#EEF4E9]/12 rounded-2xl overflow-hidden"
                  >
                    <div className="grid grid-cols-1 lg:grid-cols-12">
                      {/* Left Column: Collection Identity + Quick-Add Jars */}
                      <div className="lg:col-span-5 p-6 sm:p-7 bg-[#F7F9F4]/45 dark:bg-[#1D3119]/60 border-b lg:border-b-0 lg:border-r border-[#2E5126]/10 dark:border-[#EEF4E9]/10 flex flex-col justify-between gap-6">
                        <div>
                          <div className="flex items-start gap-4 mb-4">
                            <Link
                              to={`/categories/${cat.slug}`}
                              className="w-24 h-20 rounded-xl overflow-hidden shrink-0 border border-[#2E5126]/10 dark:border-[#EEF4E9]/12"
                            >
                              <SafeImage
                                src={cat.image}
                                alt={cat.name}
                                className="w-full h-full object-cover"
                              />
                            </Link>
                            <div className="min-w-0">
                              <p className="text-xs text-[#53654D] dark:text-[#A4B79D] mb-1">
                                <span className="font-mono-tabular">{numLabel}</span>
                                <span aria-hidden="true"> · </span>
                                <span className="text-[#C58917] dark:text-[#E6A817] font-medium">
                                  {pairingProfile.intensity}
                                </span>
                              </p>
                              <Link
                                to={`/categories/${cat.slug}`}
                                className="font-display text-2xl font-semibold text-[#2E5126] dark:text-[#EEF4E9] hover:text-[#C58917] dark:hover:text-[#E6A817] transition-colors leading-snug block"
                              >
                                {cat.name}
                              </Link>
                              <p className="text-xs text-[#53654D] dark:text-[#A4B79D] mt-1">{cat.originNote}</p>
                            </div>
                          </div>

                          <p className="text-xs text-[#53654D] dark:text-[#A4B79D] leading-relaxed">
                            <strong className="text-[#2E5126] dark:text-[#EEF4E9] font-medium">Best Moment:</strong>{' '}
                            {pairingProfile.idealMoment}
                          </p>
                        </div>

                        {/* Matching Jars Quick-Add List */}
                        <div className="space-y-2.5 pt-4 border-t border-[#2E5126]/10 dark:border-[#EEF4E9]/10">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-[#2E5126] dark:text-[#EEF4E9]">
                              Paired Honey Jars ({matchingProducts.length})
                            </span>
                            <Link
                              to={`/categories/${cat.slug}`}
                              className="inline-flex items-center gap-1 text-[#C58917] dark:text-[#E6A817] hover:text-[#2E5126] dark:hover:text-[#EEF4E9] font-medium"
                            >
                              <span>View Collection</span>
                              <ArrowRight className="w-3 h-3" />
                            </Link>
                          </div>

                          {matchingProducts.length > 0 ? (
                            <div className="space-y-2">
                              {matchingProducts.slice(0, 2).map((jar) => {
                                const inStock = jar.stock > 0 && jar.status === 'Active';
                                const saved = isWishlisted(jar.id);
                                return (
                                  <div
                                    key={jar.id}
                                    className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-white dark:bg-[#152412] border border-[#2E5126]/10 dark:border-[#EEF4E9]/12"
                                  >
                                    <Link
                                      to={`/product/${jar.slug}`}
                                      className="flex items-center gap-2.5 min-w-0 flex-1 group"
                                    >
                                      <div className="w-11 h-10 rounded-lg overflow-hidden shrink-0">
                                        <SafeImage
                                          src={jar.images[0]}
                                          alt={jar.name}
                                          className="w-full h-full object-cover"
                                        />
                                      </div>
                                      <div className="min-w-0">
                                        <p className="text-xs font-semibold text-[#2E5126] dark:text-[#EEF4E9] truncate group-hover:text-[#C58917] transition-colors">
                                          {jar.name}
                                        </p>
                                        <p className="text-[11px] font-mono-tabular text-[#53654D] dark:text-[#A4B79D]">
                                          {formatCurrency(jar.sellingPrice)} · {jar.weight}
                                        </p>
                                      </div>
                                    </Link>

                                    <div className="flex items-center gap-1.5 shrink-0">
                                      <button
                                        type="button"
                                        onClick={() => toggleWishlist(jar.id)}
                                        aria-label={
                                          saved
                                            ? `Remove ${jar.name} from wishlist`
                                            : `Save ${jar.name} to wishlist`
                                        }
                                        className={`w-8 h-8 rounded-lg inline-flex items-center justify-center border transition-colors ${
                                          saved
                                            ? 'border-[#C58917] bg-[#F7F9F4] dark:bg-[#1D3119] text-[#C58917]'
                                            : 'border-[#2E5126]/15 dark:border-[#EEF4E9]/15 text-[#53654D] dark:text-[#A4B79D] hover:text-[#2E5126] dark:hover:text-[#EEF4E9]'
                                        }`}
                                      >
                                        <Heart
                                          className={`w-3.5 h-3.5 ${saved ? 'fill-current' : ''}`}
                                        />
                                      </button>
                                      <button
                                        type="button"
                                        disabled={!inStock}
                                        onClick={() => addToCart(jar.id, 1)}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#2E5126] dark:bg-[#4A783D] text-[#F6F8F3] hover:bg-[#3F6B35] dark:hover:bg-[#5E944F] disabled:opacity-45 transition-colors whitespace-nowrap"
                                      >
                                        <ShoppingBag className="w-3.5 h-3.5" />
                                        <span>Add</span>
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          ) : (
                            <p className="text-xs text-[#53654D] py-2">
                              Seasonal jars are being bottled for this collection.{' '}
                              <Link to="/shop" className="text-[#C58917] underline">
                                Browse Shop
                              </Link>
                              .
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Right Column: Cheese & Tea Tasting Recommendations */}
                      <div
                        className={`lg:col-span-7 p-6 sm:p-8 grid gap-6 ${
                          focus === 'all' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
                        }`}
                      >
                        {(focus === 'all' || focus === 'cheese') && (
                          <div className="flex flex-col justify-between space-y-4">
                            <div>
                              <div className="flex items-center gap-2 text-xs font-semibold text-[#C58917] dark:text-[#E6A817] mb-2">
                                <Utensils className="w-4 h-4" />
                                <span>Artisan Cheese Pairing</span>
                              </div>
                              <p className="text-xs text-[#53654D] dark:text-[#A4B79D] mb-1">
                                Style: {pairingProfile.cheese.cheeseFamily}
                              </p>
                              <h2 className="font-display text-2xl font-semibold text-[#2E5126] dark:text-[#EEF4E9] mb-2.5">
                                {pairingProfile.cheese.name}
                              </h2>
                              <p className="text-sm text-[#53654D] dark:text-[#A4B79D] leading-relaxed">
                                {pairingProfile.cheese.pairingNote}
                              </p>
                            </div>

                            <div className="pt-3 border-t border-[#2E5126]/8 dark:border-[#EEF4E9]/10 text-xs text-[#2E5126] dark:text-[#EEF4E9]">
                              <span className="font-semibold text-[#4F773E] dark:text-[#8FB87E]">Serving Tip: </span>
                              {pairingProfile.cheese.garnishTip}
                            </div>
                          </div>
                        )}

                        {(focus === 'all' || focus === 'tea') && (
                          <div
                            className={`flex flex-col justify-between space-y-4 ${
                              focus === 'all'
                                ? 'pt-6 md:pt-0 border-t md:border-t-0 md:border-l border-[#2E5126]/10 dark:border-[#EEF4E9]/10 md:pl-6'
                                : ''
                            }`}
                          >
                            <div>
                              <div className="flex items-center gap-2 text-xs font-semibold text-[#4F773E] dark:text-[#8FB87E] mb-2">
                                <CupSoda className="w-4 h-4" />
                                <span>Loose-Leaf Tea Pairing</span>
                              </div>
                              <p className="text-xs text-[#53654D] dark:text-[#A4B79D] mb-1">
                                Profile: {pairingProfile.tea.teaFamily}
                              </p>
                              <h2 className="font-display text-2xl font-semibold text-[#2E5126] dark:text-[#EEF4E9] mb-2.5">
                                {pairingProfile.tea.name}
                              </h2>
                              <p className="text-sm text-[#53654D] dark:text-[#A4B79D] leading-relaxed">
                                {pairingProfile.tea.pairingNote}
                              </p>
                            </div>

                            <div className="pt-3 border-t border-[#2E5126]/8 dark:border-[#EEF4E9]/10 text-xs text-[#2E5126] dark:text-[#EEF4E9]">
                              <span className="font-semibold text-[#C58917] dark:text-[#E6A817]">Steep Ritual: </span>
                              <span className="font-mono-tabular">
                                {pairingProfile.tea.steepNote}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
