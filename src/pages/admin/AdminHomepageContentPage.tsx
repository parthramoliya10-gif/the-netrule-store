import React, { useState } from 'react';
import { useStoreData } from '../../context/StoreDataContext';
import { useToast } from '../../context/ToastContext';

export const AdminHomepageContentPage: React.FC = () => {
  const { homepageContent, updateHomepageContent } = useStoreData();
  const { showToast } = useToast();
  const [form, setForm] = useState(homepageContent);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateHomepageContent(form);
    showToast('Homepage copy published live to storefront', 'success');
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <p className="text-xs font-semibold text-[#C58917] mb-1">Editorial Storefront Copy</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#2E5126]">
          Homepage Content Management
        </h1>
        <p className="text-xs text-[#53654D] mt-1">
          Changes saved here immediately update the public Homepage hero, natural honey experience section, and newsletter invitation.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white border border-[#2E5126]/10 rounded-2xl p-6 sm:p-8 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium mb-1">Hero Eyebrow</label>
            <input
              type="text"
              value={form.heroEyebrow}
              onChange={(e) => setForm({ ...form, heroEyebrow: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Primary CTA Button Text</label>
            <input
              type="text"
              value={form.primaryCtaText}
              onChange={(e) => setForm({ ...form, primaryCtaText: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium mb-1">Hero Headline</label>
          <input
            type="text"
            value={form.heroHeadline}
            onChange={(e) => setForm({ ...form, heroHeadline: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium mb-1">Hero Description</label>
          <textarea
            rows={3}
            value={form.heroDescription}
            onChange={(e) => setForm({ ...form, heroDescription: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 text-sm"
          />
        </div>

        <div className="pt-4 border-t border-[#2E5126]/10 space-y-4">
          <div>
            <label className="block text-xs font-medium mb-1">Natural Experience Heading</label>
            <input
              type="text"
              value={form.experienceHeading}
              onChange={(e) => setForm({ ...form, experienceHeading: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Natural Experience Story</label>
            <textarea
              rows={3}
              value={form.experienceStory}
              onChange={(e) => setForm({ ...form, experienceStory: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 text-sm"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-[#2E5126]/10 space-y-4">
          <div>
            <label className="block text-xs font-medium mb-1">Newsletter Heading</label>
            <input
              type="text"
              value={form.newsletterHeading}
              onChange={(e) => setForm({ ...form, newsletterHeading: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Newsletter Description</label>
            <textarea
              rows={2}
              value={form.newsletterDescription}
              onChange={(e) => setForm({ ...form, newsletterDescription: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          className="px-6 py-2.5 rounded-lg text-sm font-medium bg-[#2E5126] text-[#F7F9F4] hover:bg-[#C58917] transition-colors"
        >
          Publish Homepage Content
        </button>
      </form>
    </div>
  );
};
