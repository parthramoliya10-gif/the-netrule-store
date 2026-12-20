import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CupSoda, Utensils } from 'lucide-react';
import { useStoreData } from '../../context/StoreDataContext';
import { ProductCard } from '../../components/products/ProductCard';
import { EmptyState } from '../../components/common/EmptyState';
import { SafeImage } from '../../components/common/SafeImage';

export const CategoryDetailsPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { categories, products } = useStoreData();

  const category = categories.find((c) => c.slug === slug);

  if (!category) {
    return (
      <div className="py-24 px-4 bg-[#F7F9F4] min-h-[70vh] flex items-center justify-center">
        <EmptyState
          title="Honey Collection Not Found"
          description="The requested category may have been renamed or archived in the Admin Panel."
          actionLabel="Explore All Collections"
          actionTo="/categories"
        />
      </div>
    );
  }

  const categoryProducts = products.filter(
    (p) => p.categoryId === category.id && p.status !== 'Draft'
  );
  const otherCategories = categories
    .filter((c) => c.isActive && c.id !== category.id)
    .slice(0, 4);

  return (
    <div className="bg-[#F7F9F4] dark:bg-[#0E180C] min-h-screen transition-colors">
      {/* Category Hero */}
      <section
        style={{ backgroundColor: category.surfaceHex }}
        className={`py-14 lg:py-20 border-b border-[#2E5126]/10 ${
          category.textTone === 'light' ? 'text-[#F7F9F4]' : 'text-[#2E5126]'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            to="/categories"
            className={`inline-flex items-center gap-2 text-xs font-medium mb-8 transition-colors ${
              category.textTone === 'light'
                ? 'text-[#F7F9F4]/75 hover:text-[#E6A817]'
                : 'text-[#53654D] hover:text-[#2E5126]'
            }`}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All Nine Honey Collections</span>
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6">
              <p
                className="text-xs font-semibold mb-2"
                style={{ color: category.textTone === 'light' ? '#E6A817' : category.accentHex }}
              >
                {category.subtitle}
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-semibold leading-tight mb-4">
                {category.name}
              </h1>
              <p
                className={`text-sm sm:text-base leading-relaxed mb-6 ${
                  category.textTone === 'light' ? 'text-[#F7F9F4]/80' : 'text-[#53654D]'
                }`}
              >
                {category.longDescription}
              </p>
              <div className="flex flex-wrap items-center gap-6 text-xs pt-4 border-t border-current/15">
                <div>
                  <span className="opacity-65 block">Origin</span>
                  <span className="font-medium mt-0.5 block">{category.originNote}</span>
                </div>
                <div>
                  <span className="opacity-65 block">Harvest Window</span>
                  <span className="font-medium mt-0.5 block">{category.harvestSeason}</span>
                </div>
                <div>
                  <span className="opacity-65 block">Available Jars</span>
                  <span className="font-mono-tabular font-medium mt-0.5 block">
                    {categoryProducts.length}
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="aspect-[4/3] rounded-xl overflow-hidden shadow-md">
                <SafeImage
                  src={category.image}
                  alt={category.name}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Products in this Category */}
      <section className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="font-display text-3xl font-semibold text-[#2E5126] dark:text-[#EEF4E9]">
                Jars in This Collection
              </h2>
              <p className="text-xs text-[#53654D] dark:text-[#A4B79D] mt-1">
                Dynamically synced with Admin Product &amp; Category Management.
              </p>
            </div>
            <Link
              to="/shop"
              className="text-xs font-medium text-[#C58917] dark:text-[#E6A817] hover:text-[#2E5126] dark:hover:text-[#EEF4E9] whitespace-nowrap"
            >
              Browse Full Catalog →
            </Link>
          </div>

          {categoryProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {categoryProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="New Harvests Coming Soon"
              description="No products are currently assigned to this collection yet. Administrators can add products under this category from Admin Panel → Products."
              actionLabel="Browse Other Honey Jars"
              actionTo="/shop"
            />
          )}
        </div>
      </section>

      {/* Collection Cheese & Tea Pairing Spotlight */}
      <section className="pb-16 lg:pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white dark:bg-[#152412] border border-[#2E5126]/10 dark:border-[#EEF4E9]/12 rounded-2xl p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#2E5126]/10 dark:border-[#EEF4E9]/10 mb-6">
              <div>
                <p className="text-xs font-semibold text-[#C58917] dark:text-[#E6A817] mb-1">
                  Tasting Recommendations · {category.pairingProfile.intensity}
                </p>
                <h2 className="font-display text-3xl font-semibold text-[#2E5126] dark:text-[#EEF4E9]">
                  Cheese &amp; Tea Pairings for This Harvest
                </h2>
                <p className="text-xs text-[#53654D] dark:text-[#A4B79D] mt-1">
                  Ideal moment: {category.pairingProfile.idealMoment}
                </p>
              </div>
              <Link
                to={`/pairing-guide?collection=${category.slug}`}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-medium bg-[#2E5126] dark:bg-[#4A783D] text-[#F6F8F3] hover:bg-[#3F6B35] dark:hover:bg-[#5E944F] transition-colors whitespace-nowrap self-start sm:self-auto"
              >
                <span>Open Interactive Pairing Guide</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#C58917] dark:text-[#E6A817]">
                  <Utensils className="w-4 h-4" />
                  <span>Artisan Cheese · {category.pairingProfile.cheese.cheeseFamily}</span>
                </div>
                <h3 className="font-display text-2xl font-semibold text-[#2E5126] dark:text-[#EEF4E9]">
                  {category.pairingProfile.cheese.name}
                </h3>
                <p className="text-sm text-[#53654D] dark:text-[#A4B79D] leading-relaxed">
                  {category.pairingProfile.cheese.pairingNote}
                </p>
                <p className="text-xs text-[#2E5126] dark:text-[#EEF4E9] pt-1">
                  <strong className="text-[#4F773E] dark:text-[#8FB87E]">Serving Tip:</strong>{' '}
                  {category.pairingProfile.cheese.garnishTip}
                </p>
              </div>

              <div className="space-y-2.5 md:border-l md:border-[#2E5126]/10 dark:md:border-[#EEF4E9]/10 md:pl-8">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#4F773E] dark:text-[#8FB87E]">
                  <CupSoda className="w-4 h-4" />
                  <span>Loose-Leaf Tea · {category.pairingProfile.tea.teaFamily}</span>
                </div>
                <h3 className="font-display text-2xl font-semibold text-[#2E5126] dark:text-[#EEF4E9]">
                  {category.pairingProfile.tea.name}
                </h3>
                <p className="text-sm text-[#53654D] dark:text-[#A4B79D] leading-relaxed">
                  {category.pairingProfile.tea.pairingNote}
                </p>
                <p className="text-xs text-[#2E5126] dark:text-[#EEF4E9] pt-1 font-mono-tabular">
                  <strong className="font-sans text-[#C58917] dark:text-[#E6A817]">Steep Ritual:</strong>{' '}
                  {category.pairingProfile.tea.steepNote}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Explore Adjacent Collections */}
      <section className="py-14 bg-white dark:bg-[#152412] border-t border-[#2E5126]/10 dark:border-[#EEF4E9]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h3 className="font-display text-2xl font-semibold text-[#2E5126] dark:text-[#EEF4E9] mb-6">
            Explore Other Honey Collections
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {otherCategories.map((other) => (
              <Link
                key={other.id}
                to={`/categories/${other.slug}`}
                className="group p-4 rounded-xl border border-[#2E5126]/10 dark:border-[#EEF4E9]/12 bg-[#F7F9F4]/40 dark:bg-[#1D3119] hover:border-[#C58917] transition-colors flex flex-col justify-between"
              >
                <div>
                  <p className="text-xs text-[#53654D] dark:text-[#A4B79D] mb-1">{other.harvestSeason}</p>
                  <p className="font-display text-xl font-semibold text-[#2E5126] dark:text-[#EEF4E9] group-hover:text-[#C58917] transition-colors">
                    {other.name}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#C58917] dark:text-[#E6A817] mt-4">
                  <span>View Collection</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
