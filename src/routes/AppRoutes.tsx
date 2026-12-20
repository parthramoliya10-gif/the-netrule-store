import React, { Suspense, lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import { MainLayout } from '../layouts/MainLayout';
import { AuthLayout } from '../layouts/AuthLayout';
import { UserLayout } from '../layouts/UserLayout';
import { AdminLayout } from '../layouts/AdminLayout';
import { ProtectedRoute } from './ProtectedRoute';
import { AdminRoute } from './AdminRoute';

// Eagerly load HomePage for zero-latency landing
import { HomePage } from '../pages/public/HomePage';

// Lazy-loaded route chunks for clean code splitting
const ShopPage = lazy(() =>
  import('../pages/public/ShopPage').then((m) => ({ default: m.ShopPage }))
);
const CategoriesPage = lazy(() =>
  import('../pages/public/CategoriesPage').then((m) => ({ default: m.CategoriesPage }))
);
const CategoryDetailsPage = lazy(() =>
  import('../pages/public/CategoryDetailsPage').then((m) => ({ default: m.CategoryDetailsPage }))
);
const PairingGuidePage = lazy(() =>
  import('../pages/public/PairingGuidePage').then((m) => ({ default: m.PairingGuidePage }))
);
const ProductDetailsPage = lazy(() =>
  import('../pages/public/ProductDetailsPage').then((m) => ({ default: m.ProductDetailsPage }))
);
const AboutPage = lazy(() =>
  import('../pages/public/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const ContactPage = lazy(() =>
  import('../pages/public/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const CartPage = lazy(() =>
  import('../pages/public/CartPage').then((m) => ({ default: m.CartPage }))
);
const CheckoutPage = lazy(() =>
  import('../pages/public/CheckoutPage').then((m) => ({ default: m.CheckoutPage }))
);
const WishlistPage = lazy(() =>
  import('../pages/public/WishlistPage').then((m) => ({ default: m.WishlistPage }))
);
const OrderTrackingPage = lazy(() =>
  import('../pages/public/OrderTrackingPage').then((m) => ({ default: m.OrderTrackingPage }))
);
const NotFoundPage = lazy(() =>
  import('../pages/public/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);

// Policy Pages
const PrivacyPolicyPage = lazy(() =>
  import('../pages/policies/PrivacyPolicyPage').then((m) => ({ default: m.PrivacyPolicyPage }))
);
const TermsConditionsPage = lazy(() =>
  import('../pages/policies/TermsConditionsPage').then((m) => ({ default: m.TermsConditionsPage }))
);
const NoReturnPolicyPage = lazy(() =>
  import('../pages/policies/NoReturnPolicyPage').then((m) => ({ default: m.NoReturnPolicyPage }))
);

// Auth Pages
const LoginPage = lazy(() =>
  import('../pages/auth/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const RegisterPage = lazy(() =>
  import('../pages/auth/RegisterPage').then((m) => ({ default: m.RegisterPage }))
);
const ForgotPasswordPage = lazy(() =>
  import('../pages/auth/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage }))
);

// User Panel Pages
const UserDashboardPage = lazy(() =>
  import('../pages/user/UserDashboardPage').then((m) => ({ default: m.UserDashboardPage }))
);
const UserProfilePage = lazy(() =>
  import('../pages/user/UserProfilePage').then((m) => ({ default: m.UserProfilePage }))
);
const UserOrdersPage = lazy(() =>
  import('../pages/user/UserOrdersPage').then((m) => ({ default: m.UserOrdersPage }))
);
const UserOrderDetailsPage = lazy(() =>
  import('../pages/user/UserOrderDetailsPage').then((m) => ({ default: m.UserOrderDetailsPage }))
);
const UserTrackOrderPage = lazy(() =>
  import('../pages/user/UserTrackOrderPage').then((m) => ({ default: m.UserTrackOrderPage }))
);
const UserWishlistPage = lazy(() =>
  import('../pages/user/UserWishlistPage').then((m) => ({ default: m.UserWishlistPage }))
);
const UserCartPage = lazy(() =>
  import('../pages/user/UserCartPage').then((m) => ({ default: m.UserCartPage }))
);
const UserAddressesPage = lazy(() =>
  import('../pages/user/UserAddressesPage').then((m) => ({ default: m.UserAddressesPage }))
);
const UserChangePasswordPage = lazy(() =>
  import('../pages/user/UserChangePasswordPage').then((m) => ({
    default: m.UserChangePasswordPage,
  }))
);

// Admin Panel Pages
const AdminDashboardPage = lazy(() =>
  import('../pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const AdminProductsPage = lazy(() =>
  import('../pages/admin/AdminProductsPage').then((m) => ({ default: m.AdminProductsPage }))
);
const AdminCategoriesPage = lazy(() =>
  import('../pages/admin/AdminCategoriesPage').then((m) => ({ default: m.AdminCategoriesPage }))
);
const AdminPairingsPage = lazy(() =>
  import('../pages/admin/AdminPairingsPage').then((m) => ({ default: m.AdminPairingsPage }))
);
const AdminOrdersPage = lazy(() =>
  import('../pages/admin/AdminOrdersPage').then((m) => ({ default: m.AdminOrdersPage }))
);
const AdminUsersPage = lazy(() =>
  import('../pages/admin/AdminUsersPage').then((m) => ({ default: m.AdminUsersPage }))
);
const AdminBannersPage = lazy(() =>
  import('../pages/admin/AdminBannersPage').then((m) => ({ default: m.AdminBannersPage }))
);
const AdminHomepageContentPage = lazy(() =>
  import('../pages/admin/AdminHomepageContentPage').then((m) => ({
    default: m.AdminHomepageContentPage,
  }))
);
const AdminReviewsPage = lazy(() =>
  import('../pages/admin/AdminReviewsPage').then((m) => ({ default: m.AdminReviewsPage }))
);
const AdminInquiriesPage = lazy(() =>
  import('../pages/admin/AdminInquiriesPage').then((m) => ({ default: m.AdminInquiriesPage }))
);
const AdminNewsletterPage = lazy(() =>
  import('../pages/admin/AdminNewsletterPage').then((m) => ({ default: m.AdminNewsletterPage }))
);
const AdminPoliciesPage = lazy(() =>
  import('../pages/admin/AdminPoliciesPage').then((m) => ({ default: m.AdminPoliciesPage }))
);
const AdminSettingsPage = lazy(() =>
  import('../pages/admin/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage }))
);
const AdminProfilePage = lazy(() =>
  import('../pages/admin/AdminProfilePage').then((m) => ({ default: m.AdminProfilePage }))
);

const PageLoader: React.FC = () => (
  <div className="min-h-[55vh] flex items-center justify-center bg-[#F6F8F3] dark:bg-[#0D160B] text-[#52664D] dark:text-[#A8BC9F]">
    <div className="flex flex-col items-center gap-3">
      <div className="w-8 h-8 rounded-full border-2 border-[#2E5126] dark:border-[#8EC37D] border-t-transparent animate-spin" />
      <span className="text-xs font-medium">Loading...</span>
    </div>
  </div>
);

export const AppRoutes: React.FC = () => {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Public Storefront Routes */}
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/categories" element={<CategoriesPage />} />
          <Route path="/categories/:slug" element={<CategoryDetailsPage />} />
          <Route path="/pairing-guide" element={<PairingGuidePage />} />
          <Route path="/product/:slug" element={<ProductDetailsPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/track-order" element={<OrderTrackingPage />} />
          <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="/terms-and-conditions" element={<TermsConditionsPage />} />
          <Route path="/no-return-policy" element={<NoReturnPolicyPage />} />
        </Route>

        {/* Authentication Routes */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        </Route>

        {/* Protected User Dashboard Routes */}
        <Route
          path="/account"
          element={
            <ProtectedRoute>
              <UserLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<UserDashboardPage />} />
          <Route path="profile" element={<UserProfilePage />} />
          <Route path="orders" element={<UserOrdersPage />} />
          <Route path="orders/:orderId" element={<UserOrderDetailsPage />} />
          <Route path="track-orders" element={<UserTrackOrderPage />} />
          <Route path="wishlist" element={<UserWishlistPage />} />
          <Route path="cart" element={<UserCartPage />} />
          <Route path="addresses" element={<UserAddressesPage />} />
          <Route path="change-password" element={<UserChangePasswordPage />} />
        </Route>

        {/* Separate Admin Console Routes */}
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          }
        >
          <Route index element={<AdminDashboardPage />} />
          <Route path="products" element={<AdminProductsPage />} />
          <Route path="categories" element={<AdminCategoriesPage />} />
          <Route path="pairings" element={<AdminPairingsPage />} />
          <Route path="orders" element={<AdminOrdersPage />} />
          <Route path="users" element={<AdminUsersPage />} />
          <Route path="banners" element={<AdminBannersPage />} />
          <Route path="homepage-content" element={<AdminHomepageContentPage />} />
          <Route path="reviews" element={<AdminReviewsPage />} />
          <Route path="inquiries" element={<AdminInquiriesPage />} />
          <Route path="newsletter" element={<AdminNewsletterPage />} />
          <Route path="policies" element={<AdminPoliciesPage />} />
          <Route path="settings" element={<AdminSettingsPage />} />
          <Route path="profile" element={<AdminProfilePage />} />
        </Route>

        {/* 404 Catch-All inside MainLayout */}
        <Route element={<MainLayout />}>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
};
