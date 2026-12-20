import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  CreditCard,
  Lock,
  Printer,
  ShieldCheck,
  Smartphone,
  Tag,
  Truck,
  X,
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useStoreData } from '../../context/StoreDataContext';
import { useToast } from '../../context/ToastContext';
import { orderService } from '../../services/orders/orderService';
import { razorpayService } from '../../services/payments/razorpayService';
import { formatCurrency } from '../../utils/formatters';
import { isValidEmail, isValidIndianMobile, isValidPincode } from '../../utils/validators';
import { EmptyState } from '../../components/common/EmptyState';
import { HoneyOrder } from '../../data/types';
import { BrandLogo } from '../../assets/logos/BrandLogo';

export const CheckoutPage: React.FC = () => {
  const {
    items,
    subtotal,
    couponCode,
    couponDiscount,
    deliveryCharge,
    grandTotal,
    applyCoupon,
    clearCoupon,
    clearCart,
  } = useCart();
  const { user, isAuthenticated, saveAddress } = useAuth();
  const { addOrder, settings } = useStoreData();
  const { showToast } = useToast();

  const defaultAddr = user?.addresses.find((a) => a.isDefault) || user?.addresses[0];

  const [form, setForm] = useState({
    fullName: defaultAddr?.fullName || user?.fullName || '',
    mobile: defaultAddr?.mobile || user?.mobile || '',
    email: user?.email || '',
    addressLine: defaultAddr?.addressLine || '',
    city: defaultAddr?.city || '',
    state: defaultAddr?.state || '',
    pincode: defaultAddr?.pincode || '',
  });
  const [saveNewAddr, setSaveNewAddr] = useState(false);
  const [giftNote, setGiftNote] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [codeInput, setCodeInput] = useState('');
  const [couponFeedback, setCouponFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const [paymentMethod, setPaymentMethod] = useState<'Razorpay' | 'Cash on Delivery'>('Razorpay');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [processing, setProcessing] = useState(false);

  // Online Payment Simulation Modal State
  const [gatewayModalOpen, setGatewayModalOpen] = useState(false);
  const [gatewayTab, setGatewayTab] = useState<'upi' | 'card' | 'netbanking'>('upi');
  const [upiId, setUpiId] = useState('customer@okaxis');
  const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242');
  const [cardExpiry, setCardExpiry] = useState('12/29');
  const [cardCvv, setCardCvv] = useState('789');
  const [bankName, setBankName] = useState('HDFC Bank');
  const [gatewayError, setGatewayError] = useState('');

  const [confirmedOrder, setConfirmedOrder] = useState<{
    order: HoneyOrder;
    paymentNote: string;
  } | null>(null);

  if (items.length === 0 && !confirmedOrder) {
    return (
      <div className="bg-[#F7F9F4] dark:bg-[#0E180C] min-h-[75vh] py-20 px-4 flex items-center justify-center">
        <EmptyState
          title="No Items Ready for Checkout"
          description="Add raw honey jars to your cart before proceeding to checkout."
          actionLabel="Shop Honey"
          actionTo="/shop"
        />
      </div>
    );
  }

  const applySavedAddress = (addrId: string) => {
    const picked = user?.addresses.find((a) => a.id === addrId);
    if (!picked) return;
    setForm((prev) => ({
      ...prev,
      fullName: picked.fullName,
      mobile: picked.mobile,
      addressLine: picked.addressLine,
      city: picked.city,
      state: picked.state,
      pincode: picked.pincode,
    }));
    setErrors({});
  };

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyCoupon(codeInput);
    setCouponFeedback({ ok: res.success, msg: res.message });
    if (res.success) setCodeInput('');
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (!form.fullName.trim()) next.fullName = 'Full name is required.';
    if (!isValidIndianMobile(form.mobile)) next.mobile = 'Enter a valid 10-digit Indian mobile number.';
    if (!isValidEmail(form.email)) next.email = 'Enter a valid email address.';
    if (form.addressLine.trim().length < 6) next.addressLine = 'Enter complete street address.';
    if (!form.city.trim()) next.city = 'City is required.';
    if (!form.state.trim()) next.state = 'State is required.';
    if (!isValidPincode(form.pincode)) next.pincode = 'Enter a valid 6-digit Indian pincode.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const finalizeOrder = async (onlineReferenceId?: string) => {
    setProcessing(true);
    try {
      const orderRecord = orderService.buildOrderRecord({
        userId: user?.id || 'guest',
        items: items.map(({ product, variantLabel, unitPrice, quantity }) => ({
          productId: product.id,
          productName: product.name,
          productImage: product.images[0],
          weight: variantLabel,
          quantity,
          unitPrice,
        })),
        subtotal,
        discount: couponDiscount,
        deliveryCharge,
        totalAmount: grandTotal,
        paymentMethod,
        paymentStatus: onlineReferenceId ? 'Paid' : 'Pending',
        paymentReferenceId: onlineReferenceId,
        giftNote: giftNote.trim() || undefined,
        gstNumber: gstNumber.trim().toUpperCase() || undefined,
        shippingAddress: { ...form },
      });

      let paymentNote =
        'Cash on Delivery selected. Pay via cash or UPI when your honey parcel arrives.';

      if (paymentMethod === 'Razorpay' && onlineReferenceId) {
        const session = await razorpayService.prepareCheckoutSession({
          orderId: orderRecord.id,
          amountInRupees: grandTotal,
          customerName: form.fullName,
          customerEmail: form.email,
          customerMobile: form.mobile,
        });
        paymentNote = `Online payment verified (${onlineReferenceId}). ${session.message}`;
      }

      if (isAuthenticated && saveNewAddr) {
        saveAddress({
          id: `addr-${Date.now()}`,
          label: 'Checkout Address',
          fullName: form.fullName,
          mobile: form.mobile,
          addressLine: form.addressLine,
          city: form.city,
          state: form.state,
          pincode: form.pincode,
          isDefault: user?.addresses.length === 0,
        });
      }

      addOrder(orderRecord);
      clearCart();
      setGatewayModalOpen(false);
      setConfirmedOrder({ order: orderRecord, paymentNote });
      showToast(`Order ${orderRecord.id} confirmed!`, 'success');
    } finally {
      setProcessing(false);
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    if (paymentMethod === 'Razorpay') {
      setGatewayError('');
      setGatewayModalOpen(true);
      return;
    }

    await finalizeOrder();
  };

  const handleConfirmOnlinePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setGatewayError('');

    if (gatewayTab === 'upi' && !/^[\w.-]+@[\w.-]+$/.test(upiId.trim())) {
      setGatewayError('Please enter a valid UPI ID (e.g. name@okaxis).');
      return;
    }
    if (gatewayTab === 'card') {
      const digits = cardNumber.replace(/\s+/g, '');
      if (digits.length < 12 || !/^\d+$/.test(digits)) {
        setGatewayError('Please enter a valid card number.');
        return;
      }
      if (!/^\d{2}\/\d{2}$/.test(cardExpiry.trim()) || cardCvv.trim().length < 3) {
        setGatewayError('Please enter valid expiry (MM/YY) and CVV.');
        return;
      }
    }

    const refId = `pay_TNS_${Math.random().toString(36).slice(2, 10).toUpperCase()}`;
    await finalizeOrder(refId);
  };

  if (confirmedOrder) {
    const { order, paymentNote } = confirmedOrder;
    return (
      <div className="bg-[#F7F9F4] dark:bg-[#0E180C] min-h-[75vh] py-12 px-4">
        <div className="max-w-2xl mx-auto bg-white dark:bg-[#152412] border border-[#2E5126]/12 dark:border-[#EEF4E9]/14 rounded-2xl p-6 sm:p-10 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#2E5126]/10 dark:border-[#EEF4E9]/12">
            <BrandLogo variant="auto" size="md" />
            <div className="sm:text-right text-xs text-[#53654D] dark:text-[#B2C3AA]">
              <p className="font-semibold text-[#2E5126] dark:text-[#EEF4E9]">{settings.brandName}</p>
              <p className="font-mono-tabular">Invoice / Order: {order.id}</p>
              <p className="font-mono-tabular">Tracking: {order.trackingNumber}</p>
            </div>
          </div>

          <div className="text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-[#4F773E]/15 text-[#4F773E] dark:text-[#86B86E] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <p className="text-xs font-semibold text-[#C58917]">
              {order.paymentStatus === 'Paid' ? 'Payment Verified & Order Confirmed' : 'Order Placed'}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#2E5126] dark:text-[#EEF4E9]">
              Thank You for Your Order
            </h1>
            <p className="text-xs text-[#53654D] dark:text-[#B2C3AA] leading-relaxed bg-[#F7F9F4] dark:bg-[#1D3119] p-3.5 rounded-xl">
              {paymentNote}
            </p>
          </div>

          {/* Printable Itemized Receipt */}
          <div className="border border-[#2E5126]/10 dark:border-[#EEF4E9]/12 rounded-xl overflow-hidden text-xs">
            <div className="bg-[#F7F9F4] dark:bg-[#1D3119] px-4 py-2.5 font-semibold flex justify-between">
              <span>Ordered Items</span>
              <span>Amount</span>
            </div>
            <div className="divide-y divide-[#2E5126]/8 dark:divide-[#EEF4E9]/10 px-4">
              {order.items.map((item, idx) => (
                <div key={`${item.productId}-${idx}`} className="py-2.5 flex justify-between gap-4">
                  <span>
                    {item.productName} ({item.weight}) × {item.quantity}
                  </span>
                  <span className="font-mono-tabular font-medium">
                    {formatCurrency(item.unitPrice * item.quantity)}
                  </span>
                </div>
              ))}
              {order.discount > 0 && (
                <div className="py-2 flex justify-between text-[#4F773E] dark:text-[#86B86E]">
                  <span>Discount Applied</span>
                  <span className="font-mono-tabular">−{formatCurrency(order.discount)}</span>
                </div>
              )}
              <div className="py-2 flex justify-between text-[#53654D] dark:text-[#B2C3AA]">
                <span>Shipping</span>
                <span className="font-mono-tabular">
                  {order.deliveryCharge === 0 ? 'Free' : formatCurrency(order.deliveryCharge)}
                </span>
              </div>
              <div className="py-3 flex justify-between text-sm font-semibold text-[#2E5126] dark:text-[#EEF4E9]">
                <span>Total ({order.paymentMethod})</span>
                <span className="font-mono-tabular">{formatCurrency(order.totalAmount)}</span>
              </div>
            </div>
          </div>

          <div className="text-xs text-[#53654D] dark:text-[#B2C3AA] flex flex-col sm:flex-row justify-between gap-3 pt-2">
            <div>
              <p className="font-semibold text-[#2E5126] dark:text-[#EEF4E9] mb-0.5">Shipping To:</p>
              <p>{order.shippingAddress.fullName}</p>
              <p>
                {order.shippingAddress.addressLine}, {order.shippingAddress.city},{' '}
                {order.shippingAddress.state} – {order.shippingAddress.pincode}
              </p>
            </div>
            {order.gstNumber && (
              <div className="sm:text-right">
                <p className="font-semibold text-[#2E5126] dark:text-[#EEF4E9]">Buyer GSTIN</p>
                <p className="font-mono-tabular">{order.gstNumber}</p>
              </div>
            )}
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2 no-print">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg text-xs font-medium border border-[#2E5126]/20 dark:border-[#EEF4E9]/20 text-[#2E5126] dark:text-[#EEF4E9] hover:border-[#C58917] transition-colors"
            >
              <Printer className="w-4 h-4" />
              <span>Print Invoice</span>
            </button>
            <Link
              to={`/track-order?id=${order.id}`}
              className="px-5 py-2.5 rounded-lg text-xs font-medium bg-[#2E5126] text-[#F7F9F4] hover:bg-[#C58917] transition-colors"
            >
              Track Order
            </Link>
            <Link
              to="/shop"
              className="px-5 py-2.5 rounded-lg text-xs font-medium border border-[#2E5126]/20 dark:border-[#EEF4E9]/20 text-[#2E5126] dark:text-[#EEF4E9] hover:bg-[#F7F9F4] dark:hover:bg-[#1D3119] transition-colors"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F7F9F4] dark:bg-[#0E180C] min-h-screen py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8 pb-6 border-b border-[#2E5126]/10 dark:border-[#EEF4E9]/12">
          <p className="text-xs font-semibold text-[#C58917] mb-1">Secure Checkout · {settings.brandName}</p>
          <h1 className="font-display text-4xl font-semibold text-[#2E5126] dark:text-[#EEF4E9]">
            Delivery &amp; Payment Details
          </h1>
        </div>

        <form onSubmit={handlePlaceOrder} noValidate className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Form */}
          <div className="lg:col-span-7 space-y-6">
            {/* Saved Address Picker */}
            {isAuthenticated && user && user.addresses.length > 0 && (
              <section className="bg-white dark:bg-[#152412] border border-[#2E5126]/10 dark:border-[#EEF4E9]/12 rounded-2xl p-5 space-y-3">
                <p className="text-xs font-semibold text-[#2E5126] dark:text-[#EEF4E9]">
                  Quick Fill From Saved Addresses
                </p>
                <div className="flex flex-wrap gap-2">
                  {user.addresses.map((addr) => (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => applySavedAddress(addr.id)}
                      className="px-3.5 py-2 rounded-lg text-xs font-medium border border-[#2E5126]/15 dark:border-[#EEF4E9]/15 bg-[#F7F9F4] dark:bg-[#1D3119] hover:border-[#C58917] transition-colors text-left"
                    >
                      <span className="font-semibold block">{addr.label}</span>
                      <span className="text-[11px] text-[#53654D] dark:text-[#B2C3AA]">
                        {addr.city} · {addr.pincode}
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* Customer & Delivery Section */}
            <section className="bg-white dark:bg-[#152412] border border-[#2E5126]/10 dark:border-[#EEF4E9]/12 rounded-2xl p-6 sm:p-8 space-y-5">
              <h2 className="font-display text-2xl font-semibold text-[#2E5126] dark:text-[#EEF4E9]">
                1. Customer &amp; Delivery Address
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="chk-name" className="block text-xs font-medium mb-1">
                    Full Name *
                  </label>
                  <input
                    id="chk-name"
                    type="text"
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 dark:border-[#EEF4E9]/20 bg-transparent text-sm focus:outline-none focus:border-[#C58917]"
                  />
                  {errors.fullName && <p className="text-xs text-red-600 mt-1">{errors.fullName}</p>}
                </div>

                <div>
                  <label htmlFor="chk-mobile" className="block text-xs font-medium mb-1">
                    Mobile Number *
                  </label>
                  <input
                    id="chk-mobile"
                    type="tel"
                    value={form.mobile}
                    onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                    placeholder="10-digit mobile"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 dark:border-[#EEF4E9]/20 bg-transparent text-sm focus:outline-none focus:border-[#C58917]"
                  />
                  {errors.mobile && <p className="text-xs text-red-600 mt-1">{errors.mobile}</p>}
                </div>
              </div>

              <div>
                <label htmlFor="chk-email" className="block text-xs font-medium mb-1">
                  Email Address *
                </label>
                <input
                  id="chk-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 dark:border-[#EEF4E9]/20 bg-transparent text-sm focus:outline-none focus:border-[#C58917]"
                />
                {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
              </div>

              <div>
                <label htmlFor="chk-address" className="block text-xs font-medium mb-1">
                  Delivery Address *
                </label>
                <textarea
                  id="chk-address"
                  rows={2}
                  value={form.addressLine}
                  onChange={(e) => setForm({ ...form, addressLine: e.target.value })}
                  placeholder="House / Flat No., Building, Street, Landmark"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 dark:border-[#EEF4E9]/20 bg-transparent text-sm focus:outline-none focus:border-[#C58917]"
                />
                {errors.addressLine && <p className="text-xs text-red-600 mt-1">{errors.addressLine}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="chk-city" className="block text-xs font-medium mb-1">
                    City *
                  </label>
                  <input
                    id="chk-city"
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 dark:border-[#EEF4E9]/20 bg-transparent text-sm focus:outline-none focus:border-[#C58917]"
                  />
                  {errors.city && <p className="text-xs text-red-600 mt-1">{errors.city}</p>}
                </div>

                <div>
                  <label htmlFor="chk-state" className="block text-xs font-medium mb-1">
                    State *
                  </label>
                  <input
                    id="chk-state"
                    type="text"
                    value={form.state}
                    onChange={(e) => setForm({ ...form, state: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 dark:border-[#EEF4E9]/20 bg-transparent text-sm focus:outline-none focus:border-[#C58917]"
                  />
                  {errors.state && <p className="text-xs text-red-600 mt-1">{errors.state}</p>}
                </div>

                <div>
                  <label htmlFor="chk-pincode" className="block text-xs font-medium mb-1">
                    Pincode *
                  </label>
                  <input
                    id="chk-pincode"
                    type="text"
                    maxLength={6}
                    value={form.pincode}
                    onChange={(e) => setForm({ ...form, pincode: e.target.value.replace(/\D/g, '') })}
                    placeholder="380054"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 dark:border-[#EEF4E9]/20 bg-transparent text-sm font-mono-tabular focus:outline-none focus:border-[#C58917]"
                  />
                  {errors.pincode && <p className="text-xs text-red-600 mt-1">{errors.pincode}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label htmlFor="chk-gift" className="block text-xs font-medium mb-1">
                    Gift Note (Optional)
                  </label>
                  <input
                    id="chk-gift"
                    type="text"
                    value={giftNote}
                    onChange={(e) => setGiftNote(e.target.value)}
                    placeholder="Message for recipient card..."
                    className="w-full px-3.5 py-2 rounded-lg border border-[#2E5126]/20 dark:border-[#EEF4E9]/20 bg-transparent text-xs focus:outline-none focus:border-[#C58917]"
                  />
                </div>
                <div>
                  <label htmlFor="chk-gst" className="block text-xs font-medium mb-1">
                    GSTIN for Business Invoice (Optional)
                  </label>
                  <input
                    id="chk-gst"
                    type="text"
                    maxLength={15}
                    value={gstNumber}
                    onChange={(e) => setGstNumber(e.target.value)}
                    placeholder="24ABCDE1234F1Z5"
                    className="w-full px-3.5 py-2 rounded-lg border border-[#2E5126]/20 dark:border-[#EEF4E9]/20 bg-transparent text-xs font-mono-tabular uppercase focus:outline-none focus:border-[#C58917]"
                  />
                </div>
              </div>

              {isAuthenticated && (
                <label className="inline-flex items-center gap-2 text-xs text-[#53654D] dark:text-[#B2C3AA] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={saveNewAddr}
                    onChange={(e) => setSaveNewAddr(e.target.checked)}
                    className="accent-[#2E5126]"
                  />
                  <span>Save this shipping address to my account</span>
                </label>
              )}
            </section>

            {/* Payment Method Section */}
            <section className="bg-white dark:bg-[#152412] border border-[#2E5126]/10 dark:border-[#EEF4E9]/12 rounded-2xl p-6 sm:p-8 space-y-4">
              <h2 className="font-display text-2xl font-semibold text-[#2E5126] dark:text-[#EEF4E9]">
                2. Payment Method
              </h2>

              <label
                className={`block p-4 rounded-xl border cursor-pointer transition-colors ${
                  paymentMethod === 'Razorpay'
                    ? 'border-[#C58917] bg-[#F7F9F4]/80 dark:bg-[#1D3119]'
                    : 'border-[#2E5126]/15 dark:border-[#EEF4E9]/15 hover:border-[#2E5126]/35'
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'Razorpay'}
                    onChange={() => setPaymentMethod('Razorpay')}
                    className="mt-1 accent-[#2E5126]"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold inline-flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-[#C58917]" />
                        <span>Pay Online via Razorpay (UPI, Cards, NetBanking)</span>
                      </span>
                      <span className="text-[11px] font-medium text-[#4F773E] dark:text-[#86B86E]">
                        Instant Confirmation
                      </span>
                    </div>
                    <p className="text-xs text-[#53654D] dark:text-[#B2C3AA] mt-1 leading-relaxed">
                      Complete your payment interactively with UPI, Credit/Debit Card, or NetBanking in preview mode. Ready for live Phase 4 Express verification.
                    </p>
                  </div>
                </div>
              </label>

              <label
                className={`block p-4 rounded-xl border cursor-pointer transition-colors ${
                  paymentMethod === 'Cash on Delivery'
                    ? 'border-[#C58917] bg-[#F7F9F4]/80 dark:bg-[#1D3119]'
                    : 'border-[#2E5126]/15 dark:border-[#EEF4E9]/15 hover:border-[#2E5126]/35'
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'Cash on Delivery'}
                    onChange={() => setPaymentMethod('Cash on Delivery')}
                    className="mt-1 accent-[#2E5126]"
                  />
                  <div>
                    <span className="text-sm font-semibold inline-flex items-center gap-2">
                      <Truck className="w-4 h-4 text-[#C58917]" />
                      <span>Cash on Delivery (COD)</span>
                    </span>
                    <p className="text-xs text-[#53654D] dark:text-[#B2C3AA] mt-1">
                      Pay via cash or UPI QR at your doorstep when your glass-cushioned parcel arrives.
                    </p>
                  </div>
                </div>
              </label>
            </section>
          </div>

          {/* Right Order Summary */}
          <aside className="lg:col-span-5 bg-white dark:bg-[#152412] border border-[#2E5126]/10 dark:border-[#EEF4E9]/12 rounded-2xl p-6 sm:p-7 space-y-5 lg:sticky lg:top-24">
            <h2 className="font-display text-2xl font-semibold text-[#2E5126] dark:text-[#EEF4E9]">
              Order Summary
            </h2>

            <ul className="divide-y divide-[#2E5126]/8 dark:divide-[#EEF4E9]/10 max-h-64 overflow-y-auto pr-1">
              {items.map(({ itemKey, product, variantLabel, quantity, lineSubtotal }) => (
                <li key={itemKey} className="py-3 flex justify-between gap-4 text-sm">
                  <div className="min-w-0">
                    <p className="font-medium truncate">{product.name}</p>
                    <p className="text-xs text-[#53654D] dark:text-[#B2C3AA]">
                      {variantLabel} × {quantity}
                    </p>
                  </div>
                  <span className="font-mono-tabular font-medium shrink-0">
                    {formatCurrency(lineSubtotal)}
                  </span>
                </li>
              ))}
            </ul>

            {/* Inline Promo Code Box */}
            <div className="pt-3 border-t border-[#2E5126]/10 dark:border-[#EEF4E9]/10 space-y-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                  placeholder="Promo code (HONEY10 / NATURAL15)"
                  className="flex-1 px-3 py-2 rounded-lg border border-[#2E5126]/20 dark:border-[#EEF4E9]/20 bg-transparent text-xs font-mono-tabular uppercase focus:outline-none focus:border-[#C58917]"
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="px-4 py-2 rounded-lg text-xs font-medium bg-[#EDF2E8] dark:bg-[#1D3119] text-[#2E5126] dark:text-[#EEF4E9] hover:bg-[#2E5126] hover:text-white transition-colors"
                >
                  Apply
                </button>
              </div>
              {couponFeedback && (
                <p className={`text-[11px] ${couponFeedback.ok ? 'text-[#4F773E] dark:text-[#86B86E]' : 'text-red-600'}`}>
                  {couponFeedback.msg}
                </p>
              )}
              {couponCode && (
                <div className="flex items-center justify-between text-xs text-[#4F773E] dark:text-[#86B86E]">
                  <span className="inline-flex items-center gap-1 font-medium">
                    <Tag className="w-3.5 h-3.5" />
                    Code {couponCode} applied
                  </span>
                  <button type="button" onClick={clearCoupon} className="underline text-[11px]">
                    Remove
                  </button>
                </div>
              )}
            </div>

            <dl className="space-y-2.5 text-sm pt-4 border-t border-[#2E5126]/10 dark:border-[#EEF4E9]/10">
              <div className="flex justify-between">
                <dt className="text-[#53654D] dark:text-[#B2C3AA]">Subtotal</dt>
                <dd className="font-mono-tabular">{formatCurrency(subtotal)}</dd>
              </div>
              {couponDiscount > 0 && (
                <div className="flex justify-between text-[#4F773E] dark:text-[#86B86E]">
                  <dt>Discount ({couponCode})</dt>
                  <dd className="font-mono-tabular">−{formatCurrency(couponDiscount)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-[#53654D] dark:text-[#B2C3AA]">Delivery Charges</dt>
                <dd className="font-mono-tabular">
                  {deliveryCharge === 0 ? 'Free' : formatCurrency(deliveryCharge)}
                </dd>
              </div>
              <div className="flex justify-between pt-3 border-t border-[#2E5126]/10 dark:border-[#EEF4E9]/10 text-base font-semibold">
                <dt>Grand Total</dt>
                <dd className="font-mono-tabular">{formatCurrency(grandTotal)}</dd>
              </div>
            </dl>

            <button
              type="submit"
              disabled={processing}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-lg text-sm font-medium bg-[#2E5126] text-[#F6F8F3] hover:bg-[#3F6B35] dark:bg-[#4A783D] dark:text-[#F6F8F3] dark:hover:bg-[#5E944F] disabled:opacity-60 transition-colors"
            >
              <Lock className="w-4 h-4" />
              <span>
                {processing
                  ? 'Processing Order...'
                  : paymentMethod === 'Razorpay'
                  ? `Pay ${formatCurrency(grandTotal)} Online`
                  : `Place COD Order (${formatCurrency(grandTotal)})`}
              </span>
            </button>

            <div className="flex items-start gap-2 text-xs text-[#53654D] dark:text-[#B2C3AA]">
              <ShieldCheck className="w-4 h-4 text-[#4F773E] dark:text-[#86B86E] shrink-0 mt-0.5" />
              <span>
                By placing this order you acknowledge our{' '}
                <Link to="/no-return-policy" className="underline hover:text-[#2E5126] dark:hover:text-[#EEF4E9]">
                  No Return Policy
                </Link>{' '}
                for natural food jars.
              </span>
            </div>
          </aside>
        </form>
      </div>

      {/* Interactive Online Payment Gateway Modal (Preview Simulation) */}
      {gatewayModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-white dark:bg-[#152412] text-[#2E5126] dark:text-[#EEF4E9] rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-[#2E5126]/15">
            <div className="bg-[#1B3215] text-[#F7F9F4] px-6 py-4 flex items-center justify-between">
              <div>
                <p className="text-[11px] text-[#E6A817] font-medium">The Natural Store · Checkout</p>
                <p className="font-mono-tabular text-lg font-semibold">{formatCurrency(grandTotal)}</p>
              </div>
              <button
                type="button"
                onClick={() => setGatewayModalOpen(false)}
                aria-label="Close payment window"
                className="p-1.5 rounded-lg hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmOnlinePayment} className="p-6 space-y-5">
              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-lg bg-[#F7F9F4] dark:bg-[#0E180C]">
                {(
                  [
                    { key: 'upi', label: 'UPI / QR' },
                    { key: 'card', label: 'Card' },
                    { key: 'netbanking', label: 'NetBanking' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => {
                      setGatewayTab(t.key);
                      setGatewayError('');
                    }}
                    className={`py-2 rounded-md text-xs font-medium transition-colors ${
                      gatewayTab === t.key
                        ? 'bg-[#2E5126] text-[#F7F9F4]'
                        : 'text-[#53654D] dark:text-[#B2C3AA]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {gatewayTab === 'upi' && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs text-[#53654D] dark:text-[#B2C3AA]">
                    <Smartphone className="w-4 h-4 text-[#C58917]" />
                    <span>Google Pay, PhonePe, Paytm or BHIM UPI</span>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Enter UPI ID</label>
                    <input
                      type="text"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="yourname@okaxis"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 dark:border-[#EEF4E9]/20 bg-transparent text-sm font-mono-tabular"
                    />
                  </div>
                </div>
              )}

              {gatewayTab === 'card' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium mb-1">Card Number</label>
                    <input
                      type="text"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 dark:border-[#EEF4E9]/20 bg-transparent text-sm font-mono-tabular"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium mb-1">Expiry (MM/YY)</label>
                      <input
                        type="text"
                        maxLength={5}
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 dark:border-[#EEF4E9]/20 bg-transparent text-sm font-mono-tabular"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">CVV</label>
                      <input
                        type="password"
                        maxLength={4}
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 dark:border-[#EEF4E9]/20 bg-transparent text-sm font-mono-tabular"
                      />
                    </div>
                  </div>
                </div>
              )}

              {gatewayTab === 'netbanking' && (
                <div>
                  <label className="block text-xs font-medium mb-1">Select Bank</label>
                  <select
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 dark:border-[#EEF4E9]/20 bg-white dark:bg-[#0E180C] text-sm"
                  >
                    <option value="HDFC Bank">HDFC Bank</option>
                    <option value="ICICI Bank">ICICI Bank</option>
                    <option value="State Bank of India">State Bank of India</option>
                    <option value="Axis Bank">Axis Bank</option>
                    <option value="Kotak Mahindra Bank">Kotak Mahindra Bank</option>
                  </select>
                </div>
              )}

              {gatewayError && <p className="text-xs text-red-600">{gatewayError}</p>}

              <button
                type="submit"
                disabled={processing}
                className="w-full py-3 rounded-lg text-sm font-medium bg-[#2E5126] text-[#F6F8F3] hover:bg-[#3F6B35] dark:bg-[#4A783D] dark:text-[#F6F8F3] dark:hover:bg-[#5E944F] transition-colors"
              >
                {processing ? 'Verifying Payment...' : `Confirm & Pay ${formatCurrency(grandTotal)}`}
              </button>
              <p className="text-[11px] text-center text-[#53654D] dark:text-[#B2C3AA]">
                Preview simulation — live Razorpay keys connect via your Express backend in Phase 4.
              </p>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
