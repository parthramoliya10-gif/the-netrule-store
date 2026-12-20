import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { HoneyDropIcon } from '../../assets/icons/HoneyIcons';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="bg-[#F6F8F3] dark:bg-[#0D160B] min-h-[75vh] flex items-center justify-center px-4 py-20 transition-colors">
      <div className="max-w-lg text-center space-y-5">
        <div className="w-14 h-14 rounded-full bg-white dark:bg-[#142211] border border-[#2E5126]/12 dark:border-[#EEF4E9]/14 text-[#4A783D] dark:text-[#8EC37D] flex items-center justify-center mx-auto">
          <HoneyDropIcon className="w-7 h-7" />
        </div>
        <p className="font-mono-tabular text-sm font-semibold text-[#4A783D] dark:text-[#8EC37D]">Error 404</p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#2E5126] dark:text-[#EEF4E9]">
          This Hive Path Could Not Be Found
        </h1>
        <p className="text-sm text-[#52664D] dark:text-[#A8BC9F] leading-relaxed">
          The page you are looking for may have moved or been archived. Return to our honey storefront or explore all nine collections.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-medium bg-[#2E5126] dark:bg-[#4A783D] text-[#F6F8F3] hover:bg-[#3F6B35] dark:hover:bg-[#5E944F] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>
          <Link
            to="/shop"
            className="px-6 py-3 rounded-lg text-sm font-medium border border-[#2E5126]/20 dark:border-[#EEF4E9]/20 text-[#2E5126] dark:text-[#EEF4E9] hover:bg-white dark:hover:bg-[#142211] transition-colors"
          >
            Shop All Honey
          </Link>
        </div>
      </div>
    </div>
  );
};
