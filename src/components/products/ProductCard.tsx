import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import { HoneyProduct } from '../../data/types';
import { calculateDiscountPercent, formatCurrency } from '../../utils/formatters';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { SafeImage } from '../common/SafeImage';

interface ProductCardProps {
  product: HoneyProduct;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const saved = isWishlisted(product.id);
  const discountPct = calculateDiscountPercent(product.originalPrice, product.sellingPrice);
  const inStock = product.stock > 0 && product.status === 'Active';

  return (
    <article className="group bg-white dark:bg-[#152412] border border-[#2E5126]/10 dark:border-[#EEF4E9]/12 rounded-xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md">
      {/* 4:3 Image Frame */}
      <div className="relative aspect-[4/3] bg-[#F7F9F4] dark:bg-[#1D3119] overflow-hidden">
        <Link to={`/product/${product.slug}`} className="block w-full h-full">
          <SafeImage
            src={product.images[0]}
            alt={product.name}
            fallbackTitle={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
        </Link>

        {/* Wishlist Toggle Affordance */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
            saved
              ? 'bg-[#2E5126] text-[#E6A817]'
              : 'bg-white/90 text-[#2E5126] hover:bg-[#2E5126] hover:text-[#F7F9F4]'
          }`}
        >
          <Heart className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Card Body — Clean Unboxed Metadata */}
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 text-xs text-[#53654D] dark:text-[#B2C3AA] mb-1.5">
          <span className="truncate">{product.categoryName}</span>
          <span className="inline-flex items-center gap-1 shrink-0 font-mono-tabular text-[#2E5126] dark:text-[#EEF4E9]">
            <Star className="w-3.5 h-3.5 fill-[#E6A817] text-[#E6A817]" />
            {product.rating.toFixed(1)}
          </span>
        </div>

        <Link
          to={`/product/${product.slug}`}
          className="font-display text-xl font-semibold text-[#2E5126] dark:text-[#EEF4E9] hover:text-[#4A783D] dark:hover:text-[#8EC37D] transition-colors leading-snug mb-1.5"
        >
          {product.name}
        </Link>

        <p className="text-xs text-[#52664D] dark:text-[#A8BC9F] leading-relaxed line-clamp-2 mb-4">
          {product.shortDescription}
        </p>

        {/* Stock & Weight Metadata Line */}
        <div className="flex items-center gap-2 text-xs text-[#52664D] dark:text-[#A8BC9F] mb-3 mt-auto">
          <span>{product.weight}</span>
          <span aria-hidden="true">·</span>
          <span className={inStock ? 'text-[#4A783D] dark:text-[#8EC37D] font-medium' : 'text-red-600 font-medium'}>
            {inStock ? (product.stock <= 10 ? `Only ${product.stock} left` : 'In Stock') : 'Out of Stock'}
          </span>
          {discountPct > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#C58917] dark:text-[#D9A226] font-medium tabular-nums">Save {discountPct}%</span>
            </>
          )}
        </div>

        {/* Price Row */}
        <div className="flex items-baseline gap-2.5 mb-4">
          <span className="text-lg font-semibold text-[#2E5126] dark:text-[#EEF4E9] font-mono-tabular">
            {formatCurrency(product.sellingPrice)}
          </span>
          {product.originalPrice > product.sellingPrice && (
            <span className="text-xs text-[#52664D]/75 dark:text-[#A8BC9F]/60 line-through font-mono-tabular">
              {formatCurrency(product.originalPrice)}
            </span>
          )}
        </div>

        {/* Primary Actions */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={!inStock}
            onClick={() => addToCart(product.id, 1)}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-medium bg-[#2E5126] text-[#F6F8F3] hover:bg-[#3F6B35] dark:bg-[#4A783D] dark:text-[#F6F8F3] dark:hover:bg-[#5E944F] disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Add to Cart</span>
          </button>
          <Link
            to={`/product/${product.slug}`}
            className="inline-flex items-center justify-center px-3 py-2.5 rounded-lg text-xs font-medium border border-[#2E5126]/20 dark:border-[#EEF4E9]/20 text-[#2E5126] dark:text-[#EEF4E9] hover:border-[#2E5126] dark:hover:border-[#8EC37D] hover:bg-[#2E5126]/5 dark:hover:bg-[#EEF4E9]/5 transition-colors whitespace-nowrap"
          >
            View Details
          </Link>
        </div>
      </div>
    </article>
  );
};
