import React, { useState } from 'react';
import { CheckCircle2, Package, Search, Truck } from 'lucide-react';
import { useStoreData } from '../../context/StoreDataContext';
import { HoneyOrder, OrderStatus } from '../../data/types';
import { formatCurrency, formatDate } from '../../utils/formatters';

const ORDER_STEPS: OrderStatus[] = [
  'Placed',
  'Confirmed',
  'Packed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
];

export const OrderTrackingPage: React.FC = () => {
  const { orders } = useStoreData();
  const [query, setQuery] = useState(orders[0]?.id || 'TNS-2026-8419');
  const [searchedOrder, setSearchedOrder] = useState<HoneyOrder | null>(orders[0] || null);
  const [notFound, setNotFound] = useState(false);

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = query.trim().toLowerCase();
    const match = orders.find(
      (o) =>
        o.id.toLowerCase() === cleaned ||
        o.trackingNumber.toLowerCase() === cleaned
    );
    if (match) {
      setSearchedOrder(match);
      setNotFound(false);
    } else {
      setSearchedOrder(null);
      setNotFound(true);
    }
  };

  const currentStepIndex = searchedOrder
    ? ORDER_STEPS.indexOf(searchedOrder.orderStatus)
    : -1;

  return (
    <div className="bg-[#F7F9F4] dark:bg-[#0E180C] min-h-screen py-14 lg:py-20 transition-colors">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <p className="text-xs font-semibold text-[#C58917] dark:text-[#E6A817] mb-2">Shipment Concierge</p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#2E5126] dark:text-[#EEF4E9] mb-3">
            Track Your Honey Order
          </h1>
          <p className="text-sm text-[#53654D] dark:text-[#A4B79D]">
            Enter your Order ID (for example <span className="font-mono-tabular text-[#2E5126] dark:text-[#EEF4E9]">TNS-2026-8419</span> or <span className="font-mono-tabular text-[#2E5126] dark:text-[#EEF4E9]">TNS-2026-8425</span>) to view live dispatch status.
          </p>
        </div>

        <form
          onSubmit={handleTrack}
          className="bg-white dark:bg-[#152412] border border-[#2E5126]/10 dark:border-[#EEF4E9]/12 rounded-xl p-4 flex flex-col sm:flex-row gap-3 mb-8"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#53654D] dark:text-[#A4B79D] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter Order ID or Tracking Number"
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#2E5126]/15 dark:border-[#EEF4E9]/15 bg-white dark:bg-[#1D3119] text-sm font-mono-tabular text-[#2E5126] dark:text-[#EEF4E9] focus:outline-none focus:border-[#C58917]"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-lg text-sm font-medium bg-[#2E5126] dark:bg-[#4A783D] text-[#F6F8F3] hover:bg-[#3F6B35] dark:hover:bg-[#5E944F] transition-colors whitespace-nowrap"
          >
            Track Shipment
          </button>
        </form>

        {notFound && (
          <div className="bg-white dark:bg-[#152412] border border-red-200 dark:border-red-500/30 rounded-xl p-6 text-center text-sm text-red-700 dark:text-red-300">
            No order matched “{query}”. Try one of the sample Order IDs: {orders.map((o) => o.id).join(', ')}.
          </div>
        )}

        {searchedOrder && (
          <div className="bg-white dark:bg-[#152412] border border-[#2E5126]/10 dark:border-[#EEF4E9]/12 rounded-2xl p-6 sm:p-8 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#2E5126]/10 dark:border-[#EEF4E9]/10">
              <div>
                <p className="text-xs text-[#53654D] dark:text-[#A4B79D]">Order ID</p>
                <h2 className="font-mono-tabular text-xl font-semibold text-[#2E5126] dark:text-[#EEF4E9]">
                  {searchedOrder.id}
                </h2>
                <p className="text-xs text-[#53654D] dark:text-[#A4B79D] mt-1">
                  Placed on {formatDate(searchedOrder.orderDate)} · Tracking:{' '}
                  <span className="font-mono-tabular text-[#2E5126] dark:text-[#EEF4E9]">{searchedOrder.trackingNumber}</span>
                </p>
              </div>
              <div className="sm:text-right">
                <p className="text-xs text-[#53654D] dark:text-[#A4B79D]">Current Status</p>
                <p className="text-base font-semibold text-[#4F773E] dark:text-[#8FB87E] mt-0.5">
                  {searchedOrder.orderStatus}
                </p>
                <p className="text-xs font-mono-tabular text-[#2E5126] dark:text-[#EEF4E9] mt-0.5">
                  Total: {formatCurrency(searchedOrder.totalAmount)} ({searchedOrder.paymentStatus})
                </p>
              </div>
            </div>

            {/* Horizontal Progress Stepper */}
            <div>
              <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
                {ORDER_STEPS.map((step, idx) => {
                  const completed = currentStepIndex >= idx && searchedOrder.orderStatus !== 'Cancelled';
                  return (
                    <div
                      key={step}
                      className={`p-3 rounded-lg border text-center ${
                        completed
                          ? 'border-[#4F773E]/40 bg-[#4F773E]/8 dark:bg-[#4F773E]/20 text-[#2E5126] dark:text-[#EEF4E9]'
                          : 'border-[#2E5126]/10 dark:border-[#EEF4E9]/10 bg-[#F7F9F4]/30 dark:bg-[#1D3119]/40 text-[#53654D]/70 dark:text-[#A4B79D]/70'
                      }`}
                    >
                      <CheckCircle2
                        className={`w-4 h-4 mx-auto mb-1.5 ${
                          completed ? 'text-[#4F773E] dark:text-[#8FB87E]' : 'text-[#2E5126]/25 dark:text-[#EEF4E9]/20'
                        }`}
                      />
                      <p className="text-[11px] font-medium leading-tight">{step}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Timeline Log */}
            <div>
              <h3 className="font-display text-2xl font-semibold text-[#2E5126] dark:text-[#EEF4E9] mb-4 flex items-center gap-2">
                <Truck className="w-5 h-5 text-[#C58917] dark:text-[#E6A817]" />
                <span>Shipment Activity</span>
              </h3>
              <ol className="space-y-4">
                {searchedOrder.timeline.map((ev, idx) => (
                  <li key={`${ev.status}-${idx}`} className="flex gap-4 pb-4 border-b border-[#2E5126]/8 dark:border-[#EEF4E9]/10 last:border-0">
                    <Package className="w-4 h-4 text-[#C58917] dark:text-[#E6A817] shrink-0 mt-1" />
                    <div>
                      <p className="text-sm font-semibold text-[#2E5126] dark:text-[#EEF4E9]">
                        {ev.status}{' '}
                        <span className="text-xs font-normal font-mono-tabular text-[#53654D] dark:text-[#A4B79D] ml-2">
                          {ev.timestamp}
                        </span>
                      </p>
                      <p className="text-xs text-[#53654D] dark:text-[#A4B79D] mt-0.5">{ev.note}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
