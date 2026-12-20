import React, { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  FileText,
  FolderTree,
  Home,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  Moon,
  Package,
  Settings,
  ShoppingCart,
  Star,
  Store,
  Sun,
  UserCog,
  Users,
  Utensils,
  type LucideIcon,
  X,
} from 'lucide-react';
import { BrandLogo } from '../assets/logos/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';

interface AdminNavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  end?: boolean;
}

const ADMIN_NAV_GROUPS: { group: string; items: AdminNavItem[] }[] = [
  {
    group: 'Overview',
    items: [{ label: 'Dashboard', to: '/admin', icon: LayoutDashboard, end: true }],
  },
  {
    group: 'Commerce',
    items: [
      { label: 'Products', to: '/admin/products', icon: Package },
      { label: 'Categories (9)', to: '/admin/categories', icon: FolderTree },
      { label: 'Honey Pairings', to: '/admin/pairings', icon: Utensils },
      { label: 'Orders', to: '/admin/orders', icon: ShoppingCart },
      { label: 'Users', to: '/admin/users', icon: Users },
    ],
  },
  {
    group: 'Storefront CMS',
    items: [
      { label: 'Banners', to: '/admin/banners', icon: ImageIcon },
      { label: 'Homepage Content', to: '/admin/homepage-content', icon: Home },
      { label: 'Customer Reviews', to: '/admin/reviews', icon: Star },
      { label: 'Contact Inquiries', to: '/admin/inquiries', icon: MessageSquare },
      { label: 'Newsletter', to: '/admin/newsletter', icon: Mail },
      { label: 'Policy Pages', to: '/admin/policies', icon: FileText },
    ],
  },
  {
    group: 'System',
    items: [
      { label: 'Website Settings', to: '/admin/settings', icon: Settings },
      { label: 'Admin Profile', to: '/admin/profile', icon: UserCog },
    ],
  },
];

export const AdminLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const allItems = ADMIN_NAV_GROUPS.flatMap((g) => g.items);
  const currentItem =
    allItems.find((item) =>
      item.end ? location.pathname === item.to : location.pathname.startsWith(item.to)
    ) || allItems[0];

  const handleLogout = () => {
    logout();
    showToast('Signed out of Admin Panel', 'info');
    navigate('/login');
  };

  const renderSidebarNav = (onSelect?: () => void) => (
    <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto">
      {ADMIN_NAV_GROUPS.map((section) => (
        <div key={section.group}>
          <p className="px-3 mb-2 text-[11px] font-medium text-[#F7F9F4]/45 tracking-wide">
            {section.group}
          </p>
          <div className="space-y-0.5">
            {section.items.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={onSelect}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-[#4A783D] text-[#F6F8F3]'
                        : 'text-[#F6F8F3]/78 hover:bg-[#F6F8F3]/10 hover:text-[#F6F8F3]'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-[#F6F8F3] dark:bg-[#0D160B] text-[#2E5126] dark:text-[#EEF4E9]">
      {/* Desktop Dark Forest Executive Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 bg-[#1B3215] dark:bg-[#091208] text-[#F6F8F3] border-r border-[#1B3215] dark:border-[#EEF4E9]/10">
        <div className="h-[72px] px-4 flex items-center justify-between border-b border-[#F6F8F3]/10">
          <Link to="/admin">
            <BrandLogo variant="light" size="sm" />
          </Link>
        </div>

        {renderSidebarNav()}

        <div className="p-3 border-t border-[#F7F9F4]/10 space-y-1">
          <Link
            to="/"
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-[#F7F9F4]/78 hover:bg-[#F7F9F4]/8 hover:text-[#F7F9F4] transition-colors"
          >
            <Store className="w-4 h-4 shrink-0" />
            <span>View Storefront</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-red-300 hover:bg-red-500/15 transition-colors"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/55"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative w-72 max-w-[82vw] bg-[#1B3215] text-[#F7F9F4] h-full flex flex-col z-10 shadow-2xl">
            <div className="h-16 px-4 flex items-center justify-between border-b border-[#F7F9F4]/10">
              <BrandLogo variant="light" size="sm" />
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close admin sidebar"
                className="p-2 text-[#F7F9F4]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderSidebarNav(() => setDrawerOpen(false))}
            <div className="p-3 border-t border-[#F7F9F4]/10">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-red-300 hover:bg-red-500/15"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Executive Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 lg:h-[72px] bg-white dark:bg-[#152412] border-b border-[#2E5126]/10 dark:border-[#EEF4E9]/12 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden p-2 -ml-2 rounded-lg text-[#2E5126] dark:text-[#EEF4E9] hover:bg-[#2E5126]/6"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm truncate">
              <span className="text-[#53654D] dark:text-[#B2C3AA] hidden sm:inline">Admin Console</span>
              <span className="text-[#53654D]/50 hidden sm:inline">/</span>
              <span className="font-semibold text-[#2E5126] dark:text-[#EEF4E9] truncate">{currentItem.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-[#2E5126]/12 dark:border-[#EEF4E9]/15 text-[#2E5126] dark:text-[#EEF4E9] hover:border-[#C58917] transition-colors"
            >
              {isDark ? <Sun className="w-4 h-4 text-[#8EC37D]" /> : <Moon className="w-4 h-4" />}
            </button>
            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-[#2E5126]/15 dark:border-[#EEF4E9]/15 text-[#2E5126] dark:text-[#EEF4E9] hover:border-[#4A783D] hover:text-[#4A783D] dark:hover:border-[#8EC37D] dark:hover:text-[#8EC37D] transition-colors whitespace-nowrap"
            >
              <Store className="w-3.5 h-3.5" />
              <span>Storefront</span>
            </Link>
            <Link
              to="/admin/profile"
              className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-lg border border-[#2E5126]/10 dark:border-[#EEF4E9]/15 hover:bg-[#F6F8F3] dark:hover:bg-[#1C2F18] transition-colors"
            >
              <span className="w-7 h-7 rounded-full bg-[#2E5126] dark:bg-[#4A783D] text-[#F6F8F3] text-xs font-semibold flex items-center justify-center">
                {(user?.fullName || 'A').charAt(0).toUpperCase()}
              </span>
              <span className="hidden md:inline text-xs font-medium text-[#2E5126] dark:text-[#EEF4E9] whitespace-nowrap">
                {user?.fullName || 'Administrator'}
              </span>
            </Link>
          </div>
        </header>

        <main className="tns-portal flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
