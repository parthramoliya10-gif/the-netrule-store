import { HoneyCategory } from '../../data/types';

/**
 * Category Service Adapter (Phase 1 Local State / Phase 2 Supabase + Express).
 */
export const categoryService = {
  getActiveCategories(categories: HoneyCategory[]): HoneyCategory[] {
    return [...categories]
      .filter((c) => c.isActive)
      .sort((a, b) => a.displayOrder - b.displayOrder);
  },

  findBySlug(categories: HoneyCategory[], slug: string): HoneyCategory | undefined {
    return categories.find((c) => c.slug === slug);
  },
};
