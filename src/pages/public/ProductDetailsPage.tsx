import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Heart,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from 'lucide-react';
import { useStoreData } from '../../context/StoreDataContext';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useWishlist } from '../../context/WishlistContext';
import { useToast } from '../../context/ToastContext';
import { calculateDiscountPercent, formatCurrency } from '../../utils/formatters';
import { isValidPincode } from '../../utils/validators';
import { ProductCard } from '../../components/products/ProductCard';
import { EmptyState } from '../../components/common/EmptyState';
import { SafeImage } from '../../components/common/SafeImage';

export const ProductDetailsPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { products, categories, reviews, settings, addReview } = useStoreData();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { showToast } = useToast();

  const product = products.find((p) => p.slug === slug);
  const [selectedImgIdx, setSelectedImgIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(1); // default to product's base weight
  const [pincode, setPincode] = useState('');
  const [pincodeNote, setPincodeNote] = useState<string | null>(null);

  // Customer review state
  const [reviewName, setReviewName] = useState(user?.fullName || '');
  const [reviewLocation, setReviewLocation] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  const sizeOptions = useMemo(() => {
    if (!product) return [];
    const baseLabel = product.weight;
    return [
      {
        label: '250g Tasting Jar',
        price: Math.max(Math.round((product.sellingPrice * 0.56) / 10) * 10, 290),
        originalPrice: Math.max(Math.round((product.originalPrice * 0.56) / 10) * 10, 350),
      },
      {
        label: baseLabel,
        price: product.sellingPrice,
        originalPrice: product.originalPrice,
      },
      {
        label: '1kg Family Apothecary',
        price: Math.round((product.sellingPrice * 1.82) / 10) * 10,
        originalPrice: Math.round((product.originalPrice * 1.85) / 10) * 10,
      },
    ];
  }, [product]);

  if (!product) {
    return (
      <div className="py-24 px-4 bg-[#F7F9F4] dark:bg-[#0E180C] min-h-[70vh] flex items-center justify-center">
        <EmptyState
          title="Honey Jar Not Found"
          description="This harvest batch may no longer be listed. Explore our current raw honey catalog."
          actionLabel="Back to Shop"
          actionTo="/shop"
        />
      </div>
    );
  }

  const activeVariant = sizeOptions[selectedVariantIdx] || sizeOptions[1];
  const category = categories.find((c) => c.id === product.categoryId);
  const saved = isWishlisted(product.id);
  const discountPct = calculateDiscountPercent(activeVariant.originalPrice, activeVariant.price);
  const inStock = product.stock > 0 && product.status === 'Active';

  const productReviews = reviews.filter(
    (r) => r.status === 'Approved' && r.productName.toLowerCase().includes(product.name.split(' ')[0].toLowerCase())
  );

  const relatedProducts = products
    .filter((p) => p.id !== product.id && p.status === 'Active')
    .sort((a, b) => Number(b.categoryId === product.categoryId) - Number(a.categoryId === product.categoryId))
    .slice(0, 3);

  const handleBuyNow = () => {
    if (!inStock) return;
    addToCart(product.id, quantity, {
      variantLabel: activeVariant.label,
      unitPrice: activeVariant.price,
      openDrawer: false,
    });
    navigate('/checkout');
  };

  const handlePincodeCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidPincode(pincode)) {
      setPincodeNote('Please enter a valid 6-digit Indian pincode.');
      return;
    }
    setPincodeNote(
      `Delivery available to ${pincode} in 2–5 business days · Cash on Delivery & free shipping above ${formatCurrency(settings.freeShippingThreshold)}.`
    );
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewName.trim() || reviewComment.trim().length < 10) {
      showToast('Please enter your name and at least 10 characters for your review.', 'error');
      return;
    }
    addReview({
      customerName: reviewName.trim(),
      location: reviewLocation.trim() || 'India',
      role: 'Verified Buyer',
      productName: product.name,
      rating: reviewRating,
      comment: reviewComment.trim(),
      status: 'Approved',
    });
    setReviewComment('');
    showToast('Thank you! Your review is now live.', 'success');
  };

  return (
    <div className="bg-[#F7F9F4] dark:bg-[#0E180C] min-h-screen py-10 lg:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-[#53654D] dark:text-[#B2C3AA] mb-8">
          <Link to="/shop" className="inline-flex items-center gap-1 hover:text-[#2E5126] dark:hover:text-[#EEF4E9]">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Shop</span>
          </Link>
          <span>/</span>
          {category && (
            <>
              <Link to={`/categories/${category.slug}`} className="hover:text-[#2E5126] dark:hover:text-[#EEF4E9]">
                {category.name}
              </Link>
              <span>/</span>
            </>
          )}
          <span className="text-[#2E5126] dark:text-[#EEF4E9] font-medium">{product.name}</span>
        </nav>

        {/* Contiguous Gallery + Purchase Module */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Sticky Image Gallery */}
          <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-4">
            <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-white dark:bg-[#152412] border border-[#2E5126]/10 dark:border-[#EEF4E9]/12">
              <SafeImage
                src={product.images[selectedImgIdx] || product.images[0]}
                alt={product.name}
                loading="eager"
                className="w-full h-full object-cover"
              />
            </div>

            {product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {product.images.map((img, idx) => (
                  <button
                    key={`${img}-${idx}`}
                    type="button"
                    onClick={() => setSelectedImgIdx(idx)}
                    aria-label={`View image ${idx + 1} of ${product.name}`}
                    className={`aspect-[4/3] rounded-lg overflow-hidden border-2 transition-colors ${
                      selectedImgIdx === idx
                        ? 'border-[#C58917]'
                        : 'border-transparent opacity-75 hover:opacity-100'
                    }`}
                  >
                    <SafeImage src={img} alt={`${product.name} view ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Purchase Module */}
          <div className="lg:col-span-6 bg-white dark:bg-[#152412] border border-[#2E5126]/10 dark:border-[#EEF4E9]/12 rounded-2xl p-6 sm:p-8 space-y-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#53654D] dark:text-[#B2C3AA] mb-2">
                <span>{product.categoryName}</span>
                <span>·</span>
                <span className="font-mono-tabular">{product.sku}</span>
                <span>·</span>
                <span className="inline-flex items-center gap-1 text-[#2E5126] dark:text-[#EEF4E9] font-mono-tabular">
                  <Star className="w-3.5 h-3.5 fill-[#E6A817] text-[#E6A817]" />
                  {product.rating.toFixed(1)} ({product.reviewCount + productReviews.length} reviews)
                </span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#2E5126] dark:text-[#EEF4E9] leading-tight">
                {product.name}
              </h1>
              <p className="text-sm text-[#53654D] dark:text-[#B2C3AA] mt-3 leading-relaxed">
                {product.description}
              </p>
            </div>

            {/* Pricing Block */}
            <div className="py-5 border-y border-[#2E5126]/10 dark:border-[#EEF4E9]/12">
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="text-3xl font-semibold text-[#2E5126] dark:text-[#EEF4E9] font-mono-tabular">
                  {formatCurrency(activeVariant.price)}
                </span>
                {activeVariant.originalPrice > activeVariant.price && (
                  <span className="text-base text-[#53654D]/70 dark:text-[#B2C3AA]/60 line-through font-mono-tabular">
                    {formatCurrency(activeVariant.originalPrice)}
                  </span>
                )}
                {discountPct > 0 && (
                  <span className="text-sm font-medium text-[#C58917] tabular-nums">
                    Save {discountPct}%
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs text-[#53654D] dark:text-[#B2C3AA] mt-2">
                <span>{activeVariant.label}</span>
                <span>·</span>
                <span className={inStock ? 'text-[#4F773E] dark:text-[#86B86E] font-medium' : 'text-red-600 font-medium'}>
                  {inStock ? `In Stock (${product.stock} jars available)` : 'Currently Out of Stock'}
                </span>
                <span>·</span>
                <span>{product.harvestBatch}</span>
              </div>
            </div>

            {/* Jar Pack Size Selector */}
            <div className="space-y-2">
              <p className="text-xs font-medium text-[#53654D] dark:text-[#B2C3AA]">Select Jar Size</p>
              <div className="grid grid-cols-3 gap-2.5">
                {sizeOptions.map((opt, idx) => {
                  const active = selectedVariantIdx === idx;
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => setSelectedVariantIdx(idx)}
                      className={`p-2.5 rounded-xl border text-left transition-colors ${
                        active
                          ? 'border-[#2E5126] dark:border-[#E6A817] bg-[#F7F9F4] dark:bg-[#1D3119]'
                          : 'border-[#2E5126]/15 dark:border-[#EEF4E9]/15 hover:border-[#C58917]'
                      }`}
                    >
                      <span className="block text-xs font-semibold">{opt.label}</span>
                      <span className="block text-[11px] font-mono-tabular text-[#53654D] dark:text-[#B2C3AA] mt-0.5">
                        {formatCurrency(opt.price)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tasting Notes */}
            <div className="bg-[#F7F9F4] dark:bg-[#1D3119] rounded-xl p-4">
              <p className="text-xs font-semibold text-[#C58917] mb-1">Tasting Notes</p>
              <p className="text-sm text-[#2E5126] dark:text-[#EEF4E9]">{product.tastingNotes}</p>
            </div>

            {/* Quantity + CTAs */}
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <span className="text-xs font-medium text-[#53654D] dark:text-[#B2C3AA]">Quantity</span>
                <div className="inline-flex items-center border border-[#2E5126]/20 dark:border-[#EEF4E9]/20 rounded-lg bg-[#F7F9F4]/40 dark:bg-[#0E180C]/40">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-10 h-10 inline-flex items-center justify-center hover:bg-[#2E5126]/6"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-12 text-center text-sm font-semibold font-mono-tabular">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(Math.max(product.stock, 1), q + 1))}
                    aria-label="Increase quantity"
                    className="w-10 h-10 inline-flex items-center justify-center hover:bg-[#2E5126]/6"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={!inStock}
                  onClick={() =>
                    addToCart(product.id, quantity, {
                      variantLabel: activeVariant.label,
                      unitPrice: activeVariant.price,
                    })
                  }
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg text-sm font-medium bg-[#2E5126] dark:bg-[#4A783D] text-[#F6F8F3] hover:bg-[#3F6B35] dark:hover:bg-[#5E944F] disabled:opacity-45 transition-colors"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Cart</span>
                </button>
                <button
                  type="button"
                  disabled={!inStock}
                  onClick={handleBuyNow}
                  className="inline-flex items-center justify-center px-6 py-3.5 rounded-lg text-sm font-medium border border-[#2E5126] dark:border-[#8EC37D] bg-[#EAF0E4] dark:bg-[#1C2F18] text-[#2E5126] dark:text-[#EEF4E9] hover:bg-[#2E5126] hover:text-[#F6F8F3] dark:hover:bg-[#4A783D] disabled:opacity-45 transition-colors"
                >
                  Buy Now
                </button>
              </div>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-medium border border-[#2E5126]/15 dark:border-[#EEF4E9]/20 hover:border-[#C58917] transition-colors"
              >
                <Heart className={`w-4 h-4 ${saved ? 'fill-[#C58917] text-[#C58917]' : ''}`} />
                <span>{saved ? 'Saved in Wishlist' : 'Add to Wishlist'}</span>
              </button>
            </div>

            {/* Pincode Delivery Checker */}
            <form
              onSubmit={handlePincodeCheck}
              className="pt-4 border-t border-[#2E5126]/10 dark:border-[#EEF4E9]/10 space-y-2"
            >
              <label htmlFor="pdp-pincode" className="flex items-center gap-1.5 text-xs font-medium text-[#53654D] dark:text-[#B2C3AA]">
                <MapPin className="w-3.5 h-3.5 text-[#C58917]" />
                <span>Estimate India Delivery</span>
              </label>
              <div className="flex gap-2">
                <input
                  id="pdp-pincode"
                  type="text"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                  placeholder="Enter 6-digit pincode"
                  className="flex-1 px-3 py-2 rounded-lg border border-[#2E5126]/20 dark:border-[#EEF4E9]/20 bg-transparent text-xs font-mono-tabular focus:outline-none focus:border-[#C58917]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-xs font-medium bg-[#EDF2E8] dark:bg-[#1D3119] text-[#2E5126] dark:text-[#EEF4E9] hover:bg-[#2E5126] hover:text-white transition-colors"
                >
                  Check
                </button>
              </div>
              {pincodeNote && (
                <p className="text-xs text-[#4F773E] dark:text-[#86B86E]">{pincodeNote}</p>
              )}
            </form>

            {/* Trust Assurances */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-[#2E5126]/10 dark:border-[#EEF4E9]/10 text-xs text-[#53654D] dark:text-[#B2C3AA]">
              <div className="flex items-start gap-2.5">
                <Truck className="w-4 h-4 text-[#4F773E] dark:text-[#86B86E] shrink-0 mt-0.5" />
                <span>
                  Free shipping on orders above {formatCurrency(settings.freeShippingThreshold)} across India.
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#4F773E] dark:text-[#86B86E] shrink-0 mt-0.5" />
                <span>Unheated, antibiotic-free raw honey packed in glass-safe wrap.</span>
              </div>
            </div>

            {/* Specifications Table */}
            <div className="pt-4 border-t border-[#2E5126]/10 dark:border-[#EEF4E9]/10">
              <h2 className="font-display text-2xl font-semibold text-[#2E5126] dark:text-[#EEF4E9] mb-4">
                Product Specifications
              </h2>
              <dl className="divide-y divide-[#2E5126]/8 dark:divide-[#EEF4E9]/10 text-sm">
                {product.specifications.map((spec) => (
                  <div key={spec.label} className="py-2.5 flex justify-between gap-4">
                    <dt className="text-[#53654D] dark:text-[#B2C3AA]">{spec.label}</dt>
                    <dd className="font-medium text-right">{spec.value}</dd>
                  </div>
                ))}
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#53654D] dark:text-[#B2C3AA]">Purity Verification</dt>
                  <dd className="text-[#4F773E] dark:text-[#86B86E] font-medium inline-flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" />
                    <span>100% Raw &amp; Traceable</span>
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>

        {/* Customer Reviews & Write Review */}
        <section className="mt-16 pt-12 border-t border-[#2E5126]/10 dark:border-[#EEF4E9]/12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-display text-3xl font-semibold text-[#2E5126] dark:text-[#EEF4E9]">
              Customer Reviews ({productReviews.length})
            </h2>
            {productReviews.length === 0 ? (
              <p className="text-sm text-[#53654D] dark:text-[#B2C3AA] bg-white dark:bg-[#152412] border border-[#2E5126]/10 dark:border-[#EEF4E9]/12 rounded-xl p-6">
                Be the first shopper to share your tasting notes on {product.name}.
              </p>
            ) : (
              <div className="space-y-4">
                {productReviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="bg-white dark:bg-[#152412] border border-[#2E5126]/10 dark:border-[#EEF4E9]/12 rounded-xl p-5 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-[#E6A817] text-[#E6A817]" />
                        ))}
                      </div>
                      <span className="text-xs font-mono-tabular text-[#53654D] dark:text-[#B2C3AA]">
                        {rev.date}
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed">“{rev.comment}”</p>
                    <p className="text-xs text-[#53654D] dark:text-[#B2C3AA]">
                      <strong className="text-[#2E5126] dark:text-[#EEF4E9]">{rev.customerName}</strong> · {rev.location}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <form
            onSubmit={handleReviewSubmit}
            className="lg:col-span-5 bg-white dark:bg-[#152412] border border-[#2E5126]/10 dark:border-[#EEF4E9]/12 rounded-2xl p-6 space-y-4"
          >
            <h3 className="font-display text-2xl font-semibold text-[#2E5126] dark:text-[#EEF4E9]">
              Write a Review
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">Your Name *</label>
                <input
                  required
                  type="text"
                  value={reviewName}
                  onChange={(e) => setReviewName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#2E5126]/20 dark:border-[#EEF4E9]/20 bg-transparent text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">City</label>
                <input
                  type="text"
                  value={reviewLocation}
                  onChange={(e) => setReviewLocation(e.target.value)}
                  placeholder="Ahmedabad, Mumbai..."
                  className="w-full px-3 py-2 rounded-lg border border-[#2E5126]/20 dark:border-[#EEF4E9]/20 bg-transparent text-xs"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Rating</label>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    aria-label={`Rate ${star} stars`}
                    className="p-1"
                  >
                    <Star
                      className={`w-5 h-5 ${
                        star <= reviewRating ? 'fill-[#E6A817] text-[#E6A817]' : 'text-[#53654D]/30'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Your Tasting Review *</label>
              <textarea
                required
                rows={3}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share aroma, texture, or how you serve this honey..."
                className="w-full px-3 py-2 rounded-lg border border-[#2E5126]/20 dark:border-[#EEF4E9]/20 bg-transparent text-xs"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg text-xs font-medium bg-[#2E5126] text-[#F7F9F4] hover:bg-[#C58917] transition-colors"
            >
              Submit Review
            </button>
          </form>
        </section>

        {/* Related Products */}
        <section className="mt-20 pt-14 border-t border-[#2E5126]/10 dark:border-[#EEF4E9]/12">
          <div className="flex items-end justify-between mb-8">
            <h2 className="font-display text-3xl font-semibold text-[#2E5126] dark:text-[#EEF4E9]">
              Related Honey Harvests
            </h2>
            <Link to="/shop" className="text-xs font-medium text-[#C58917] hover:text-[#2E5126] dark:hover:text-[#EEF4E9]">
              View All Products →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
