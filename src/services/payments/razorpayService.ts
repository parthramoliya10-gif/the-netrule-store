/**
 * Dedicated Razorpay Payment Gateway Service (Prepared for Phase 2 Integration).
 *
 * SECURITY ARCHITECTURE:
 * - Only VITE_RAZORPAY_KEY_ID (public key) may ever exist in frontend env vars.
 * - RAZORPAY_KEY_SECRET must NEVER be placed in frontend code.
 * - Order creation (`POST /api/v1/payments/razorpay/create-order`) and HMAC
 *   signature verification (`POST /api/v1/payments/razorpay/verify`) must run
 *   exclusively on the Node.js + Express backend.
 */

export interface RazorpayCheckoutPayload {
  orderId: string;
  amountInRupees: number;
  customerName: string;
  customerEmail: string;
  customerMobile: string;
}

export interface RazorpayPreparedSession {
  mode: 'frontend-preview';
  keyIdPlaceholder: string;
  amountInPaise: number;
  currency: 'INR';
  referenceOrderId: string;
  message: string;
}

export const razorpayService = {
  getPublicKeyId(): string {
    return import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_placeholder_key_id';
  },

  async prepareCheckoutSession(
    payload: RazorpayCheckoutPayload
  ): Promise<RazorpayPreparedSession> {
    await new Promise((resolve) => setTimeout(resolve, 400));

    return {
      mode: 'frontend-preview',
      keyIdPlaceholder: this.getPublicKeyId(),
      amountInPaise: Math.round(payload.amountInRupees * 100),
      currency: 'INR',
      referenceOrderId: payload.orderId,
      message:
        'Razorpay checkout interface verified in frontend preview mode. Live payment capture will activate once connected to your Express backend and verified Razorpay keys.',
    };
  },
};
