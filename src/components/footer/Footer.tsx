import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, Shield } from 'lucide-react';
import { BrandLogo } from '../../assets/logos/BrandLogo';
import { useStoreData } from '../../context/StoreDataContext';

export const Footer: React.FC = () => {
  const { categories, settings } = useStoreData();
  const activeCategories = categories.filter((c) => c.isActive).slice(0, 6);

  return (
    <footer className="bg-[#1B3215] dark:bg-[#091208] text-[#F7F9F4] border-t border-[#E6A817]/20 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <Link to="/" className="inline-block">
              <BrandLogo variant="light" size="lg" />
            </Link>
            <p className="text-sm text-[#F7F9F4]/78 leading-relaxed max-w-sm">
              Single-origin, unheated raw honey and pure natural harvests gathered sustainably from Indian meadows and protected forest canopies.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-4 text-xs text-[#F7F9F4]/75">
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#E6A817] transition-colors"
              >
                Instagram
              </a>
              <span aria-hidden="true">·</span>
              <a
                href={settings.facebookUrl}
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#E6A817] transition-colors"
              >
                Facebook
              </a>
              <span aria-hidden="true">·</span>
              <a
                href={settings.youtubeUrl}
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#E6A817] transition-colors"
              >
                YouTube
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <h3 className="font-display text-xl font-semibold text-[#F7F9F4] mb-4">Quick Links</h3>
            <ul className="space-y-2.5 text-sm text-[#F7F9F4]/75">
              <li>
                <Link to="/" className="hover:text-[#E6A817] transition-colors">Home</Link>
              </li>
              <li>
                <Link to="/shop" className="hover:text-[#E6A817] transition-colors">Shop All Products</Link>
              </li>
              <li>
                <Link to="/categories" className="hover:text-[#E6A817] transition-colors">Nine Collections</Link>
              </li>
              <li>
                <Link to="/pairing-guide" className="hover:text-[#E6A817] transition-colors">Pairing Guide</Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#E6A817] transition-colors">About Us</Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#E6A817] transition-colors">Contact Us</Link>
              </li>
              <li>
                <Link to="/track-order" className="hover:text-[#E6A817] transition-colors">Track Order</Link>
              </li>
            </ul>
          </div>

          {/* Honey Categories */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-xl font-semibold text-[#F7F9F4] mb-4">
              Honey Collections
            </h3>
            <ul className="space-y-2.5 text-sm text-[#F7F9F4]/75">
              {activeCategories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={`/categories/${cat.slug}`}
                    className="hover:text-[#E6A817] transition-colors line-clamp-1"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to="/categories"
                  className="text-[#E6A817] hover:underline text-xs font-medium"
                >
                  View all {categories.filter((c) => c.isActive).length} collections →
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Policies */}
          <div className="lg:col-span-3 space-y-5">
            <div>
              <h3 className="font-display text-xl font-semibold text-[#F7F9F4] mb-4">
                Store Concierge
              </h3>
              <ul className="space-y-3 text-sm text-[#F7F9F4]/75">
                <li className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#E6A817] shrink-0 mt-0.5" />
                  <span>{settings.address}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-[#E6A817] shrink-0" />
                  <span className="tabular-nums">{settings.supportPhone}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-[#E6A817] shrink-0" />
                  <span>{settings.supportEmail}</span>
                </li>
              </ul>
            </div>

            <div className="pt-2 border-t border-[#F7F9F4]/10">
              <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-[#F7F9F4]/75">
                <Link to="/privacy-policy" className="hover:text-[#E6A817] transition-colors">
                  Privacy Policy
                </Link>
                <Link to="/terms-and-conditions" className="hover:text-[#E6A817] transition-colors">
                  Terms &amp; Conditions
                </Link>
                <Link to="/no-return-policy" className="hover:text-[#E6A817] transition-colors">
                  No Return Policy
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright + Quiet Portal Links */}
        <div className="mt-12 pt-6 border-t border-[#F7F9F4]/12 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#F7F9F4]/65">
          <p>© {new Date().getFullYear()} {settings.brandName}. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link to="/account" className="hover:text-[#E6A817] transition-colors">
              Customer Portal
            </Link>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 hover:text-[#E6A817] transition-colors"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Admin Panel</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
