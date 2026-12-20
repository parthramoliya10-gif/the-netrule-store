import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { HoneyProduct } from '../data/types';
import { useStoreData } from './StoreDataContext';
import { useToast } from './ToastContext';

interface WishlistContextValue {
  wishlistIds: string[];
  wishlistProducts: HoneyProduct[];
  isWishlisted: (productId: string) => boolean;
  toggleWishlist: (productId: string) => void;
  clearWishlist: () => void;
}

const WishlistContext = createContext<WishlistContextValue | undefined>(undefined);
const WISHLIST_KEY = 'aurelia_wishlist_v1';

export const WishlistProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { products } = useStoreData();
  const { showToast } = useToast();

  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem(WISHLIST_KEY);
      return saved ? (JSON.parse(saved) as string[]) : ['prod-102', 'prod-103'];
    } catch {
      return ['prod-102', 'prod-103'];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlistIds));
    } catch {
      // ignore
    }
  }, [wishlistIds]);

  const wishlistProducts = useMemo(
    () => products.filter((p) => wishlistIds.includes(p.id)),
    [products, wishlistIds]
  );

  const isWishlisted = (productId: string) => wishlistIds.includes(productId);

  const toggleWishlist = (productId: string) => {
    const product = products.find((p) => p.id === productId);
    setWishlistIds((prev) => {
      const exists = prev.includes(productId);
      if (exists) {
        showToast(product ? `Removed ${product.name} from wishlist` : 'Removed from wishlist', 'info');
        return prev.filter((id) => id !== productId);
      }
      showToast(product ? `Saved ${product.name} to wishlist` : 'Saved to wishlist', 'success');
      return [...prev, productId];
    });
  };

  const clearWishlist = () => setWishlistIds([]);

  return (
    <WishlistContext.Provider
      value={{ wishlistIds, wishlistProducts, isWishlisted, toggleWishlist, clearWishlist }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
}
