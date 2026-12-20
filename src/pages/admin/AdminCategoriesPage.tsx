import React, { useState } from 'react';
import { Edit2, Plus, Trash2, Upload, X } from 'lucide-react';
import { useStoreData } from '../../context/StoreDataContext';
import { useToast } from '../../context/ToastContext';
import {
  CategoryAnimationStyle,
  CheeseFamily,
  HoneyCategory,
  PairingIntensity,
  TeaFamily,
} from '../../data/types';
import { IMAGE_ASSETS } from '../../data/categories';
import { slugify } from '../../utils/formatters';
import { SafeImage } from '../../components/common/SafeImage';

const ANIMATION_OPTIONS: CategoryAnimationStyle[] = [
  'silk-lift',
  'curtain-reveal',
  'glide-horizontal',
  'hex-zoom',
  'editorial-split',
  'drift-parallax',
  'aperture-unveil',
  'cascade-flow',
  'golden-horizon',
];

const INTENSITY_OPTIONS: PairingIntensity[] = [
  'Delicate Floral',
  'Velvety & Botanical',
  'Deep & Woodland',
];

const CHEESE_FAMILY_OPTIONS: CheeseFamily[] = [
  'Soft & Bloomy',
  'Aged & Nutty',
  'Fresh & Tangy',
  'Bold & Blue',
];

const TEA_FAMILY_OPTIONS: TeaFamily[] = [
  'White & Green',
  'Floral Oolong',
  'Rich Black',
  'Spiced & Herbal',
];

export const AdminCategoriesPage: React.FC = () => {
  const { categories, products, addCategory, updateCategory, deleteCategory } = useStoreData();
  const { showToast } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: '',
    subtitle: '',
    shortDescription: '',
    longDescription: '',
    image: IMAGE_ASSETS.wildflower,
    originNote: '',
    harvestSeason: '',
    animationStyle: 'silk-lift' as CategoryAnimationStyle,
    isActive: true,
    intensity: 'Velvety & Botanical' as PairingIntensity,
    idealMoment: '',
    cheeseName: '',
    cheeseFamily: 'Soft & Bloomy' as CheeseFamily,
    cheesePairingNote: '',
    cheeseGarnishTip: '',
    teaName: '',
    teaFamily: 'Floral Oolong' as TeaFamily,
    teaSteepNote: '',
    teaPairingNote: '',
  });

  const openAdd = () => {
    setEditingId(null);
    setForm({
      name: '',
      subtitle: 'Custom Honey Collection',
      shortDescription: '',
      longDescription: '',
      image: IMAGE_ASSETS.wildflower,
      originNote: 'Single-Origin Apiaries',
      harvestSeason: 'Seasonal Harvest',
      animationStyle: 'silk-lift',
      isActive: true,
      intensity: 'Velvety & Botanical',
      idealMoment: 'Afternoon cheese board & quiet tea ritual',
      cheeseName: 'Aged Comté or Creamy Brie',
      cheeseFamily: 'Soft & Bloomy',
      cheesePairingNote: 'Warm floral honey lifts creamy dairy textures without overpowering.',
      cheeseGarnishTip: 'Serve with toasted walnuts and crusty sourdough.',
      teaName: 'First-Flush Darjeeling or Oolong',
      teaFamily: 'Floral Oolong',
      teaSteepNote: '88°C · 3 min steep',
      teaPairingNote: 'Stir half a teaspoon once brewed tea cools slightly.',
    });
    setModalOpen(true);
  };

  const openEdit = (cat: HoneyCategory) => {
    setEditingId(cat.id);
    setForm({
      name: cat.name,
      subtitle: cat.subtitle,
      shortDescription: cat.shortDescription,
      longDescription: cat.longDescription,
      image: cat.image,
      originNote: cat.originNote,
      harvestSeason: cat.harvestSeason,
      animationStyle: cat.animationStyle,
      isActive: cat.isActive,
      intensity: cat.pairingProfile.intensity,
      idealMoment: cat.pairingProfile.idealMoment,
      cheeseName: cat.pairingProfile.cheese.name,
      cheeseFamily: cat.pairingProfile.cheese.cheeseFamily,
      cheesePairingNote: cat.pairingProfile.cheese.pairingNote,
      cheeseGarnishTip: cat.pairingProfile.cheese.garnishTip,
      teaName: cat.pairingProfile.tea.name,
      teaFamily: cat.pairingProfile.tea.teaFamily,
      teaSteepNote: cat.pairingProfile.tea.steepNote,
      teaPairingNote: cat.pairingProfile.tea.pairingNote,
    });
    setModalOpen(true);
  };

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;

    const pairingProfile = {
      intensity: form.intensity,
      idealMoment: form.idealMoment.trim() || 'Artisanal tasting board & tea ritual',
      cheese: {
        name: form.cheeseName.trim() || 'Aged Farmhouse Cheddar',
        cheeseFamily: form.cheeseFamily,
        pairingNote:
          form.cheesePairingNote.trim() ||
          'Natural floral nectar balances savory cheese complexity.',
        garnishTip:
          form.cheeseGarnishTip.trim() || 'Serve with roasted nuts and crisp apple slices.',
      },
      tea: {
        name: form.teaName.trim() || 'Single-Origin Botanical Tea',
        teaFamily: form.teaFamily,
        steepNote: form.teaSteepNote.trim() || '85°C · 3 min steep',
        pairingNote:
          form.teaPairingNote.trim() ||
          'Add after steeping to preserve delicate raw honey aromatics.',
      },
    };

    if (editingId) {
      const existing = categories.find((c) => c.id === editingId);
      if (!existing) return;
      updateCategory({
        ...existing,
        name: form.name.trim(),
        subtitle: form.subtitle.trim(),
        shortDescription: form.shortDescription.trim(),
        longDescription: form.longDescription.trim() || form.shortDescription.trim(),
        image: form.image,
        originNote: form.originNote.trim(),
        harvestSeason: form.harvestSeason.trim(),
        animationStyle: form.animationStyle,
        isActive: form.isActive,
        pairingProfile,
      });
      showToast(`Category "${form.name}" & pairings updated live on storefront`, 'success');
    } else {
      const newCat: HoneyCategory = {
        id: `cat-${Date.now()}`,
        slug: slugify(form.name) || `honey-category-${categories.length + 1}`,
        name: form.name.trim(),
        subtitle: form.subtitle.trim() || 'Editable Collection',
        shortDescription: form.shortDescription.trim(),
        longDescription: form.longDescription.trim() || form.shortDescription.trim(),
        image: form.image,
        accentHex: '#E6A817',
        surfaceHex: '#F7F9F4',
        textTone: 'dark',
        animationStyle: form.animationStyle,
        showBeeAccent: true,
        showHoneyDripAfter: false,
        isActive: form.isActive,
        displayOrder: categories.length + 1,
        originNote: form.originNote.trim() || 'The Natural Store Apiaries',
        harvestSeason: form.harvestSeason.trim() || 'Seasonal',
        pairingProfile,
      };
      addCategory(newCat);
      showToast(`Added category "${newCat.name}"`, 'success');
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#C58917] mb-1">Dynamic Nine-Category Architecture</p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#2E5126]">
            Honey Categories ({categories.length})
          </h1>
          <p className="text-xs text-[#53654D] mt-1">
            Rename categories or curate Cheese & Tea pairings below—updates sync instantly across Shop, Categories, and the Pairing Guide.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-medium bg-[#2E5126] text-[#F7F9F4] hover:bg-[#C58917] self-start"
        >
          <Plus className="w-4 h-4" />
          <span>Add Category</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {categories.map((cat) => {
          const count = products.filter((p) => p.categoryId === cat.id).length;
          return (
            <div
              key={cat.id}
              className="bg-white border border-[#2E5126]/10 rounded-xl overflow-hidden flex flex-col"
            >
              <div className="aspect-[16/9] relative overflow-hidden">
                <SafeImage src={cat.image} alt={cat.name} className="w-full h-full object-cover" />
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-mono-tabular text-[#53654D]">
                    #{String(cat.displayOrder).padStart(2, '0')} · {count} products
                  </span>
                  <button
                    type="button"
                    onClick={() => updateCategory({ ...cat, isActive: !cat.isActive })}
                    className={`font-medium ${cat.isActive ? 'text-[#4F773E]' : 'text-red-700'}`}
                  >
                    {cat.isActive ? 'Active' : 'Inactive'}
                  </button>
                </div>
                <h2 className="font-display text-xl font-semibold text-[#2E5126] mb-1">
                  {cat.name}
                </h2>
                <p className="text-xs text-[#53654D] line-clamp-2 mb-3">{cat.shortDescription}</p>
                <p className="text-[11px] text-[#53654D] border-t border-[#2E5126]/8 pt-2.5 mb-3 truncate">
                  <span className="font-medium text-[#2E5126]">Pairings:</span>{' '}
                  {cat.pairingProfile.cheese.name} · {cat.pairingProfile.tea.name}
                </p>
                <div className="mt-auto pt-3 border-t border-[#2E5126]/8 flex items-center justify-between text-xs">
                  <span className="font-mono-tabular text-[#53654D]">Anim: {cat.animationStyle}</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(cat)}
                      className="inline-flex items-center gap-1 text-[#2E5126] hover:text-[#C58917] font-medium"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        deleteCategory(cat.id);
                        showToast(`Deleted category "${cat.name}"`, 'info');
                      }}
                      className="inline-flex items-center gap-1 text-[#53654D] hover:text-red-700"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#2E5126]/10">
              <h2 className="font-display text-2xl font-semibold text-[#2E5126]">
                {editingId ? 'Edit Category' : 'Add New Category'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1.5">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium mb-1">Category Name *</label>
                <input
                  required
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g., Kashmiri Acacia Honey"
                  className="w-full px-3 py-2 rounded-lg border border-[#2E5126]/20 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Subtitle / Kicker</label>
                  <input
                    type="text"
                    value={form.subtitle}
                    onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#2E5126]/20 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Scroll Animation Style</label>
                  <select
                    value={form.animationStyle}
                    onChange={(e) =>
                      setForm({ ...form, animationStyle: e.target.value as CategoryAnimationStyle })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#2E5126]/20 text-sm bg-white"
                  >
                    {ANIMATION_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Short Description</label>
                <textarea
                  rows={2}
                  value={form.shortDescription}
                  onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#2E5126]/20 text-sm"
                />
              </div>

              <fieldset className="p-4 rounded-xl bg-[#F7F9F4]/60 border border-[#2E5126]/12 space-y-4">
                <legend className="px-1.5 text-xs font-semibold text-[#C58917]">
                  Cheese & Tea Pairing Recommendations
                </legend>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium mb-1">Tasting Intensity</label>
                    <select
                      value={form.intensity}
                      onChange={(e) =>
                        setForm({ ...form, intensity: e.target.value as PairingIntensity })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[#2E5126]/20 text-sm bg-white"
                    >
                      {INTENSITY_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Ideal Serving Moment</label>
                    <input
                      type="text"
                      value={form.idealMoment}
                      onChange={(e) => setForm({ ...form, idealMoment: e.target.value })}
                      placeholder="e.g., Sunset aperitif & quiet afternoon pot"
                      className="w-full px-3 py-2 rounded-lg border border-[#2E5126]/20 text-sm bg-white"
                    />
                  </div>
                </div>

                <div className="pt-2 border-t border-[#2E5126]/10 space-y-3">
                  <p className="text-xs font-semibold text-[#2E5126]">Cheese Pairing</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium mb-1">Recommended Cheese</label>
                      <input
                        type="text"
                        value={form.cheeseName}
                        onChange={(e) => setForm({ ...form, cheeseName: e.target.value })}
                        placeholder="e.g., Triple-Crème Brie de Meaux"
                        className="w-full px-3 py-2 rounded-lg border border-[#2E5126]/20 text-sm bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">Cheese Family</label>
                      <select
                        value={form.cheeseFamily}
                        onChange={(e) =>
                          setForm({ ...form, cheeseFamily: e.target.value as CheeseFamily })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-[#2E5126]/20 text-sm bg-white"
                      >
                        {CHEESE_FAMILY_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Cheese Tasting Note</label>
                    <textarea
                      rows={2}
                      value={form.cheesePairingNote}
                      onChange={(e) => setForm({ ...form, cheesePairingNote: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[#2E5126]/20 text-sm bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Board Garnish Tip</label>
                    <input
                      type="text"
                      value={form.cheeseGarnishTip}
                      onChange={(e) => setForm({ ...form, cheeseGarnishTip: e.target.value })}
                      placeholder="e.g., Warm fig sourdough & crushed pistachios"
                      className="w-full px-3 py-2 rounded-lg border border-[#2E5126]/20 text-sm bg-white"
                    />
                  </div>
                </div>

                <div className="pt-2 border-t border-[#2E5126]/10 space-y-3">
                  <p className="text-xs font-semibold text-[#2E5126]">Tea Ritual</p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-medium mb-1">Recommended Tea</label>
                      <input
                        type="text"
                        value={form.teaName}
                        onChange={(e) => setForm({ ...form, teaName: e.target.value })}
                        placeholder="e.g., Silver Needle White"
                        className="w-full px-3 py-2 rounded-lg border border-[#2E5126]/20 text-sm bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">Tea Family</label>
                      <select
                        value={form.teaFamily}
                        onChange={(e) =>
                          setForm({ ...form, teaFamily: e.target.value as TeaFamily })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-[#2E5126]/20 text-sm bg-white"
                      >
                        {TEA_FAMILY_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">Steep Temp & Time</label>
                      <input
                        type="text"
                        value={form.teaSteepNote}
                        onChange={(e) => setForm({ ...form, teaSteepNote: e.target.value })}
                        placeholder="85°C · 3 min steep"
                        className="w-full px-3 py-2 rounded-lg border border-[#2E5126]/20 text-sm bg-white"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Tea Pairing Note</label>
                    <textarea
                      rows={2}
                      value={form.teaPairingNote}
                      onChange={(e) => setForm({ ...form, teaPairingNote: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[#2E5126]/20 text-sm bg-white"
                    />
                  </div>
                </div>
              </fieldset>

              <div>
                <label className="block text-xs font-medium mb-1">Category Image</label>
                <label className="flex items-center gap-2 px-3 py-2 rounded-lg border border-dashed border-[#2E5126]/25 text-xs text-[#53654D] cursor-pointer">
                  <Upload className="w-4 h-4 text-[#C58917]" />
                  <span>Upload replacement image</span>
                  <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
                </label>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  className="accent-[#2E5126]"
                />
                <span>Active (Visible on Storefront)</span>
              </label>

              <div className="flex justify-end gap-3 pt-3 border-t border-[#2E5126]/10">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-medium border border-[#2E5126]/20"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg text-xs font-medium bg-[#2E5126] text-[#F7F9F4] hover:bg-[#C58917]"
                >
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
