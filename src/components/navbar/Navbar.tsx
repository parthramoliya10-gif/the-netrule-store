import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Heart, Menu, Moon, Search, ShoppingBag, Sun, User, X } from 'lucide-react';
import { BrandLogo } from '../../assets/logos/BrandLogo';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useTheme } from '../../context/ThemeContext';
import { useWishlist } from '../../context/WishlistContext';
import { useScrollPosition } from '../../hooks/useScrollPosition';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/shop' },
  { label: 'Categories', to: '/categories' },
  { label: 'Pairing Guide', to: '/pairing-guide' },
  { label: 'About Us', to: '/about' },
  { label: 'Contact Us', to: '/contact' },
];

export const Navbar: React.FC = () => {
  const { scrollY } = useScrollPosition();
  const { isAuthenticated, isAdmin, user } = useAuth();
  const { totalCount, openDrawer } = useCart();
  const { isDark, toggleTheme } = useTheme();
  const { wishlistIds } = useWishlist();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const scrolled = scrollY > 18;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    setSearchOpen(false);
    setMobileMenuOpen(false);
    navigate(q ? `/shop?search=${encodeURIComponent(q)}` : '/shop');
  };

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-200 no-print ${
        scrolled
          ? 'bg-[#F6F8F3]/95 dark:bg-[#0D160B]/95 backdrop-blur-md border-b border-[#2E5126]/12 dark:border-[#EEF4E9]/14 shadow-xs'
          : 'bg-[#F6F8F3] dark:bg-[#0D160B] border-b border-[#2E5126]/10 dark:border-[#EEF4E9]/10'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[68px] md:h-[78px] flex items-center justify-between gap-5">
        {/* Zone 1: Brand Logo (auto-switches between #2E5126 Light PNG and #EEF4E9 Dark transparent PNG) */}
        <Link
          to="/"
          className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A783D] rounded-md shrink-0 py-1"
        >
          <BrandLogo variant="auto" size="md" />
        </Link>

        {/* Zone 2: Primary Text Navigation */}
        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-6">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `text-sm font-medium whitespace-nowrap shrink-0 pb-0.5 transition-colors border-b-2 ${
                  isActive
                    ? 'text-[#2E5126] dark:text-[#EEF4E9] border-[#2E5126] dark:border-[#8EC37D]'
                    : 'text-[#52664D] dark:text-[#A8BC9F] border-transparent hover:text-[#2E5126] dark:hover:text-[#EEF4E9] hover:border-[#4A783D]/50'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: Interactive Store Controls, Theme Switcher & Account Action */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-[#2E5126] dark:text-[#EEF4E9] hover:bg-[#2E5126]/8 dark:hover:bg-[#EEF4E9]/10 transition-colors"
          >
            {isDark ? <Sun className="w-[18px] h-[18px] text-[#8EC37D]" /> : <Moon className="w-[18px] h-[18px]" />}
          </button>

          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-label="Search honey catalog"
            className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-[#2E5126] dark:text-[#EEF4E9] hover:bg-[#2E5126]/8 dark:hover:bg-[#EEF4E9]/10 transition-colors"
          >
            <Search className="w-[19px] h-[19px]" />
          </button>

          <Link
            to="/wishlist"
            aria-label={`Wishlist (${wishlistIds.length} items)`}
            className="relative w-10 h-10 inline-flex items-center justify-center rounded-lg text-[#2E5126] dark:text-[#EEF4E9] hover:bg-[#2E5126]/8 dark:hover:bg-[#EEF4E9]/10 transition-colors"
          >
            <Heart className="w-[19px] h-[19px]" />
            {wishlistIds.length > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#4A783D] dark:bg-[#8EC37D] text-[#F6F8F3] dark:text-[#0D160B] text-[10px] font-mono-tabular font-semibold flex items-center justify-center">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={openDrawer}
            aria-label={`Open shopping cart (${totalCount} items)`}
            className="relative w-10 h-10 inline-flex items-center justify-center rounded-lg text-[#2E5126] dark:text-[#EEF4E9] hover:bg-[#2E5126]/8 dark:hover:bg-[#EEF4E9]/10 transition-colors"
          >
            <ShoppingBag className="w-[19px] h-[19px]" />
            {totalCount > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#2E5126] dark:bg-[#8EC37D] text-[#F6F8F3] dark:text-[#0D160B] text-[10px] font-mono-tabular font-semibold flex items-center justify-center">
                {totalCount}
              </span>
            )}
          </button>

          <Link
            to={isAuthenticated ? (isAdmin ? '/admin' : '/account') : '/login'}
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-[#2E5126] text-[#F6F8F3] hover:bg-[#3F6B35] dark:bg-[#4A783D] dark:text-[#F6F8F3] dark:hover:bg-[#5E944F] transition-colors whitespace-nowrap shrink-0"
          >
            <User className="w-4 h-4" />
            <span>
              {isAuthenticated
                ? isAdmin
                  ? 'Admin Panel'
                  : user?.fullName.split(' ')[0] || 'Account'
                : 'Login'}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="lg:hidden w-10 h-10 inline-flex items-center justify-center rounded-lg text-[#2E5126] dark:text-[#EEF4E9] hover:bg-[#2E5126]/8 dark:hover:bg-[#EEF4E9]/10 transition-colors"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Inline Search Panel */}
      {searchOpen && (
        <div className="border-t border-[#2E5126]/10 dark:border-[#EEF4E9]/10 bg-white dark:bg-[#142211]">
          <form
            onSubmit={handleSearchSubmit}
            className="max-w-3xl mx-auto px-4 sm:px-6 py-3.5 flex items-center gap-3"
          >
            <Search className="w-4 h-4 text-[#52664D] dark:text-[#A8BC9F] shrink-0" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search raw wildflower, forest honey, honeycomb, saffron infusion..."
              autoFocus
              className="flex-1 bg-transparent text-sm text-[#2E5126] dark:text-[#EEF4E9] placeholder:text-[#52664D]/70 dark:placeholder:text-[#A8BC9F]/60 focus:outline-none"
            />
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium rounded-md bg-[#2E5126] dark:bg-[#4A783D] text-[#F6F8F3] hover:bg-[#3F6B35] dark:hover:bg-[#5E944F] transition-colors whitespace-nowrap shrink-0"
            >
              Search
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              aria-label="Close search"
              className="p-1.5 text-[#53654D] dark:text-[#B2C3AA] hover:text-[#2E5126] dark:hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#2E5126]/10 dark:border-[#EEF4E9]/10 bg-[#F7F9F4] dark:bg-[#0E180C]">
          <nav className="px-4 py-4 flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#2E5126]/10 dark:bg-[#EEF4E9]/10 text-[#2E5126] dark:text-[#EEF4E9]'
                      : 'text-[#53654D] dark:text-[#B2C3AA] hover:bg-[#2E5126]/5 hover:text-[#2E5126] dark:hover:text-[#EEF4E9]'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
            <div className="pt-3 mt-2 border-t border-[#2E5126]/10 dark:border-[#EEF4E9]/10 flex flex-col gap-2">
              <Link
                to="/cart"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2.5 rounded-lg text-sm font-medium text-[#53654D] dark:text-[#B2C3AA] hover:bg-[#2E5126]/5"
              >
                Shopping Cart ({totalCount})
              </Link>
              <Link
                to="/track-order"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2.5 rounded-lg text-sm font-medium text-[#53654D] dark:text-[#B2C3AA] hover:bg-[#2E5126]/5"
              >
                Track Order
              </Link>
              <Link
                to={isAuthenticated ? (isAdmin ? '/admin' : '/account') : '/login'}
                onClick={() => setMobileMenuOpen(false)}
                className="px-4 py-2.5 text-center rounded-lg text-sm font-medium bg-[#2E5126] dark:bg-[#4A783D] text-[#F6F8F3]"
              >
                {isAuthenticated ? (isAdmin ? 'Open Admin Panel' : 'My Account Dashboard') : 'Login / Register'}
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};
