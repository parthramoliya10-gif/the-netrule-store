import React from 'react';
import { useWishlist } from '../../context/WishlistContext';
import { ProductCard } from '../../components/products/ProductCard';
import { EmptyState } from '../../components/common/EmptyState';

export const UserWishlistPage: React.FC = () => {
  const { wishlistProducts } = useWishlist();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold text-[#C58917] mb-1">Curated Favorites</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#2E5126]">
          My Wishlist
        </h1>
      </div>

      {wishlistProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishlistProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No Saved Honey Jars"
          description="Save seasonal harvests to your wishlist while browsing the catalog."
          actionLabel="Explore Catalog"
          actionTo="/shop"
        />
      )}
    </div>
  );
};
