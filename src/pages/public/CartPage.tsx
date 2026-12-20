import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Minus, Plus, Tag, Trash2, Truck } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useStoreData } from '../../context/StoreDataContext';
import { formatCurrency } from '../../utils/formatters';
import { isValidPincode } from '../../utils/validators';
import { EmptyState } from '../../components/common/EmptyState';
import { SafeImage } from '../../components/common/SafeImage';

export const CartPage: React.FC = () => {
  const {
    items,
    subtotal,
    productSavings,
    couponCode,
    couponDiscount,
    deliveryCharge,
    grandTotal,
    updateQuantity,
    removeFromCart,
    applyCoupon,
    clearCoupon,
  } = useCart();
  const { settings } = useStoreData();

  const [codeInput, setCodeInput] = useState('');
  const [couponFeedback, setCouponFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [pincode, setPincode] = useState('');
  const [pincodeStatus, setPincodeStatus] = useState<string | null>(null);

  const remainingForFreeShipping = Math.max(settings.freeShippingThreshold - subtotal, 0);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyCoupon(codeInput);
    setCouponFeedback({ ok: res.success, msg: res.message });
    if (res.success) setCodeInput('');
  };

  const handlePincodeCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidPincode(pincode)) {
      setPincodeStatus('Please enter a valid 6-digit Indian pincode.');
      return;
    }
    const metroPrefixes = ['11', '40', '56', '60', '70', '50', '38', '41'];
    const isExpress = metroPrefixes.some((p) => pincode.startsWith(p));
    setPincodeStatus(
      isExpress
        ? `Serviceable (${pincode}): Express delivery in 2–4 business days · Cash on Delivery available.`
        : `Serviceable (${pincode}): Standard courier delivery in 4–6 business days · COD available.`
    );
  };

  if (items.length === 0) {
    return (
      <div className="bg-[#F7F9F4] dark:bg-[#0E180C] min-h-[75vh] py-20 px-4 flex items-center justify-center">
        <EmptyState
          title="Your Shopping Cart is Empty"
          description="Explore our nine single-origin honey harvests and add your favorite jars to begin."
          actionLabel="Browse Honey Collection"
          actionTo="/shop"
        />
      </div>
    );
  }

  return (
    <div className="bg-[#F7F9F4] dark:bg-[#0E180C] min-h-screen py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8 pb-6 border-b border-[#2E5126]/10 dark:border-[#EEF4E9]/12">
          <p className="text-xs font-semibold text-[#C58917] mb-1">The Natural Store Basket</p>
          <h1 className="font-display text-4xl font-semibold text-[#2E5126] dark:text-[#EEF4E9]">
            Shopping Cart
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Cart Items Table/List */}
          <div className="lg:col-span-8 space-y-4">
            {remainingForFreeShipping > 0 ? (
              <div className="bg-white dark:bg-[#152412] border border-[#2E5126]/10 dark:border-[#EEF4E9]/12 rounded-xl px-5 py-3.5 text-xs text-[#53654D] dark:text-[#B2C3AA] flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#C58917] shrink-0" />
                <span>
                  Add{' '}
                  <span className="font-mono-tabular font-semibold text-[#2E5126] dark:text-[#EEF4E9]">
                    {formatCurrency(remainingForFreeShipping)}
                  </span>{' '}
                  more to unlock complimentary India-wide shipping.
                </span>
              </div>
            ) : (
              <div className="bg-[#4F773E]/12 border border-[#4F773E]/25 rounded-xl px-5 py-3.5 text-xs text-[#2E5126] dark:text-[#EEF4E9] font-medium flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#4F773E] dark:text-[#86B86E] shrink-0" />
                <span>Complimentary protective glass-safe delivery unlocked on this order.</span>
              </div>
            )}

            <div className="bg-white dark:bg-[#152412] border border-[#2E5126]/10 dark:border-[#EEF4E9]/12 rounded-2xl divide-y divide-[#2E5126]/10 dark:divide-[#EEF4E9]/10">
              {items.map(({ itemKey, product, variantLabel, unitPrice, quantity, lineSubtotal }) => (
                <div
                  key={itemKey}
                  className="p-5 flex flex-col sm:flex-row gap-5 items-start sm:items-center"
                >
                  <Link
                    to={`/product/${product.slug}`}
                    className="w-24 h-20 rounded-lg overflow-hidden bg-[#F7F9F4] dark:bg-[#1D3119] shrink-0"
                  >
                    <SafeImage src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                  </Link>

                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-[#53654D] dark:text-[#B2C3AA]">{product.categoryName}</p>
                    <Link
                      to={`/product/${product.slug}`}
                      className="font-display text-xl font-semibold text-[#2E5126] dark:text-[#EEF4E9] hover:text-[#C58917] transition-colors"
                    >
                      {product.name}
                    </Link>
                    <p className="text-xs text-[#53654D] dark:text-[#B2C3AA] mt-0.5">
                      {variantLabel} · {formatCurrency(unitPrice)} each
                    </p>
                  </div>

                  <div className="flex items-center justify-between w-full sm:w-auto gap-5">
                    <div className="inline-flex items-center border border-[#2E5126]/20 dark:border-[#EEF4E9]/20 rounded-lg">
                      <button
                        type="button"
                        onClick={() => updateQuantity(itemKey, quantity - 1)}
                        aria-label={`Decrease ${product.name} quantity`}
                        className="w-9 h-9 inline-flex items-center justify-center text-[#2E5126] dark:text-[#EEF4E9] hover:bg-[#F7F9F4] dark:hover:bg-[#1D3119]"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-10 text-center text-sm font-mono-tabular font-semibold">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(itemKey, quantity + 1)}
                        aria-label={`Increase ${product.name} quantity`}
                        className="w-9 h-9 inline-flex items-center justify-center text-[#2E5126] dark:text-[#EEF4E9] hover:bg-[#F7F9F4] dark:hover:bg-[#1D3119]"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="text-right min-w-[82px]">
                      <p className="text-sm font-semibold font-mono-tabular text-[#2E5126] dark:text-[#EEF4E9]">
                        {formatCurrency(lineSubtotal)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromCart(itemKey)}
                      aria-label={`Remove ${product.name}`}
                      className="p-2 text-[#53654D] dark:text-[#B2C3AA] hover:text-red-700 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Pincode Serviceability Check */}
            <form
              onSubmit={handlePincodeCheck}
              className="bg-white dark:bg-[#152412] border border-[#2E5126]/10 dark:border-[#EEF4E9]/12 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2 text-xs font-medium text-[#2E5126] dark:text-[#EEF4E9]">
                <MapPin className="w-4 h-4 text-[#C58917] shrink-0" />
                <span>Check delivery date by Indian Pincode</span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                  placeholder="e.g. 380054"
                  className="w-32 px-3 py-2 rounded-lg border border-[#2E5126]/20 dark:border-[#EEF4E9]/20 bg-transparent text-xs font-mono-tabular focus:outline-none focus:border-[#C58917]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-xs font-medium bg-[#EDF2E8] dark:bg-[#1D3119] text-[#2E5126] dark:text-[#EEF4E9] hover:bg-[#2E5126] hover:text-white transition-colors"
                >
                  Check
                </button>
              </div>
            </form>
            {pincodeStatus && (
              <p className="text-xs text-[#4F773E] dark:text-[#86B86E] px-2">{pincodeStatus}</p>
            )}
          </div>

          {/* Order Summary Sidebar */}
          <aside className="lg:col-span-4 bg-white dark:bg-[#152412] border border-[#2E5126]/10 dark:border-[#EEF4E9]/12 rounded-2xl p-6 space-y-6 lg:sticky lg:top-24">
            <h2 className="font-display text-2xl font-semibold text-[#2E5126] dark:text-[#EEF4E9]">
              Order Summary
            </h2>

            {/* Promo Code Box */}
            <form onSubmit={handleApplyCoupon} className="space-y-2">
              <label htmlFor="coupon-input" className="block text-xs font-medium text-[#53654D] dark:text-[#B2C3AA]">
                Promo Code (Try HONEY10, PURE150, or NATURAL15)
              </label>
              <div className="flex gap-2">
                <input
                  id="coupon-input"
                  type="text"
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                  placeholder="Enter code"
                  className="flex-1 px-3 py-2 rounded-lg border border-[#2E5126]/20 dark:border-[#EEF4E9]/20 bg-transparent text-xs font-mono-tabular uppercase focus:outline-none focus:border-[#C58917]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-xs font-medium bg-[#F7F9F4] dark:bg-[#1D3119] border border-[#2E5126]/20 dark:border-[#EEF4E9]/20 text-[#2E5126] dark:text-[#EEF4E9] hover:bg-[#2E5126] hover:text-[#F7F9F4] transition-colors"
                >
                  Apply
                </button>
              </div>
              {couponFeedback && (
                <p className={`text-xs ${couponFeedback.ok ? 'text-[#4F773E] dark:text-[#86B86E]' : 'text-red-700'}`}>
                  {couponFeedback.msg}
                </p>
              )}
              {couponCode && (
                <div className="flex items-center justify-between text-xs text-[#4F773E] dark:text-[#86B86E] pt-1">
                  <span className="inline-flex items-center gap-1 font-medium">
                    <Tag className="w-3.5 h-3.5" />
                    Code {couponCode} active
                  </span>
                  <button
                    type="button"
                    onClick={clearCoupon}
                    className="text-[#53654D] dark:text-[#B2C3AA] hover:text-red-700 underline"
                  >
                    Remove
                  </button>
                </div>
              )}
            </form>

            {/* Totals Breakdown */}
            <dl className="space-y-3 text-sm pt-4 border-t border-[#2E5126]/10 dark:border-[#EEF4E9]/10">
              <div className="flex justify-between">
                <dt className="text-[#53654D] dark:text-[#B2C3AA]">Subtotal</dt>
                <dd className="font-mono-tabular font-medium text-[#2E5126] dark:text-[#EEF4E9]">{formatCurrency(subtotal)}</dd>
              </div>
              {productSavings > 0 && (
                <div className="flex justify-between text-[#4F773E] dark:text-[#86B86E]">
                  <dt>Catalog Savings</dt>
                  <dd className="font-mono-tabular">−{formatCurrency(productSavings)}</dd>
                </div>
              )}
              {couponDiscount > 0 && (
                <div className="flex justify-between text-[#4F773E] dark:text-[#86B86E]">
                  <dt>Coupon ({couponCode})</dt>
                  <dd className="font-mono-tabular">−{formatCurrency(couponDiscount)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-[#53654D] dark:text-[#B2C3AA]">Delivery Charges</dt>
                <dd className="font-mono-tabular text-[#2E5126] dark:text-[#EEF4E9]">
                  {deliveryCharge === 0 ? 'Free' : formatCurrency(deliveryCharge)}
                </dd>
              </div>
              <div className="flex justify-between pt-3 border-t border-[#2E5126]/10 dark:border-[#EEF4E9]/10 text-base font-semibold">
                <dt className="text-[#2E5126] dark:text-[#EEF4E9]">Grand Total</dt>
                <dd className="font-mono-tabular text-[#2E5126] dark:text-[#EEF4E9]">{formatCurrency(grandTotal)}</dd>
              </div>
            </dl>

            <Link
              to="/checkout"
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-lg text-sm font-medium bg-[#2E5126] text-[#F7F9F4] hover:bg-[#C58917] transition-colors"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              to="/shop"
              className="block text-center text-xs text-[#53654D] dark:text-[#B2C3AA] hover:text-[#2E5126] dark:hover:text-[#EEF4E9] transition-colors"
            >
              Continue Shopping
            </Link>
          </aside>
        </div>
      </div>
    </div>
  );
};
