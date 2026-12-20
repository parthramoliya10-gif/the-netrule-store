import { HoneyProduct } from '../../data/types';

/**
 * Product Service Adapter (Phase 1 Local State / Phase 2 Supabase + Express).
 */
export const productService = {
  filterProducts(
    products: HoneyProduct[],
    options: {
      categoryId?: string;
      searchQuery?: string;
      sortBy?: 'featured' | 'price-asc' | 'price-desc' | 'rating';
      inStockOnly?: boolean;
    }
  ): HoneyProduct[] {
    let result = products.filter((p) => p.status !== 'Draft');

    if (options.categoryId && options.categoryId !== 'all') {
      result = result.filter((p) => p.categoryId === options.categoryId);
    }

    if (options.searchQuery?.trim()) {
      const q = options.searchQuery.trim().toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q) ||
          p.tastingNotes.toLowerCase().includes(q)
      );
    }

    if (options.inStockOnly) {
      result = result.filter((p) => p.stock > 0 && p.status === 'Active');
    }

    switch (options.sortBy) {
      case 'price-asc':
        return [...result].sort((a, b) => a.sellingPrice - b.sellingPrice);
      case 'price-desc':
        return [...result].sort((a, b) => b.sellingPrice - a.sellingPrice);
      case 'rating':
        return [...result].sort((a, b) => b.rating - a.rating);
      default:
        return [...result].sort((a, b) => Number(b.featured) - Number(a.featured));
    }
  },
};
