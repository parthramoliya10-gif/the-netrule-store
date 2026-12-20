import { createClient } from '@supabase/supabase-js';

export const SUPABASE_CONFIG = {
  url: import.meta.env.VITE_SUPABASE_URL || '',
  anonKey: import.meta.env.VITE_SUPABASE_ANON_KEY || '',
  storageBuckets: {
    productImages: 'product-images',
    categoryImages: 'category-images',
    banners: 'banners',
  },
  tables: {
    profiles: 'profiles',
    products: 'products',
    categories: 'categories',
    orders: 'orders',
    orderItems: 'order_items',
    cartItems: 'cart_items',
    wishlistItems: 'wishlist_items',
    contactInquiries: 'contact_inquiries',
    newsletterSubscribers: 'newsletter_subscribers',
    storeContent: 'store_content',
  },
} as const;

export function isSupabaseConfigured(): boolean {
  return Boolean(
    SUPABASE_CONFIG.url &&
      SUPABASE_CONFIG.anonKey &&
      !SUPABASE_CONFIG.url.includes('your-project-id')
  );
}

export const supabase = isSupabaseConfigured()
  ? createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    })
  : null;
