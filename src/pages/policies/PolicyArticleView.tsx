import React from 'react';
import { Link } from 'react-router-dom';
import { useStoreData } from '../../context/StoreDataContext';

interface PolicyArticleProps {
  policyKey: 'privacy' | 'terms' | 'no-return';
}

export const PolicyArticleView: React.FC<PolicyArticleProps> = ({ policyKey }) => {
  const { policies } = useStoreData();
  const doc = policies[policyKey];

  return (
    <div className="bg-[#F6F8F3] dark:bg-[#0D160B] min-h-screen py-14 lg:py-20 transition-colors">
      <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8 pb-6 border-b border-[#2E5126]/12 dark:border-[#EEF4E9]/14">
          <p className="text-xs font-semibold text-[#4A783D] dark:text-[#8EC37D] mb-2">
            Store Policy · Last updated {doc.lastUpdated}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#2E5126] dark:text-[#EEF4E9]">
            {doc.title}
          </h1>
        </div>

        <div className="bg-white dark:bg-[#142211] border border-[#2E5126]/10 dark:border-[#EEF4E9]/12 rounded-2xl p-6 sm:p-10 space-y-8">
          <p className="text-xs leading-relaxed text-[#52664D] dark:text-[#A8BC9F] bg-[#F6F8F3] dark:bg-[#1C2F18] p-4 rounded-xl border border-[#4A783D]/25 dark:border-[#8EC37D]/25">
            {doc.intro}
          </p>

          {doc.sections.map((section) => (
            <section key={section.heading} className="space-y-2.5">
              <h2 className="font-display text-2xl font-semibold text-[#2E5126] dark:text-[#EEF4E9]">
                {section.heading}
              </h2>
              <p className="text-sm sm:text-[15px] text-[#52664D] dark:text-[#A8BC9F] leading-relaxed">
                {section.body}
              </p>
            </section>
          ))}

          <div className="pt-6 border-t border-[#2E5126]/10 dark:border-[#EEF4E9]/12 flex flex-wrap items-center justify-between gap-4 text-xs text-[#52664D] dark:text-[#A8BC9F]">
            <span>Need assistance regarding this policy?</span>
            <Link to="/contact" className="font-medium text-[#2E5126] dark:text-[#8EC37D] hover:underline">
              Contact Apiary Support →
            </Link>
          </div>
        </div>
      </article>
    </div>
  );
};
