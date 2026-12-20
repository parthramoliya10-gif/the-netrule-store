import React, { useState } from 'react';
import { useStoreData } from '../../context/StoreDataContext';
import { useToast } from '../../context/ToastContext';
import { PolicyDocument } from '../../data/types';

export const AdminPoliciesPage: React.FC = () => {
  const { policies, updatePolicy } = useStoreData();
  const { showToast } = useToast();

  const [activeKey, setActiveKey] = useState<'privacy' | 'terms' | 'no-return'>('privacy');
  const [draft, setDraft] = useState<PolicyDocument>(policies[activeKey]);

  const handleSelectPolicy = (key: 'privacy' | 'terms' | 'no-return') => {
    setActiveKey(key);
    setDraft(policies[key]);
  };

  const handleSectionChange = (idx: number, field: 'heading' | 'body', value: string) => {
    setDraft((prev) => ({
      ...prev,
      sections: prev.sections.map((s, i) => (i === idx ? { ...s, [field]: value } : s)),
    }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updatePolicy({
      ...draft,
      lastUpdated: new Date().toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }),
    });
    showToast(`${draft.title} updated live on storefront`, 'success');
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <p className="text-xs font-semibold text-[#C58917] mb-1">Legal &amp; Compliance Content</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#2E5126]">
          Policy Page Management
        </h1>
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            { key: 'privacy', label: 'Privacy Policy' },
            { key: 'terms', label: 'Terms & Conditions' },
            { key: 'no-return', label: 'No Return Policy' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => handleSelectPolicy(tab.key)}
            className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors ${
              activeKey === tab.key
                ? 'bg-[#2E5126] text-[#F7F9F4]'
                : 'bg-white border border-[#2E5126]/15 text-[#53654D] hover:text-[#2E5126]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white border border-[#2E5126]/10 rounded-2xl p-6 sm:p-8 space-y-5"
      >
        <div>
          <label className="block text-xs font-medium mb-1">Policy Intro / Legal Notice</label>
          <textarea
            rows={2}
            value={draft.intro}
            onChange={(e) => setDraft({ ...draft, intro: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 text-sm"
          />
        </div>

        <div className="space-y-4">
          {draft.sections.map((section, idx) => (
            <div key={idx} className="p-4 rounded-xl bg-[#F7F9F4]/50 border border-[#2E5126]/10 space-y-2.5">
              <input
                type="text"
                value={section.heading}
                onChange={(e) => handleSectionChange(idx, 'heading', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#2E5126]/15 bg-white text-sm font-semibold"
              />
              <textarea
                rows={3}
                value={section.body}
                onChange={(e) => handleSectionChange(idx, 'body', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#2E5126]/15 bg-white text-sm"
              />
            </div>
          ))}
        </div>

        <button
          type="submit"
          className="px-6 py-2.5 rounded-lg text-sm font-medium bg-[#2E5126] text-[#F7F9F4] hover:bg-[#C58917]"
        >
          Save {draft.title}
        </button>
      </form>
    </div>
  );
};
