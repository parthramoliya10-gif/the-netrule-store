import { HoneyOrder, OrderAddress, OrderItem, PaymentStatus } from '../../data/types';

export interface CreateOrderInput {
  userId: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  deliveryCharge: number;
  totalAmount: number;
  paymentMethod: 'Razorpay' | 'Cash on Delivery';
  paymentStatus?: PaymentStatus;
  paymentReferenceId?: string;
  giftNote?: string;
  gstNumber?: string;
  shippingAddress: OrderAddress;
}

/**
 * Order Service Adapter (Phase 1 Preview / Phase 2 Express + Supabase).
 */
export const orderService = {
  buildOrderRecord(input: CreateOrderInput): HoneyOrder {
    const orderNum = Math.floor(1000 + Math.random() * 9000);
    const now = new Date();
    const formattedTime = now.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const isPaidOnline = input.paymentMethod === 'Razorpay' && input.paymentStatus === 'Paid';

    return {
      id: `TNS-2026-${orderNum}`,
      userId: input.userId,
      customerName: input.shippingAddress.fullName,
      customerEmail: input.shippingAddress.email,
      customerMobile: input.shippingAddress.mobile,
      orderDate: now.toISOString(),
      items: input.items,
      subtotal: input.subtotal,
      discount: input.discount,
      deliveryCharge: input.deliveryCharge,
      totalAmount: input.totalAmount,
      paymentMethod: input.paymentMethod,
      paymentStatus: input.paymentStatus ?? (isPaidOnline ? 'Paid' : 'Pending'),
      orderStatus: isPaidOnline ? 'Confirmed' : 'Placed',
      shippingAddress: input.shippingAddress,
      trackingNumber: `TNS-TRK-${orderNum}`,
      paymentReferenceId: input.paymentReferenceId,
      giftNote: input.giftNote,
      gstNumber: input.gstNumber,
      timeline: [
        {
          status: 'Placed',
          timestamp: formattedTime,
          note:
            input.paymentMethod === 'Razorpay'
              ? `Online payment verified (${input.paymentReferenceId || 'Razorpay Preview'}).`
              : 'Cash on Delivery order placed and queued for dispatch confirmation.',
        },
        ...(isPaidOnline
          ? [
              {
                status: 'Confirmed' as const,
                timestamp: formattedTime,
                note: 'Order automatically confirmed at The Natural Store cellar for packing.',
              },
            ]
          : []),
      ],
    };
  },
};
