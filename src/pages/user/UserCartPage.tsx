import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Minus, Plus, Trash2 } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { formatCurrency } from '../../utils/formatters';
import { EmptyState } from '../../components/common/EmptyState';
import { SafeImage } from '../../components/common/SafeImage';

export const UserCartPage: React.FC = () => {
  const { items, subtotal, deliveryCharge, grandTotal, updateQuantity, removeFromCart } = useCart();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-[#C58917] mb-1">Active Basket</p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#2E5126] dark:text-[#EEF4E9]">
            My Cart
          </h1>
        </div>
        {items.length > 0 && (
          <Link
            to="/checkout"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-medium bg-[#2E5126] text-[#F7F9F4] hover:bg-[#C58917] transition-colors self-start"
          >
            <span>Proceed to Checkout ({formatCurrency(grandTotal)})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        )}
      </div>

      {items.length === 0 ? (
        <EmptyState
          title="Your Cart is Empty"
          description="Browse our nine artisanal honey collections to fill your basket."
          actionLabel="Shop Now"
          actionTo="/shop"
        />
      ) : (
        <div className="bg-white dark:bg-[#152412] border border-[#2E5126]/10 dark:border-[#EEF4E9]/12 rounded-xl divide-y divide-[#2E5126]/10 dark:divide-[#EEF4E9]/10">
          {items.map(({ itemKey, product, variantLabel, unitPrice, quantity, lineSubtotal }) => (
            <div key={itemKey} className="p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="w-20 h-16 rounded-lg overflow-hidden shrink-0">
                <SafeImage src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <Link
                  to={`/product/${product.slug}`}
                  className="font-display text-xl font-semibold text-[#2E5126] dark:text-[#EEF4E9] hover:text-[#C58917]"
                >
                  {product.name}
                </Link>
                <p className="text-xs text-[#53654D] dark:text-[#B2C3AA]">
                  {variantLabel} · {formatCurrency(unitPrice)} each
                </p>
              </div>
              <div className="flex items-center gap-4">
                <div className="inline-flex items-center border border-[#2E5126]/15 dark:border-[#EEF4E9]/20 rounded-lg">
                  <button
                    type="button"
                    onClick={() => updateQuantity(itemKey, quantity - 1)}
                    aria-label="Decrease quantity"
                    className="w-8 h-8 inline-flex items-center justify-center hover:bg-[#F7F9F4] dark:hover:bg-[#1D3119]"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-8 text-center text-xs font-mono-tabular font-semibold">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(itemKey, quantity + 1)}
                    aria-label="Increase quantity"
                    className="w-8 h-8 inline-flex items-center justify-center hover:bg-[#F7F9F4] dark:hover:bg-[#1D3119]"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
                <span className="font-mono-tabular text-sm font-semibold min-w-[74px] text-right">
                  {formatCurrency(lineSubtotal)}
                </span>
                <button
                  type="button"
                  onClick={() => removeFromCart(itemKey)}
                  aria-label="Remove item"
                  className="p-1.5 text-[#53654D] dark:text-[#B2C3AA] hover:text-red-700"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}

          <div className="p-5 bg-[#F7F9F4]/50 dark:bg-[#1D3119]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="text-xs text-[#53654D] dark:text-[#B2C3AA] space-y-1">
              <p>
                Subtotal: <span className="font-mono-tabular font-semibold text-[#2E5126] dark:text-[#EEF4E9]">{formatCurrency(subtotal)}</span> · Delivery:{' '}
                <span className="font-mono-tabular font-semibold text-[#2E5126] dark:text-[#EEF4E9]">
                  {deliveryCharge === 0 ? 'Free' : formatCurrency(deliveryCharge)}
                </span>
              </p>
              <p className="text-sm font-semibold text-[#2E5126] dark:text-[#EEF4E9] font-mono-tabular">
                Grand Total: {formatCurrency(grandTotal)}
              </p>
            </div>
            <div className="flex gap-3">
              <Link
                to="/cart"
                className="px-4 py-2 rounded-lg text-xs font-medium border border-[#2E5126]/20 dark:border-[#EEF4E9]/20 text-[#2E5126] dark:text-[#EEF4E9] hover:bg-white dark:hover:bg-[#152412]"
              >
                Apply Promo Code
              </Link>
              <Link
                to="/checkout"
                className="px-5 py-2 rounded-lg text-xs font-medium bg-[#2E5126] text-[#F7F9F4] hover:bg-[#C58917]"
              >
                Checkout Now
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
