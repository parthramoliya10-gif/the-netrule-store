import React from 'react';
import { useWishlist } from '../../context/WishlistContext';
import { ProductCard } from '../../components/products/ProductCard';
import { EmptyState } from '../../components/common/EmptyState';

export const WishlistPage: React.FC = () => {
  const { wishlistProducts, clearWishlist } = useWishlist();

  return (
    <div className="bg-[#F7F9F4] dark:bg-[#0E180C] min-h-screen py-14 lg:py-16 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 pb-6 border-b border-[#2E5126]/10 dark:border-[#EEF4E9]/10">
          <div>
            <p className="text-xs font-semibold text-[#C58917] dark:text-[#E6A817] mb-1">Saved Harvests</p>
            <h1 className="font-display text-4xl font-semibold text-[#2E5126] dark:text-[#EEF4E9]">My Wishlist</h1>
          </div>
          {wishlistProducts.length > 0 && (
            <button
              type="button"
              onClick={clearWishlist}
              className="text-xs font-medium text-[#53654D] dark:text-[#A4B79D] hover:text-red-700 dark:hover:text-red-400 transition-colors self-start sm:self-auto"
            >
              Clear Wishlist
            </button>
          )}
        </div>

        {wishlistProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {wishlistProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="Your Wishlist is Empty"
            description="Tap the heart icon on any honey jar to save seasonal harvests and compare tasting notes later."
            actionLabel="Explore Honey Shop"
            actionTo="/shop"
          />
        )}
      </div>
    </div>
  );
};
