# Aurelia Apiary — Luxury Raw Honey E-Commerce Frontend (Phase 1)

A complete, responsive, multi-panel React + Vite + Tailwind CSS e-commerce frontend designed for a luxury raw honey brand, featuring:

- **Public Storefront (20 Pages)**: Home, Shop All Products, Interactive Nine Honey Categories Tour, Category Details, Product Details, About Us, Contact Us, Cart, Checkout (Razorpay & COD UI), Wishlist, Order Tracking, Privacy Policy, Terms & Conditions, No Return Policy, Login (Email & Indian Mobile), Registration, Forgot Password, and 404 Not Found.
- **Special Honey Bee & Honey Animation System**: Non-blocking (`pointer-events-none`) GSAP + ScrollTrigger flying honey bees with fluttering wings across organic flight paths, honey drip SVG section dividers, floating pollen particles, and **nine distinct GSAP scroll choreographies** for the nine editable honey categories.
- **Dedicated Customer Panel (`/account`)**: Separate sidebar layout with Dashboard Overview, My Profile (Edit), My Orders, Order Details, Track Orders, My Wishlist, My Cart, Saved Addresses, Change Password, and Logout.
- **Dedicated Admin Console (`/admin`)**: Separate dark-walnut executive layout with Operations Dashboard (Recharts sales chart & KPIs), Product CRUD, Nine Editable Category Management, Order Status Management, User Directory, Banner Management, Live Homepage Content Editor, Customer Reviews Moderation, Contact Inquiries Queue, Newsletter Subscribers (CSV export), Live Policy Pages Editor, Website Settings, and Admin Profile.

---

## Tech Stack

- **Frontend**: React 19, Vite, TypeScript / ES6+, Tailwind CSS v4
- **Routing**: React Router DOM (lazy-loaded code splitting)
- **Animations**: GSAP + ScrollTrigger, Framer Motion, compositor-only CSS keyframes
- **Charts & Icons**: Recharts, Lucide React

---

## Project Structure

```text
src/
├── animations/          # GSAP ScrollTrigger category choreographies & Framer Motion variants
├── assets/
│   ├── animations/      # Organic bee flight waypoint profiles
│   ├── icons/           # Honeycomb, dipper, and drop SVGs
│   ├── images/          # Generated high-resolution honey & apiary photography
│   └── logos/           # BrandLogo component
├── components/
│   ├── bee-animations/  # FlyingBee SVG & GlobalBeeSystem
│   ├── categories/      # CategoryShowcaseSection (9 distinct scroll transitions)
│   ├── common/          # SafeImage, ErrorBoundary, ToastContainer, EmptyState
│   ├── footer/          # Storefront Footer
│   ├── forms/           # PasswordStrengthMeter
│   ├── honey-animations/# HoneyDripDivider & FloatingHoneyParticles
│   ├── navbar/          # Sticky responsive Navbar with search drawer
│   └── products/        # ProductCard
├── context/             # AuthContext, CartContext, WishlistContext, StoreDataContext, ToastContext
├── data/                # Types, 9 editable demo categories, sample products, orders, users, CMS data
├── hooks/               # useScrollPosition, useDebounce, useReducedMotion
├── layouts/             # MainLayout, AuthLayout, UserLayout, AdminLayout
├── pages/
│   ├── admin/           # 13 complete Admin Console views
│   ├── auth/            # LoginPage, RegisterPage, ForgotPasswordPage
│   ├── policies/        # PrivacyPolicyPage, TermsConditionsPage, NoReturnPolicyPage
│   ├── public/          # Home, Shop, Categories, CategoryDetails, ProductDetails, About, Contact, Cart, Checkout, Wishlist, OrderTracking, 404
│   └── user/            # 9 User Panel pages + Logout
├── routes/              # AppRoutes, ProtectedRoute, AdminRoute
├── services/            # Modular API, Supabase, Auth, Products, Categories, Orders, Razorpay adapters
├── styles/              # Brand color tokens & keyframe animations
└── utils/               # INR formatters & Indian mobile/pincode/email validators
```

---

## Installation & Running Locally

```bash
# 1. Install dependencies
npm install

# 2. Set your Supabase project URL and publishable key in .env
cp .env.example .env

# 3. Start the frontend on port 3000
npm run dev

# 4. In a second terminal, start the Express API on port 5000
npm run api

# 4. Run type-check and production build
npm run lint
npm run build
```

---

## Preview Accounts (Phase 1)

On the **Login (`/login`)** page, click:
- **Demo Customer** to explore the User Dashboard (`/account`)
- **Demo Admin** to open the Admin Console (`/admin`) — all edits made to Products, Categories, Orders, Homepage Content, Reviews, Policies, and Settings reflect live across the storefront.

---

## Multi-Phase Integration Roadmap

1. **Phase 1 — Complete Frontend (Completed)**: React storefront, 9 editable categories, bee & GSAP animations, User Panel, Admin Panel, and modular service layer.
2. **Supabase setup**: Run [`supabase/schema.sql`](supabase/schema.sql) in Supabase SQL Editor. Set Site URL and Redirect URL to `http://localhost:3000` under Authentication > URL Configuration. Supabase Auth handles accounts; the API reads catalog data and writes profile, order, contact, newsletter, product, and category changes using row-level security.
3. **Grant admin access**: Register `parthramoliya10@gmail.com` through the storefront, then run [`supabase/promote_admin.sql`](supabase/promote_admin.sql) in SQL Editor. Sign out and back in after the role update.

4. **Express API**: `server/index.js` verifies Supabase access tokens and sends the user's JWT with database requests, so RLS enforces permissions. Do not put a service-role key in `.env` or frontend code.
4. **Phase 4 — Razorpay Payment Gateway**: Connect `src/services/payments/razorpayService.ts` to backend order creation (`/api/v1/payments/razorpay/create-order`) and HMAC signature verification (`/api/v1/payments/razorpay/verify`). Never expose `RAZORPAY_KEY_SECRET` in frontend environment variables.
5. **Phase 5 — Deployment**: Deploy built static bundle (`dist/`) to **Hostinger**, Express API to **Render**, and managed database/storage to **Supabase**.
