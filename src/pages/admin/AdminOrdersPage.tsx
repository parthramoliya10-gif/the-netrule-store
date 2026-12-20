import React, { useState } from 'react';
import { Eye, Search, X } from 'lucide-react';
import { useStoreData } from '../../context/StoreDataContext';
import { useToast } from '../../context/ToastContext';
import { HoneyOrder, OrderStatus, PaymentStatus } from '../../data/types';
import { formatCurrency, formatDate } from '../../utils/formatters';

const ORDER_STATUSES: OrderStatus[] = [
  'Placed',
  'Confirmed',
  'Packed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

const PAYMENT_STATUSES: PaymentStatus[] = ['Paid', 'Pending', 'Failed', 'Refunded'];

export const AdminOrdersPage: React.FC = () => {
  const { orders, updateOrderStatus } = useStoreData();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const selectedOrder: HoneyOrder | undefined = orders.find((o) => o.id === selectedOrderId);

  const filtered = orders.filter((o) => {
    const q = search.toLowerCase();
    const matchesQ =
      o.id.toLowerCase().includes(q) ||
      o.customerName.toLowerCase().includes(q) ||
      o.customerEmail.toLowerCase().includes(q);
    const matchesStatus = statusFilter === 'all' || o.orderStatus === statusFilter;
    return matchesQ && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold text-[#C58917] mb-1">Fulfillment &amp; Dispatch</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#2E5126]">
          Order Management ({orders.length})
        </h1>
      </div>

      <div className="bg-white border border-[#2E5126]/10 rounded-xl p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#53654D] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Order ID, customer name, or email..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#2E5126]/15 text-sm focus:outline-none focus:border-[#C58917]"
          />
        </div>
        <select
          aria-label="Filter orders by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-lg border border-[#2E5126]/15 text-xs font-medium bg-white"
        >
          <option value="all">All Order Statuses</option>
          {ORDER_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white border border-[#2E5126]/10 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F7F5F0] text-[#53654D] border-b border-[#2E5126]/10">
              <tr>
                <th className="px-5 py-3.5 font-medium">Order ID</th>
                <th className="px-5 py-3.5 font-medium">Date</th>
                <th className="px-5 py-3.5 font-medium">Customer</th>
                <th className="px-5 py-3.5 font-medium text-right">Amount</th>
                <th className="px-5 py-3.5 font-medium">Payment</th>
                <th className="px-5 py-3.5 font-medium">Order Status</th>
                <th className="px-5 py-3.5 font-medium text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2E5126]/8">
              {filtered.map((ord) => (
                <tr key={ord.id} className="hover:bg-[#F7F9F4]/40">
                  <td className="px-5 py-3.5 font-mono-tabular font-semibold text-[#2E5126]">
                    {ord.id}
                  </td>
                  <td className="px-5 py-3.5 font-mono-tabular text-[#53654D]">
                    {formatDate(ord.orderDate)}
                  </td>
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-[#2E5126]">{ord.customerName}</p>
                    <p className="text-[11px] text-[#53654D]">{ord.customerMobile}</p>
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono-tabular font-semibold">
                    {formatCurrency(ord.totalAmount)}
                  </td>
                  <td className="px-5 py-3.5">
                    <select
                      aria-label={`Payment status for ${ord.id}`}
                      value={ord.paymentStatus}
                      onChange={(e) => {
                        updateOrderStatus(ord.id, ord.orderStatus, e.target.value as PaymentStatus);
                        showToast(`Updated payment status for ${ord.id}`, 'success');
                      }}
                      className="px-2 py-1 rounded border border-[#2E5126]/15 bg-white text-xs"
                    >
                      {PAYMENT_STATUSES.map((ps) => (
                        <option key={ps} value={ps}>
                          {ps}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-5 py-3.5">
                    <select
                      aria-label={`Order status for ${ord.id}`}
                      value={ord.orderStatus}
                      onChange={(e) => {
                        updateOrderStatus(ord.id, e.target.value as OrderStatus);
                        showToast(`Order ${ord.id} marked ${e.target.value}`, 'success');
                      }}
                      className="px-2 py-1 rounded border border-[#2E5126]/15 bg-white text-xs font-medium text-[#2E5126]"
                    >
                      {ORDER_STATUSES.map((os) => (
                        <option key={os} value={os}>
                          {os}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedOrderId(ord.id)}
                      className="inline-flex items-center gap-1 text-[#C58917] hover:text-[#2E5126] font-medium"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Inspect</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Inspection Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#2E5126]/10">
              <div>
                <p className="text-xs text-[#53654D]">Order Inspection</p>
                <h2 className="font-mono-tabular text-xl font-semibold text-[#2E5126]">
                  {selectedOrder.id}
                </h2>
              </div>
              <button type="button" onClick={() => setSelectedOrderId(null)} className="p-1.5">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-[#F7F9F4]/60 p-4 rounded-xl">
              <div>
                <p className="font-semibold text-[#2E5126] mb-1">Customer Info</p>
                <p>{selectedOrder.customerName}</p>
                <p className="text-[#53654D]">{selectedOrder.customerEmail}</p>
                <p className="font-mono-tabular text-[#53654D]">+91 {selectedOrder.customerMobile}</p>
                {selectedOrder.gstNumber && (
                  <p className="font-mono-tabular text-[#2E5126] mt-1">
                    GSTIN: {selectedOrder.gstNumber}
                  </p>
                )}
              </div>
              <div>
                <p className="font-semibold text-[#2E5126] mb-1">Delivery Address</p>
                <p>{selectedOrder.shippingAddress.addressLine}</p>
                <p className="text-[#53654D]">
                  {selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.state} –{' '}
                  {selectedOrder.shippingAddress.pincode}
                </p>
                {selectedOrder.paymentReferenceId && (
                  <p className="font-mono-tabular text-[#4F773E] mt-1">
                    Txn Ref: {selectedOrder.paymentReferenceId}
                  </p>
                )}
              </div>
            </div>

            {selectedOrder.giftNote && (
              <div className="text-xs bg-[#E6A817]/10 border border-[#E6A817]/30 rounded-lg p-3 text-[#2E5126]">
                <span className="font-semibold">Gift Note:</span> {selectedOrder.giftNote}
              </div>
            )}

            <div>
              <h3 className="text-xs font-semibold text-[#2E5126] mb-2">Ordered Items</h3>
              <ul className="divide-y divide-[#2E5126]/8 text-xs">
                {selectedOrder.items.map((item) => (
                  <li key={`${item.productId}-${item.weight}`} className="py-2 flex justify-between">
                    <span>
                      {item.productName} ({item.weight}) × {item.quantity}
                    </span>
                    <span className="font-mono-tabular font-semibold">
                      {formatCurrency(item.unitPrice * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="pt-2 mt-2 border-t border-[#2E5126]/10 flex justify-between text-sm font-semibold">
                <span>Grand Total ({selectedOrder.paymentMethod})</span>
                <span className="font-mono-tabular">
                  {formatCurrency(selectedOrder.totalAmount)}
                </span>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[#2E5126] mb-2">Order History Timeline</h3>
              <ul className="space-y-2 text-xs text-[#53654D]">
                {selectedOrder.timeline.map((t, i) => (
                  <li key={`${t.status}-${i}`}>
                    <strong className="text-[#2E5126]">{t.status}</strong> ({t.timestamp}) — {t.note}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
