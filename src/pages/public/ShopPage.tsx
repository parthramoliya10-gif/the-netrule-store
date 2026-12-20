import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useStoreData } from '../../context/StoreDataContext';
import { productService } from '../../services/products/productService';
import { useDebounce } from '../../hooks/useDebounce';
import { ProductCard } from '../../components/products/ProductCard';
import { EmptyState } from '../../components/common/EmptyState';

export const ShopPage: React.FC = () => {
  const { products, categories } = useStoreData();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialQuery = searchParams.get('search') || '';
  const initialCategory = searchParams.get('category') || 'all';

  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');
  const [inStockOnly, setInStockOnly] = useState(false);

  const debouncedQuery = useDebounce(searchQuery, 200);

  useEffect(() => {
    const paramSearch = searchParams.get('search') || '';
    if (paramSearch !== searchQuery) {
      setSearchQuery(paramSearch);
    }
  }, [searchParams]);

  const activeCategories = useMemo(
    () => [...categories].filter((c) => c.isActive).sort((a, b) => a.displayOrder - b.displayOrder),
    [categories]
  );

  const filteredProducts = useMemo(
    () =>
      productService.filterProducts(products, {
        categoryId: selectedCategory,
        searchQuery: debouncedQuery,
        sortBy,
        inStockOnly,
      }),
    [products, selectedCategory, debouncedQuery, sortBy, inStockOnly]
  );

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSortBy('featured');
    setInStockOnly(false);
    setSearchParams({});
  };

  return (
    <div className="bg-[#F6F8F3] dark:bg-[#0D160B] min-h-screen py-12 lg:py-16 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="mb-10 pb-8 border-b border-[#2E5126]/10 dark:border-[#EEF4E9]/12">
          <p className="text-xs font-semibold text-[#4A783D] dark:text-[#8EC37D] mb-2">The Natural Store Cellar Catalog</p>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#2E5126] dark:text-[#EEF4E9]">
                Shop All Raw Honey
              </h1>
              <p className="text-sm text-[#52664D] dark:text-[#A8BC9F] mt-2 max-w-2xl">
                Explore cold-extracted single-origin honey, raw beeswax comb, creamed harvests, and cold-steeped botanical infusions.
              </p>
            </div>
            <p className="text-xs font-mono-tabular text-[#52664D] dark:text-[#A8BC9F]">
              Showing {filteredProducts.length} of {products.filter((p) => p.status !== 'Draft').length} jars
            </p>
          </div>
        </div>

        {/* Search & Sort Controls */}
        <div className="bg-white dark:bg-[#142211] border border-[#2E5126]/10 dark:border-[#EEF4E9]/12 rounded-xl p-4 sm:p-5 mb-6 space-y-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#52664D] dark:text-[#A8BC9F] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by harvest name, floral note, or collection..."
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#2E5126]/15 dark:border-[#EEF4E9]/15 bg-[#F6F8F3]/35 dark:bg-[#0D160B]/60 text-sm text-[#2E5126] dark:text-[#EEF4E9] focus:outline-none focus:border-[#4A783D]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-[#2E5126] dark:text-[#EEF4E9] cursor-pointer select-none px-3 py-2.5 rounded-lg border border-[#2E5126]/15 dark:border-[#EEF4E9]/15">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="accent-[#2E5126]"
                />
                <span>In stock only</span>
              </label>

              <div className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-[#2E5126]/15 dark:border-[#EEF4E9]/15 bg-white dark:bg-[#0D160B]">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#52664D] dark:text-[#A8BC9F]" />
                <select
                  aria-label="Sort products"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="text-xs font-medium text-[#2E5126] dark:text-[#EEF4E9] bg-transparent focus:outline-none"
                >
                  <option value="featured" className="dark:bg-[#142211]">Sort: Featured</option>
                  <option value="price-asc" className="dark:bg-[#142211]">Price: Low to High</option>
                  <option value="price-desc" className="dark:bg-[#142211]">Price: High to Low</option>
                  <option value="rating" className="dark:bg-[#142211]">Highest Rated</option>
                </select>
              </div>
            </div>
          </div>

          {/* Interactive Category Filter Buttons */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === 'all'
                  ? 'bg-[#2E5126] text-[#F6F8F3] dark:bg-[#4A783D] dark:text-[#F6F8F3]'
                  : 'bg-[#F6F8F3] dark:bg-[#1C2F18] text-[#52664D] dark:text-[#A8BC9F] hover:text-[#2E5126] dark:hover:text-[#EEF4E9]'
              }`}
            >
              All Collections
            </button>
            {activeCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  selectedCategory === cat.id
                    ? 'bg-[#2E5126] text-[#F6F8F3] dark:bg-[#4A783D] dark:text-[#F6F8F3]'
                    : 'bg-[#F6F8F3] dark:bg-[#1C2F18] text-[#52664D] dark:text-[#A8BC9F] hover:text-[#2E5126] dark:hover:text-[#EEF4E9]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {(searchQuery || selectedCategory !== 'all' || inStockOnly) && (
            <div className="pt-2 border-t border-[#2E5126]/8 dark:border-[#EEF4E9]/10 flex items-center justify-between text-xs">
              <span className="text-[#52664D] dark:text-[#A8BC9F]">Filters active</span>
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 text-[#4A783D] dark:text-[#8EC37D] hover:text-[#2E5126] dark:hover:text-[#EEF4E9] font-medium"
              >
                <X className="w-3.5 h-3.5" />
                <span>Reset all filters</span>
              </button>
            </div>
          )}
        </div>

        {/* Product Grid */}
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No Matching Honey Jars"
            description="We could not find products matching your current filter criteria. Reset filters to explore all nine harvests."
            actionLabel="Reset Filters"
            onAction={clearFilters}
          />
        )}
      </div>
    </div>
  );
};
