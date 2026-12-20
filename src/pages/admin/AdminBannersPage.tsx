import React, { useState } from 'react';
import { Plus, Trash2, Upload, X } from 'lucide-react';
import { useStoreData } from '../../context/StoreDataContext';
import { useToast } from '../../context/ToastContext';
import { HeroBanner } from '../../data/types';
import { IMAGE_ASSETS } from '../../data/categories';
import { SafeImage } from '../../components/common/SafeImage';

export const AdminBannersPage: React.FC = () => {
  const { banners, saveBanner, deleteBanner } = useStoreData();
  const { showToast } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<Omit<HeroBanner, 'id'>>({
    title: '',
    subtitle: '',
    ctaLabel: 'Explore Now',
    ctaLink: '/shop',
    image: IMAGE_ASSETS.hero,
    isActive: true,
    placement: 'Homepage Hero',
  });

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, image: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    saveBanner({ ...form, id: `ban-${Date.now()}` });
    setModalOpen(false);
    setForm({
      title: '',
      subtitle: '',
      ctaLabel: 'Explore Now',
      ctaLink: '/shop',
      image: IMAGE_ASSETS.hero,
      isActive: true,
      placement: 'Homepage Hero',
    });
    showToast('Banner added', 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#C58917] mb-1">Promotional Visuals</p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#2E5126]">
            Banner Management
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-medium bg-[#2E5126] text-[#F7F9F4] hover:bg-[#C58917] self-start"
        >
          <Plus className="w-4 h-4" />
          <span>Create Banner</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {banners.map((ban) => (
          <div
            key={ban.id}
            className="bg-white border border-[#2E5126]/10 rounded-xl overflow-hidden flex flex-col"
          >
            <div className="aspect-[16/9] overflow-hidden">
              <SafeImage src={ban.image} alt={ban.title} className="w-full h-full object-cover" />
            </div>
            <div className="p-5 flex-1 flex flex-col">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-[#53654D]">{ban.placement}</span>
                <button
                  type="button"
                  onClick={() => {
                    saveBanner({ ...ban, isActive: !ban.isActive });
                    showToast(`Banner ${ban.isActive ? 'paused' : 'activated'}`, 'info');
                  }}
                  className={`font-medium ${ban.isActive ? 'text-[#4F773E]' : 'text-[#53654D]'}`}
                >
                  {ban.isActive ? 'Active' : 'Paused'}
                </button>
              </div>
              <h2 className="font-display text-xl font-semibold text-[#2E5126] mb-1">{ban.title}</h2>
              <p className="text-xs text-[#53654D] mb-4">{ban.subtitle}</p>
              <div className="mt-auto pt-3 border-t border-[#2E5126]/8 flex items-center justify-between text-xs">
                <span className="font-mono-tabular text-[#53654D]">{ban.ctaLink}</span>
                <button
                  type="button"
                  onClick={() => {
                    deleteBanner(ban.id);
                    showToast('Banner deleted', 'info');
                  }}
                  className="text-[#53654D] hover:text-red-700"
                  aria-label="Delete banner"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#2E5126]/10">
              <h2 className="font-display text-2xl font-semibold">Add Storefront Banner</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium mb-1">Banner Title *</label>
                <input
                  required
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#2E5126]/20 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Subtitle</label>
                <input
                  type="text"
                  value={form.subtitle}
                  onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#2E5126]/20 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">CTA Label</label>
                  <input
                    type="text"
                    value={form.ctaLabel}
                    onChange={(e) => setForm({ ...form, ctaLabel: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#2E5126]/20 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Placement</label>
                  <select
                    value={form.placement}
                    onChange={(e) =>
                      setForm({ ...form, placement: e.target.value as HeroBanner['placement'] })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#2E5126]/20 text-sm bg-white"
                  >
                    <option value="Homepage Hero">Homepage Hero</option>
                    <option value="Shop Header">Shop Header</option>
                    <option value="Seasonal Promo">Seasonal Promo</option>
                  </select>
                </div>
              </div>
              <label className="flex items-center gap-2 px-3 py-2 rounded-lg border border-dashed border-[#2E5126]/25 text-xs text-[#53654D] cursor-pointer">
                <Upload className="w-4 h-4 text-[#C58917]" />
                <span>Upload banner artwork</span>
                <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
              </label>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-medium border border-[#2E5126]/20"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg text-xs font-medium bg-[#2E5126] text-[#F7F9F4]"
                >
                  Save Banner
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
