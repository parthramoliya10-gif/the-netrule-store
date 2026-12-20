import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  ContactInquiry,
  CustomerReview,
  HeroBanner,
  HomepageContent,
  HoneyCategory,
  HoneyOrder,
  HoneyProduct,
  NewsletterSubscriber,
  OrderStatus,
  PaymentStatus,
  PolicyDocument,
  UserProfile,
  WebsiteSettings,
} from '../data/types';
import { INITIAL_CATEGORIES } from '../data/categories';
import { apiRequest } from '../services/api/apiClient';
import { isSupabaseConfigured, supabase } from '../services/supabase/supabaseClient';
import { INITIAL_PRODUCTS } from '../data/products';
import { INITIAL_ORDERS } from '../data/orders';
import { INITIAL_USERS } from '../data/users';
import {
  INITIAL_BANNERS,
  INITIAL_HOMEPAGE_CONTENT,
  INITIAL_INQUIRIES,
  INITIAL_POLICIES,
  INITIAL_REVIEWS,
  INITIAL_SETTINGS,
  INITIAL_SUBSCRIBERS,
} from '../data/cmsData';

interface StoreDataContextValue {
  categories: HoneyCategory[];
  products: HoneyProduct[];
  orders: HoneyOrder[];
  users: UserProfile[];
  banners: HeroBanner[];
  homepageContent: HomepageContent;
  reviews: CustomerReview[];
  inquiries: ContactInquiry[];
  subscribers: NewsletterSubscriber[];
  policies: Record<'privacy' | 'terms' | 'no-return', PolicyDocument>;
  settings: WebsiteSettings;

  // Category CRUD
  addCategory: (cat: HoneyCategory) => void;
  updateCategory: (cat: HoneyCategory) => void;
  deleteCategory: (id: string) => void;

  // Product CRUD
  addProduct: (prod: HoneyProduct) => void;
  updateProduct: (prod: HoneyProduct) => void;
  deleteProduct: (id: string) => void;

  // Order CRUD
  addOrder: (order: HoneyOrder) => void;
  updateOrderStatus: (orderId: string, status: OrderStatus, paymentStatus?: PaymentStatus) => void;
  cancelOrder: (orderId: string, reason?: string) => void;

  // Users CRUD
  addUserRecord: (user: UserProfile) => void;
  updateUserRecord: (user: UserProfile) => void;

  // CMS & Engagement
  saveBanner: (banner: HeroBanner) => void;
  deleteBanner: (id: string) => void;
  updateHomepageContent: (content: HomepageContent) => void;
  addReview: (review: Omit<CustomerReview, 'id' | 'date'>) => void;
  updateReview: (review: CustomerReview) => void;
  deleteReview: (id: string) => void;
  addInquiry: (inquiry: Omit<ContactInquiry, 'id' | 'date' | 'status'>) => void;
  updateInquiry: (inquiry: ContactInquiry) => void;
  addSubscriber: (email: string, source: string) => boolean;
  deleteSubscriber: (id: string) => void;
  updatePolicy: (policy: PolicyDocument) => void;
  updateSettings: (settings: WebsiteSettings) => void;
}

const StoreDataContext = createContext<StoreDataContextValue | undefined>(undefined);

export const StoreDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [categories, setCategories] = useState<HoneyCategory[]>(INITIAL_CATEGORIES);
  const [products, setProducts] = useState<HoneyProduct[]>(INITIAL_PRODUCTS);
  const [orders, setOrders] = useState<HoneyOrder[]>(INITIAL_ORDERS);
  const [users, setUsers] = useState<UserProfile[]>(INITIAL_USERS);
  const [banners, setBanners] = useState<HeroBanner[]>(INITIAL_BANNERS);
  const [homepageContent, setHomepageContent] = useState<HomepageContent>(INITIAL_HOMEPAGE_CONTENT);
  const [reviews, setReviews] = useState<CustomerReview[]>(INITIAL_REVIEWS);
  const [inquiries, setInquiries] = useState<ContactInquiry[]>(INITIAL_INQUIRIES);
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>(INITIAL_SUBSCRIBERS);
  const [policies, setPolicies] = useState(INITIAL_POLICIES);
  const [settings, setSettings] = useState<WebsiteSettings>(INITIAL_SETTINGS);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    let active = true;
    Promise.all([
      apiRequest<HoneyProduct[]>('/products'),
      apiRequest<HoneyCategory[]>('/categories'),
    ]).then(([productResponse, categoryResponse]) => {
      if (!active) return;
      if (productResponse.success && productResponse.data?.length) setProducts(productResponse.data);
      if (categoryResponse.success && categoryResponse.data?.length) setCategories(categoryResponse.data);
    }).catch((error) => console.error('Could not load Supabase catalog:', error));
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    const loadOrders = async (token?: string) => {
      if (!token) { if (active) setOrders([]); return; }
      try {
        const response = await apiRequest<HoneyOrder[]>('/orders', {}, token);
        if (active && response.success) setOrders(response.data || []);
      } catch (error) { console.error('Could not load Supabase orders:', error); }
    };
    supabase.auth.getSession().then(({ data }) => loadOrders(data.session?.access_token));
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      window.setTimeout(() => { void loadOrders(session?.access_token); }, 0);
    });
    return () => { active = false; data.subscription.unsubscribe(); };
  }, []);

  const addCategory = (cat: HoneyCategory) => {
    setCategories((prev) => [...prev, cat]);
    if (isSupabaseConfigured()) void apiRequest('/categories', { method: 'POST', body: JSON.stringify(cat) }).catch(console.error);
  };

  const updateCategory = (cat: HoneyCategory) => {
    setCategories((prev) => prev.map((c) => (c.id === cat.id ? cat : c)));
    setProducts((prev) =>
      prev.map((p) => (p.categoryId === cat.id ? { ...p, categoryName: cat.name } : p))
    );
    if (isSupabaseConfigured()) void apiRequest('/categories', { method: 'POST', body: JSON.stringify(cat) }).catch(console.error);
  };

  const deleteCategory = (id: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
    if (isSupabaseConfigured()) void apiRequest(`/categories/${encodeURIComponent(id)}`, { method: 'DELETE' }).catch(console.error);
  };

  const addProduct = (prod: HoneyProduct) => {
    setProducts((prev) => [prod, ...prev]);
    if (isSupabaseConfigured()) void apiRequest('/products', { method: 'POST', body: JSON.stringify(prod) }).catch(console.error);
  };

  const updateProduct = (prod: HoneyProduct) => {
    setProducts((prev) => prev.map((p) => (p.id === prod.id ? prod : p)));
    if (isSupabaseConfigured()) void apiRequest('/products', { method: 'POST', body: JSON.stringify(prod) }).catch(console.error);
  };

  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    if (isSupabaseConfigured()) void apiRequest(`/products/${encodeURIComponent(id)}`, { method: 'DELETE' }).catch(console.error);
  };

  const addOrder = (order: HoneyOrder) => {
    setOrders((prev) => [order, ...prev]);
    if (isSupabaseConfigured()) void apiRequest('/orders', { method: 'POST', body: JSON.stringify(order) }).catch(console.error);
    // Deduct live inventory stock
    setProducts((prev) =>
      prev.map((prod) => {
        const totalOrderedForProd = order.items
          .filter((item) => item.productId === prod.id)
          .reduce((sum, item) => sum + item.quantity, 0);
        if (totalOrderedForProd <= 0) return prod;
        const nextStock = Math.max(prod.stock - totalOrderedForProd, 0);
        return {
          ...prod,
          stock: nextStock,
          status: nextStock === 0 && prod.status === 'Active' ? 'Out of Stock' : prod.status,
        };
      })
    );
  };

  const cancelOrder = (orderId: string, reason?: string) => {
    const target = orders.find((o) => o.id === orderId);
    if (!target || target.orderStatus === 'Cancelled' || target.orderStatus === 'Delivered') {
      return;
    }

    const timestamp = new Date().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    setOrders((prev) =>
      prev.map((ord) =>
        ord.id === orderId
          ? {
              ...ord,
              orderStatus: 'Cancelled',
              paymentStatus: ord.paymentStatus === 'Paid' ? 'Refunded' : ord.paymentStatus,
              timeline: [
                ...ord.timeline,
                {
                  status: 'Cancelled',
                  timestamp,
                  note: reason || 'Order cancelled by customer prior to dispatch.',
                },
              ],
            }
          : ord
      )
    );

    // Restore product stock
    setProducts((prev) =>
      prev.map((prod) => {
        const qtyToRestore = target.items
          .filter((item) => item.productId === prod.id)
          .reduce((sum, item) => sum + item.quantity, 0);
        if (qtyToRestore <= 0) return prod;
        const nextStock = prod.stock + qtyToRestore;
        return {
          ...prod,
          stock: nextStock,
          status: prod.status === 'Out of Stock' && nextStock > 0 ? 'Active' : prod.status,
        };
      })
    );
  };

  const updateOrderStatus = (
    orderId: string,
    status: OrderStatus,
    paymentStatus?: PaymentStatus
  ) => {
    const target = orders.find((order) => order.id === orderId);
    if (!target) return;
    const timestamp = new Date().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
    const alreadyHasStatus = target.orderStatus === status;
    const updated = {
      ...target,
      orderStatus: status,
      paymentStatus: paymentStatus ?? target.paymentStatus,
      timeline: alreadyHasStatus ? target.timeline : [...target.timeline, {
        status, timestamp, note: `Order status updated to ${status} by administrator.`,
      }],
    };
    setOrders((prev) => prev.map((order) => order.id === orderId ? updated : order));
    if (isSupabaseConfigured()) void apiRequest(`/orders/${encodeURIComponent(orderId)}`, {
      method: 'PATCH', body: JSON.stringify({ orderStatus: updated.orderStatus, paymentStatus: updated.paymentStatus, timeline: updated.timeline }),
    }).catch(console.error);
  };

  const addUserRecord = (user: UserProfile) => {
    setUsers((prev) => [user, ...prev]);
  };

  const updateUserRecord = (user: UserProfile) => {
    setUsers((prev) => prev.map((u) => (u.id === user.id ? user : u)));
  };

  const saveBanner = (banner: HeroBanner) => {
    setBanners((prev) => {
      const exists = prev.some((b) => b.id === banner.id);
      return exists ? prev.map((b) => (b.id === banner.id ? banner : b)) : [banner, ...prev];
    });
  };

  const deleteBanner = (id: string) => {
    setBanners((prev) => prev.filter((b) => b.id !== id));
  };

  const updateHomepageContent = (content: HomepageContent) => {
    setHomepageContent(content);
  };

  const addReview = (review: Omit<CustomerReview, 'id' | 'date'>) => {
    const newReview: CustomerReview = {
      ...review,
      id: `rev-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
    };
    setReviews((prev) => [newReview, ...prev]);
  };

  const updateReview = (review: CustomerReview) => {
    setReviews((prev) => prev.map((r) => (r.id === review.id ? review : r)));
  };

  const deleteReview = (id: string) => {
    setReviews((prev) => prev.filter((r) => r.id !== id));
  };

  const addInquiry = (inquiry: Omit<ContactInquiry, 'id' | 'date' | 'status'>) => {
    const newInquiry: ContactInquiry = {
      ...inquiry,
      id: `inq-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      status: 'New',
    };
    setInquiries((prev) => [newInquiry, ...prev]);
    if (isSupabaseConfigured()) void apiRequest('/inquiries', { method: 'POST', body: JSON.stringify(newInquiry) }).catch(console.error);
  };

  const updateInquiry = (inquiry: ContactInquiry) => {
    setInquiries((prev) => prev.map((i) => (i.id === inquiry.id ? inquiry : i)));
  };

  const addSubscriber = (email: string, source: string): boolean => {
    const normalized = email.trim().toLowerCase();
    if (subscribers.some((s) => s.email.toLowerCase() === normalized)) {
      return false;
    }
    setSubscribers((prev) => [
      {
        id: `sub-${Date.now()}`,
        email: normalized,
        subscribedDate: new Date().toISOString().split('T')[0],
        source,
      },
      ...prev,
    ]);
    if (isSupabaseConfigured()) void apiRequest('/newsletter/subscribe', { method: 'POST', body: JSON.stringify({ email: normalized, source }) }).catch(console.error);
    return true;
  };

  const deleteSubscriber = (id: string) => {
    setSubscribers((prev) => prev.filter((s) => s.id !== id));
  };

  const updatePolicy = (policy: PolicyDocument) => {
    setPolicies((prev) => ({ ...prev, [policy.id]: policy }));
  };

  const updateSettings = (nextSettings: WebsiteSettings) => {
    setSettings(nextSettings);
  };

  return (
    <StoreDataContext.Provider
      value={{
        categories,
        products,
        orders,
        users,
        banners,
        homepageContent,
        reviews,
        inquiries,
        subscribers,
        policies,
        settings,
        addCategory,
        updateCategory,
        deleteCategory,
        addProduct,
        updateProduct,
        deleteProduct,
        addOrder,
        updateOrderStatus,
        cancelOrder,
        addUserRecord,
        updateUserRecord,
        saveBanner,
        deleteBanner,
        updateHomepageContent,
        addReview,
        updateReview,
        deleteReview,
        addInquiry,
        updateInquiry,
        addSubscriber,
        deleteSubscriber,
        updatePolicy,
        updateSettings,
      }}
    >
      {children}
    </StoreDataContext.Provider>
  );
};

export function useStoreData() {
  const ctx = useContext(StoreDataContext);
  if (!ctx) throw new Error('useStoreData must be used within StoreDataProvider');
  return ctx;
}
