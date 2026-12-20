import React, { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Heart,
  KeyRound,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Moon,
  Package,
  ShoppingBag,
  Store,
  Sun,
  Truck,
  User,
  X,
} from 'lucide-react';
import { BrandLogo } from '../assets/logos/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';

const USER_NAV_ITEMS = [
  { label: 'Dashboard Overview', to: '/account', icon: LayoutDashboard, end: true },
  { label: 'My Profile', to: '/account/profile', icon: User },
  { label: 'My Orders', to: '/account/orders', icon: Package },
  { label: 'Track Orders', to: '/account/track-orders', icon: Truck },
  { label: 'My Wishlist', to: '/account/wishlist', icon: Heart },
  { label: 'My Cart', to: '/account/cart', icon: ShoppingBag },
  { label: 'Saved Addresses', to: '/account/addresses', icon: MapPin },
  { label: 'Change Password', to: '/account/change-password', icon: KeyRound },
];

export const UserLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const currentNav =
    USER_NAV_ITEMS.find((item) =>
      item.end ? location.pathname === item.to : location.pathname.startsWith(item.to)
    ) || USER_NAV_ITEMS[0];

  const handleLogout = () => {
    logout();
    showToast('Signed out of your account', 'info');
    navigate('/');
  };

  const renderNavLinks = (onClick?: () => void) => (
    <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
      {USER_NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onClick}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-[#2E5126] dark:bg-[#4A783D] text-[#F6F8F3]'
                  : 'text-[#52664D] dark:text-[#A8BC9F] hover:bg-[#2E5126]/6 dark:hover:bg-[#EEF4E9]/8 hover:text-[#2E5126] dark:hover:text-[#EEF4E9]'
              }`
            }
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-[#F6F8F3] dark:bg-[#0D160B] text-[#2E5126] dark:text-[#EEF4E9]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 bg-white dark:bg-[#142211] border-r border-[#2E5126]/10 dark:border-[#EEF4E9]/12">
        <div className="h-[72px] px-4 flex items-center border-b border-[#2E5126]/10 dark:border-[#EEF4E9]/12">
          <Link to="/">
            <BrandLogo variant="auto" size="sm" />
          </Link>
        </div>

        <div className="px-5 py-4 border-b border-[#2E5126]/8 dark:border-[#EEF4E9]/10 bg-[#F6F8F3]/60 dark:bg-[#1C2F18]/60">
          <p className="text-xs text-[#52664D] dark:text-[#A8BC9F]">Member Account</p>
          <p className="text-sm font-semibold text-[#2E5126] dark:text-[#EEF4E9] truncate mt-0.5">
            {user?.fullName || 'Guest Member'}
          </p>
          <p className="text-xs text-[#52664D] dark:text-[#A8BC9F] truncate">{user?.email}</p>
        </div>

        {renderNavLinks()}

        <div className="p-3 border-t border-[#2E5126]/10 dark:border-[#EEF4E9]/12 space-y-1">
          <Link
            to="/shop"
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium text-[#52664D] dark:text-[#A8BC9F] hover:bg-[#2E5126]/6 dark:hover:bg-[#EEF4E9]/8 hover:text-[#2E5126] dark:hover:text-[#EEF4E9] transition-colors"
          >
            <Store className="w-4 h-4 shrink-0" />
            <span>Continue Shopping</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#2E5126]/50"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-72 max-w-[82vw] bg-white dark:bg-[#152412] h-full flex flex-col z-10 shadow-xl">
            <div className="h-16 px-4 flex items-center justify-between border-b border-[#2E5126]/10 dark:border-[#EEF4E9]/12">
              <BrandLogo variant="auto" size="sm" />
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close menu"
                className="p-2 text-[#2E5126] dark:text-[#EEF4E9]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderNavLinks(() => setSidebarOpen(false))}
            <div className="p-3 border-t border-[#2E5126]/10 dark:border-[#EEF4E9]/12">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium text-red-700 hover:bg-red-50"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 lg:h-[72px] bg-white dark:bg-[#152412] border-b border-[#2E5126]/10 dark:border-[#EEF4E9]/12 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-20 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open account navigation"
              className="lg:hidden p-2 -ml-2 rounded-lg text-[#2E5126] dark:text-[#EEF4E9] hover:bg-[#2E5126]/6"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm truncate">
              <span className="text-[#53654D] dark:text-[#B2C3AA] hidden sm:inline">My Account</span>
              <span className="text-[#53654D]/50 hidden sm:inline">/</span>
              <span className="font-semibold text-[#2E5126] dark:text-[#EEF4E9] truncate">{currentNav.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-[#2E5126]/15 dark:border-[#EEF4E9]/15 text-[#2E5126] dark:text-[#EEF4E9] hover:border-[#C58917] transition-colors"
            >
              {isDark ? <Sun className="w-4 h-4 text-[#8EC37D]" /> : <Moon className="w-4 h-4" />}
            </button>
            <Link
              to="/"
              className="px-3.5 py-2 rounded-lg text-xs font-medium border border-[#2E5126]/15 dark:border-[#EEF4E9]/15 text-[#2E5126] dark:text-[#EEF4E9] hover:border-[#4A783D] hover:text-[#4A783D] dark:hover:border-[#8EC37D] dark:hover:text-[#8EC37D] transition-colors whitespace-nowrap"
            >
              Visit Storefront
            </Link>
          </div>
        </header>

        <main className="tns-portal flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
