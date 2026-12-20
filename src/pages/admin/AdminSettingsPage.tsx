import React, { useState } from 'react';
import { useStoreData } from '../../context/StoreDataContext';
import { useToast } from '../../context/ToastContext';

export const AdminSettingsPage: React.FC = () => {
  const { settings, updateSettings } = useStoreData();
  const { showToast } = useToast();
  const [form, setForm] = useState(settings);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(form);
    showToast('Website settings saved', 'success');
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <p className="text-xs font-semibold text-[#C58917] mb-1">Global Store Configuration</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#2E5126]">
          Website Settings
        </h1>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white border border-[#2E5126]/10 rounded-2xl p-6 sm:p-8 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium mb-1">Brand Name</label>
            <input
              type="text"
              value={form.brandName}
              onChange={(e) => setForm({ ...form, brandName: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Brand Tagline</label>
            <input
              type="text"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium mb-1">Support Email</label>
            <input
              type="email"
              value={form.supportEmail}
              onChange={(e) => setForm({ ...form, supportEmail: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Support Phone</label>
            <input
              type="tel"
              value={form.supportPhone}
              onChange={(e) => setForm({ ...form, supportPhone: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 text-sm font-mono-tabular"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium mb-1">Apiary Address</label>
          <textarea
            rows={2}
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#2E5126]/10">
          <div>
            <label className="block text-xs font-medium mb-1">Free Shipping Threshold (₹)</label>
            <input
              type="number"
              min={0}
              value={form.freeShippingThreshold}
              onChange={(e) =>
                setForm({ ...form, freeShippingThreshold: Number(e.target.value) })
              }
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 text-sm font-mono-tabular"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Standard Delivery Fee (₹)</label>
            <input
              type="number"
              min={0}
              value={form.standardShippingFee}
              onChange={(e) =>
                setForm({ ...form, standardShippingFee: Number(e.target.value) })
              }
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 text-sm font-mono-tabular"
            />
          </div>
        </div>

        <button
          type="submit"
          className="px-6 py-2.5 rounded-lg text-sm font-medium bg-[#2E5126] text-[#F7F9F4] hover:bg-[#C58917]"
        >
          Save Website Settings
        </button>
      </form>
    </div>
  );
};
