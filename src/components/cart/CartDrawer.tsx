import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2, Truck, X } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useStoreData } from '../../context/StoreDataContext';
import { formatCurrency } from '../../utils/formatters';
import { SafeImage } from '../common/SafeImage';

export const CartDrawer: React.FC = () => {
  const {
    items,
    totalCount,
    subtotal,
    couponCode,
    couponDiscount,
    deliveryCharge,
    grandTotal,
    drawerOpen,
    closeDrawer,
    updateQuantity,
    removeFromCart,
    applyCoupon,
    clearCoupon,
  } = useCart();
  const { settings } = useStoreData();

  const [codeInput, setCodeInput] = useState('');
  const [couponFeedback, setCouponFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  if (!drawerOpen) return null;

  const remainingForFreeShipping = Math.max(settings.freeShippingThreshold - subtotal, 0);
  const freeShippingProgress = Math.min(
    Math.round((subtotal / Math.max(settings.freeShippingThreshold, 1)) * 100),
    100
  );

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyCoupon(codeInput);
    setCouponFeedback({ ok: res.success, msg: res.message });
    if (res.success) setCodeInput('');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end no-print" role="dialog" aria-modal="true" aria-label="Shopping Bag">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
        onClick={closeDrawer}
      />

      <aside className="relative z-10 w-full max-w-md bg-[#F7F9F4] dark:bg-[#0E180C] text-[#2E5126] dark:text-[#EEF4E9] h-full flex flex-col shadow-2xl border-l border-[#2E5126]/12 dark:border-[#EEF4E9]/14">
        {/* Drawer Header */}
        <div className="px-5 py-4 bg-white dark:bg-[#152412] border-b border-[#2E5126]/10 dark:border-[#EEF4E9]/12 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-4 h-4 text-[#C58917]" />
            <h2 className="font-display text-2xl font-semibold">
              Your Bag ({totalCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close shopping bag"
            className="p-2 rounded-lg text-[#53654D] dark:text-[#B2C3AA] hover:text-[#2E5126] dark:hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Progress */}
        {items.length > 0 && (
          <div className="px-5 py-3 bg-white dark:bg-[#142211] border-b border-[#2E5126]/10 dark:border-[#EEF4E9]/12">
            <div className="flex items-center gap-2 text-xs text-[#52664D] dark:text-[#A8BC9F] mb-2">
              <Truck className="w-3.5 h-3.5 text-[#4A783D] dark:text-[#8EC37D] shrink-0" />
              {remainingForFreeShipping > 0 ? (
                <span>
                  Add{' '}
                  <strong className="font-mono-tabular text-[#2E5126] dark:text-[#EEF4E9]">
                    {formatCurrency(remainingForFreeShipping)}
                  </strong>{' '}
                  more for free India-wide shipping
                </span>
              ) : (
                <span className="text-[#4A783D] dark:text-[#8EC37D] font-medium">
                  Complimentary glass-safe delivery unlocked!
                </span>
              )}
            </div>
            <div className="h-1.5 w-full rounded-full bg-[#2E5126]/10 dark:bg-[#EEF4E9]/10 overflow-hidden">
              <div
                className="h-full bg-[#2E5126] dark:bg-[#8EC37D] transition-all duration-300"
                style={{ width: `${freeShippingProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4">
              <ShoppingBag className="w-10 h-10 text-[#52664D]/40 mb-3" />
              <p className="font-display text-2xl font-semibold mb-1">Your bag is empty</p>
              <p className="text-xs text-[#52664D] dark:text-[#A8BC9F] mb-5 max-w-xs">
                Browse our nine single-origin raw honey collections to begin your tasting order.
              </p>
              <Link
                to="/shop"
                onClick={closeDrawer}
                className="px-5 py-2.5 rounded-lg text-xs font-medium bg-[#2E5126] dark:bg-[#4A783D] text-[#F6F8F3] hover:bg-[#3F6B35] dark:hover:bg-[#5E944F] transition-colors"
              >
                Explore Storefront
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.itemKey}
                className="bg-white dark:bg-[#142211] border border-[#2E5126]/10 dark:border-[#EEF4E9]/12 rounded-xl p-3.5 flex gap-3.5 items-center"
              >
                <Link
                  to={`/product/${item.product.slug}`}
                  onClick={closeDrawer}
                  className="w-16 h-16 rounded-lg overflow-hidden shrink-0 bg-[#F6F8F3] dark:bg-[#1C2F18]"
                >
                  <SafeImage
                    src={item.product.images[0]}
                    alt={item.product.name}
                    className="w-full h-full object-cover"
                  />
                </Link>

                <div className="flex-1 min-w-0">
                  <Link
                    to={`/product/${item.product.slug}`}
                    onClick={closeDrawer}
                    className="font-display text-lg font-semibold leading-tight block truncate hover:text-[#4A783D] dark:hover:text-[#8EC37D]"
                  >
                    {item.product.name}
                  </Link>
                  <p className="text-[11px] text-[#52664D] dark:text-[#A8BC9F]">
                    {item.variantLabel} · {formatCurrency(item.unitPrice)}
                  </p>

                  <div className="mt-2 flex items-center justify-between">
                    <div className="inline-flex items-center border border-[#2E5126]/20 dark:border-[#EEF4E9]/20 rounded-md">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.itemKey, item.quantity - 1)}
                        aria-label={`Decrease ${item.product.name} quantity`}
                        className="w-7 h-7 inline-flex items-center justify-center hover:bg-[#2E5126]/6"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-7 text-center text-xs font-mono-tabular font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.itemKey, item.quantity + 1)}
                        aria-label={`Increase ${item.product.name} quantity`}
                        className="w-7 h-7 inline-flex items-center justify-center hover:bg-[#2E5126]/6"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold font-mono-tabular">
                        {formatCurrency(item.lineSubtotal)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.itemKey)}
                        aria-label={`Remove ${item.product.name}`}
                        className="p-1 text-[#52664D] dark:text-[#A8BC9F] hover:text-red-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Summary & Checkout Footer */}
        {items.length > 0 && (
          <div className="p-5 bg-white dark:bg-[#142211] border-t border-[#2E5126]/12 dark:border-[#EEF4E9]/12 space-y-4">
            <form onSubmit={handleApplyCoupon} className="space-y-1.5">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                  placeholder="Promo code (HONEY10 / NATURAL15)"
                  className="flex-1 px-3 py-2 rounded-lg border border-[#2E5126]/20 dark:border-[#EEF4E9]/20 bg-transparent text-xs font-mono-tabular uppercase focus:outline-none focus:border-[#4A783D]"
                />
                <button
                  type="submit"
                  className="px-3.5 py-2 rounded-lg text-xs font-medium bg-[#EAF0E4] dark:bg-[#1C2F18] text-[#2E5126] dark:text-[#EEF4E9] hover:bg-[#2E5126] hover:text-white transition-colors"
                >
                  Apply
                </button>
              </div>
              {couponFeedback && (
                <p className={`text-[11px] ${couponFeedback.ok ? 'text-[#4A783D] dark:text-[#8EC37D]' : 'text-red-600'}`}>
                  {couponFeedback.msg}
                </p>
              )}
              {couponCode && (
                <div className="flex items-center justify-between text-xs text-[#4A783D] dark:text-[#8EC37D]">
                  <span className="inline-flex items-center gap-1 font-medium">
                    <Tag className="w-3 h-3" />
                    Code {couponCode} active (−{formatCurrency(couponDiscount)})
                  </span>
                  <button type="button" onClick={clearCoupon} className="underline text-[11px]">
                    Remove
                  </button>
                </div>
              )}
            </form>

            <dl className="space-y-1.5 text-xs">
              <div className="flex justify-between text-[#52664D] dark:text-[#A8BC9F]">
                <dt>Subtotal</dt>
                <dd className="font-mono-tabular">{formatCurrency(subtotal)}</dd>
              </div>
              <div className="flex justify-between text-[#52664D] dark:text-[#A8BC9F]">
                <dt>Shipping</dt>
                <dd className="font-mono-tabular">
                  {deliveryCharge === 0 ? 'Free' : formatCurrency(deliveryCharge)}
                </dd>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#2E5126]/10 dark:border-[#EEF4E9]/10 text-sm font-semibold">
                <dt>Total</dt>
                <dd className="font-mono-tabular">{formatCurrency(grandTotal)}</dd>
              </div>
            </dl>

            <div className="grid grid-cols-2 gap-2.5">
              <Link
                to="/cart"
                onClick={closeDrawer}
                className="inline-flex items-center justify-center py-2.5 px-4 rounded-lg text-xs font-medium border border-[#2E5126]/20 dark:border-[#EEF4E9]/20 hover:border-[#2E5126] dark:hover:border-[#8EC37D] transition-colors"
              >
                View Cart
              </Link>
              <Link
                to="/checkout"
                onClick={closeDrawer}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-lg text-xs font-medium bg-[#2E5126] dark:bg-[#4A783D] text-[#F6F8F3] hover:bg-[#3F6B35] dark:hover:bg-[#5E944F] transition-colors"
              >
                <span>Checkout</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
