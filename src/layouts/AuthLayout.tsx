import React from 'react';
import { Link, Outlet } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { BrandLogo } from '../assets/logos/BrandLogo';
import { IMAGE_ASSETS } from '../data/categories';
import { SafeImage } from '../components/common/SafeImage';

export const AuthLayout: React.FC = () => {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#F7F9F4] dark:bg-[#0E180C] text-[#2E5126] dark:text-[#EEF4E9]">
      {/* Left Visual Story Panel (Desktop) */}
      <div className="hidden lg:flex lg:col-span-5 relative bg-[#1B3215] text-[#F7F9F4] flex-col justify-between p-10 overflow-hidden">
        <div className="absolute inset-0">
          <SafeImage
            src={IMAGE_ASSETS.hero}
            alt="The Natural Store golden raw honey pour"
            className="w-full h-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1B3215] via-[#1B3215]/70 to-[#1B3215]/45" />
        </div>

        <div className="relative z-10">
          <Link to="/" className="inline-block">
            <BrandLogo variant="light" size="md" />
          </Link>
        </div>

        <div className="relative z-10 space-y-4 max-w-md">
          <p className="text-xs tracking-wide text-[#E6A817] font-medium">
            Raw Single-Origin Apiaries
          </p>
          <h2 className="font-display text-4xl font-semibold leading-tight text-[#F7F9F4]">
            From Sunlit Meadows Directly to Your Table.
          </h2>
          <p className="text-sm text-[#F7F9F4]/80 leading-relaxed">
            Sign in to manage harvest orders, track shipments, curate your wishlist, and access saved delivery addresses across India.
          </p>
        </div>
      </div>

      {/* Right Auth Form Column */}
      <div className="lg:col-span-7 flex flex-col min-h-screen">
        <div className="px-6 py-5 flex items-center justify-between border-b border-[#2E5126]/10 dark:border-[#EEF4E9]/10 bg-white dark:bg-[#152412] lg:bg-transparent lg:dark:bg-transparent">
          <Link to="/" className="lg:hidden">
            <BrandLogo variant="auto" size="sm" />
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-medium text-[#53654D] dark:text-[#B2C3AA] hover:text-[#2E5126] dark:hover:text-[#EEF4E9] transition-colors ml-auto"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Storefront</span>
          </Link>
        </div>

        <div className="flex-1 flex items-center justify-center px-4 sm:px-8 py-10">
          <div className="w-full max-w-md">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
};
