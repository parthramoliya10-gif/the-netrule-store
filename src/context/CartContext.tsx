import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { CartItem, HoneyProduct } from '../data/types';
import { useStoreData } from './StoreDataContext';
import { useToast } from './ToastContext';

export interface HydratedCartItem {
  itemKey: string;
  product: HoneyProduct;
  variantLabel: string;
  unitPrice: number;
  quantity: number;
  lineSubtotal: number;
  lineSavings: number;
}

export interface AddToCartOptions {
  variantLabel?: string;
  unitPrice?: number;
  openDrawer?: boolean;
}

interface CartContextValue {
  items: HydratedCartItem[];
  totalCount: number;
  subtotal: number;
  productSavings: number;
  couponCode: string;
  couponDiscount: number;
  deliveryCharge: number;
  grandTotal: number;
  drawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addToCart: (productId: string, quantity?: number, options?: AddToCartOptions) => void;
  removeFromCart: (itemKey: string) => void;
  updateQuantity: (itemKey: string, quantity: number) => void;
  applyCoupon: (code: string) => { success: boolean; message: string };
  clearCoupon: () => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);
const CART_KEY = 'tns_cart_items_v1';

export function makeCartItemKey(productId: string, variantLabel?: string): string {
  return variantLabel ? `${productId}::${variantLabel}` : productId;
}

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { products, settings } = useStoreData();
  const { showToast } = useToast();

  const [rawItems, setRawItems] = useState<CartItem[]>(() => {
    try {
      const saved =
        window.localStorage.getItem(CART_KEY) || window.localStorage.getItem('aurelia_cart_items_v1');
      return saved ? (JSON.parse(saved) as CartItem[]) : [{ productId: 'prod-101', quantity: 1 }];
    } catch {
      return [{ productId: 'prod-101', quantity: 1 }];
    }
  });
  const [couponCode, setCouponCode] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_KEY, JSON.stringify(rawItems));
    } catch {
      // ignore
    }
  }, [rawItems]);

  const items = useMemo<HydratedCartItem[]>(() => {
    return rawItems
      .map((entry) => {
        const product = products.find((p) => p.id === entry.productId);
        if (!product) return null;
        const unitPrice = entry.unitPriceOverride ?? product.sellingPrice;
        const variantLabel = entry.variantLabel || product.weight;
        const baseOriginal =
          entry.unitPriceOverride && product.sellingPrice > 0
            ? Math.round((product.originalPrice / product.sellingPrice) * entry.unitPriceOverride)
            : product.originalPrice;

        return {
          itemKey: makeCartItemKey(entry.productId, entry.variantLabel),
          product,
          variantLabel,
          unitPrice,
          quantity: entry.quantity,
          lineSubtotal: unitPrice * entry.quantity,
          lineSavings: Math.max(baseOriginal - unitPrice, 0) * entry.quantity,
        };
      })
      .filter((x): x is HydratedCartItem => x !== null);
  }, [rawItems, products]);

  const totalCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.lineSubtotal, 0),
    [items]
  );

  const productSavings = useMemo(
    () => items.reduce((sum, item) => sum + item.lineSavings, 0),
    [items]
  );

  const couponDiscount = useMemo(() => {
    if (!couponCode) return 0;
    if (couponCode === 'HONEY10') return Math.round(subtotal * 0.1);
    if (couponCode === 'PURE150' && subtotal >= 1000) return 150;
    if (couponCode === 'NATURAL15' && subtotal >= 1500) return Math.round(subtotal * 0.15);
    return 0;
  }, [couponCode, subtotal]);

  const deliveryCharge = useMemo(() => {
    if (subtotal === 0) return 0;
    return subtotal >= settings.freeShippingThreshold ? 0 : settings.standardShippingFee;
  }, [subtotal, settings.freeShippingThreshold, settings.standardShippingFee]);

  const grandTotal = Math.max(subtotal - couponDiscount + deliveryCharge, 0);

  const addToCart = (productId: string, quantity = 1, options?: AddToCartOptions) => {
    const product = products.find((p) => p.id === productId);
    if (!product || product.stock <= 0) return;

    const variantLabel =
      options?.variantLabel && options.variantLabel !== product.weight
        ? options.variantLabel
        : undefined;
    const unitPriceOverride =
      options?.unitPrice && options.unitPrice !== product.sellingPrice
        ? options.unitPrice
        : undefined;
    const targetKey = makeCartItemKey(productId, variantLabel);

    setRawItems((prev) => {
      const existing = prev.find(
        (i) => makeCartItemKey(i.productId, i.variantLabel) === targetKey
      );
      if (existing) {
        return prev.map((i) =>
          makeCartItemKey(i.productId, i.variantLabel) === targetKey
            ? { ...i, quantity: Math.min(i.quantity + quantity, Math.max(product.stock, 1)) }
            : i
        );
      }
      return [
        ...prev,
        {
          productId,
          quantity,
          variantLabel,
          unitPriceOverride,
        },
      ];
    });

    showToast(
      `Added ${product.name}${variantLabel ? ` (${variantLabel})` : ''} to bag`,
      'success'
    );
    if (options?.openDrawer !== false) {
      setDrawerOpen(true);
    }
  };

  const removeFromCart = (itemKey: string) => {
    setRawItems((prev) =>
      prev.filter((i) => makeCartItemKey(i.productId, i.variantLabel) !== itemKey)
    );
    showToast('Removed item from bag', 'info');
  };

  const updateQuantity = (itemKey: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(itemKey);
      return;
    }
    setRawItems((prev) =>
      prev.map((i) => {
        if (makeCartItemKey(i.productId, i.variantLabel) !== itemKey) return i;
        const product = products.find((p) => p.id === i.productId);
        const maxStock = product ? Math.max(product.stock, 1) : 20;
        return { ...i, quantity: Math.min(quantity, maxStock) };
      })
    );
  };

  const applyCoupon = (code: string) => {
    const normalized = code.trim().toUpperCase();
    if (normalized === 'HONEY10') {
      setCouponCode('HONEY10');
      return { success: true, message: 'HONEY10 applied — 10% savings unlocked.' };
    }
    if (normalized === 'PURE150') {
      if (subtotal < 1000) {
        return { success: false, message: 'PURE150 requires a minimum subtotal of ₹1,000.' };
      }
      setCouponCode('PURE150');
      return { success: true, message: 'PURE150 applied — ₹150 off your order.' };
    }
    if (normalized === 'NATURAL15') {
      if (subtotal < 1500) {
        return { success: false, message: 'NATURAL15 requires a minimum subtotal of ₹1,500.' };
      }
      setCouponCode('NATURAL15');
      return { success: true, message: 'NATURAL15 applied — 15% harvest savings unlocked.' };
    }
    return { success: false, message: 'Invalid code. Try HONEY10, PURE150, or NATURAL15.' };
  };

  const clearCoupon = () => setCouponCode('');

  const clearCart = () => {
    setRawItems([]);
    setCouponCode('');
  };

  return (
    <CartContext.Provider
      value={{
        items,
        totalCount,
        subtotal,
        productSavings,
        couponCode,
        couponDiscount,
        deliveryCharge,
        grandTotal,
        drawerOpen,
        openDrawer: () => setDrawerOpen(true),
        closeDrawer: () => setDrawerOpen(false),
        addToCart,
        removeFromCart,
        updateQuantity,
        applyCoupon,
        clearCoupon,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
