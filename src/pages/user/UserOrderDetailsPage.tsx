import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, MapPin, Package, Printer, RefreshCw, XCircle } from 'lucide-react';
import { useStoreData } from '../../context/StoreDataContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { SafeImage } from '../../components/common/SafeImage';
import { EmptyState } from '../../components/common/EmptyState';

export const UserOrderDetailsPage: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const { orders, cancelOrder } = useStoreData();
  const { addToCart } = useCart();
  const { showToast } = useToast();

  const order = orders.find((o) => o.id === orderId);

  if (!order) {
    return (
      <EmptyState
        title="Order Not Found"
        description="We could not locate this order ID in your history."
        actionLabel="Back to My Orders"
        actionTo="/account/orders"
      />
    );
  }

  const canCancel = order.orderStatus === 'Placed' || order.orderStatus === 'Confirmed';

  const handleReorder = () => {
    for (const item of order.items) {
      addToCart(item.productId, item.quantity, {
        variantLabel: item.weight,
        unitPrice: item.unitPrice,
        openDrawer: true,
      });
    }
    showToast(`Added items from ${order.id} to your bag`, 'success');
  };

  const handleCancelOrder = () => {
    cancelOrder(order.id, 'Cancelled by customer from account order details.');
    showToast(`Order ${order.id} cancelled and stock restored`, 'info');
  };

  return (
    <div className="space-y-6">
      <Link
        to="/account/orders"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#53654D] dark:text-[#B2C3AA] hover:text-[#2E5126] dark:hover:text-[#EEF4E9] no-print"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to My Orders</span>
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#C58917] mb-1">Order Details</p>
          <h1 className="font-mono-tabular text-2xl sm:text-3xl font-semibold text-[#2E5126] dark:text-[#EEF4E9]">
            {order.id}
          </h1>
          <p className="text-xs text-[#53654D] dark:text-[#B2C3AA] mt-1">
            Placed on {formatDate(order.orderDate)} · {order.paymentMethod} ({order.paymentStatus})
            {order.paymentReferenceId ? ` · Ref: ${order.paymentReferenceId}` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 no-print">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-[#2E5126]/20 dark:border-[#EEF4E9]/20 hover:border-[#C58917] transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Invoice</span>
          </button>
          <button
            type="button"
            onClick={handleReorder}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-[#2E5126] text-[#F7F9F4] hover:bg-[#C58917] transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Buy Again</span>
          </button>
          {canCancel && (
            <button
              type="button"
              onClick={handleCancelOrder}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-red-300 text-red-700 hover:bg-red-50 transition-colors"
            >
              <XCircle className="w-3.5 h-3.5" />
              <span>Cancel Order</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-6">
          {/* Items */}
          <section className="bg-white dark:bg-[#152412] border border-[#2E5126]/10 dark:border-[#EEF4E9]/12 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-2xl font-semibold text-[#2E5126] dark:text-[#EEF4E9]">
                Items Ordered
              </h2>
              <span className="text-xs font-semibold text-[#4F773E] dark:text-[#86B86E]">
                {order.orderStatus} · {order.trackingNumber}
              </span>
            </div>
            <div className="divide-y divide-[#2E5126]/10 dark:divide-[#EEF4E9]/10">
              {order.items.map((item, idx) => (
                <div key={`${item.productId}-${idx}`} className="py-4 flex items-center gap-4">
                  <div className="w-16 h-14 rounded-lg overflow-hidden shrink-0">
                    <SafeImage src={item.productImage} alt={item.productName} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{item.productName}</p>
                    <p className="text-xs text-[#53654D] dark:text-[#B2C3AA]">
                      {item.weight} · Qty {item.quantity} × {formatCurrency(item.unitPrice)}
                    </p>
                  </div>
                  <p className="font-mono-tabular text-sm font-semibold">
                    {formatCurrency(item.unitPrice * item.quantity)}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Timeline */}
          <section className="bg-white dark:bg-[#152412] border border-[#2E5126]/10 dark:border-[#EEF4E9]/12 rounded-xl p-6">
            <h2 className="font-display text-2xl font-semibold text-[#2E5126] dark:text-[#EEF4E9] mb-4">
              Order Timeline
            </h2>
            <ol className="space-y-4">
              {order.timeline.map((event, i) => (
                <li key={`${event.status}-${i}`} className="flex gap-3">
                  <Package className="w-4 h-4 text-[#C58917] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold">
                      {event.status}{' '}
                      <span className="text-xs font-normal font-mono-tabular text-[#53654D] dark:text-[#B2C3AA] ml-2">
                        {event.timestamp}
                      </span>
                    </p>
                    <p className="text-xs text-[#53654D] dark:text-[#B2C3AA] mt-0.5">{event.note}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>

        {/* Summary & Shipping Address */}
        <div className="lg:col-span-4 space-y-6">
          <section className="bg-white dark:bg-[#152412] border border-[#2E5126]/10 dark:border-[#EEF4E9]/12 rounded-xl p-6 space-y-3 text-sm">
            <h2 className="font-display text-2xl font-semibold text-[#2E5126] dark:text-[#EEF4E9]">
              Payment Summary
            </h2>
            <div className="flex justify-between">
              <span className="text-[#53654D] dark:text-[#B2C3AA]">Subtotal</span>
              <span className="font-mono-tabular">{formatCurrency(order.subtotal)}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-[#4F773E] dark:text-[#86B86E]">
                <span>Discount</span>
                <span className="font-mono-tabular">−{formatCurrency(order.discount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[#53654D] dark:text-[#B2C3AA]">Delivery</span>
              <span className="font-mono-tabular">
                {order.deliveryCharge === 0 ? 'Free' : formatCurrency(order.deliveryCharge)}
              </span>
            </div>
            <div className="flex justify-between pt-3 border-t border-[#2E5126]/10 dark:border-[#EEF4E9]/10 font-semibold text-base">
              <span>Total</span>
              <span className="font-mono-tabular">{formatCurrency(order.totalAmount)}</span>
            </div>
          </section>

          <section className="bg-white dark:bg-[#152412] border border-[#2E5126]/10 dark:border-[#EEF4E9]/12 rounded-xl p-6 space-y-2 text-xs text-[#53654D] dark:text-[#B2C3AA]">
            <h2 className="font-display text-xl font-semibold text-[#2E5126] dark:text-[#EEF4E9] flex items-center gap-2 mb-2">
              <MapPin className="w-4 h-4 text-[#C58917]" />
              <span>Delivery Address</span>
            </h2>
            <p className="font-medium text-sm text-[#2E5126] dark:text-[#EEF4E9]">{order.shippingAddress.fullName}</p>
            <p>{order.shippingAddress.addressLine}</p>
            <p>
              {order.shippingAddress.city}, {order.shippingAddress.state} –{' '}
              <span className="font-mono-tabular">{order.shippingAddress.pincode}</span>
            </p>
            <p className="font-mono-tabular pt-1">Mobile: +91 {order.shippingAddress.mobile}</p>
          </section>
        </div>
      </div>
    </div>
  );
};
