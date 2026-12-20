import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  CupSoda,
  ExternalLink,
  RotateCcw,
  Save,
  Search,
  Utensils,
} from 'lucide-react';
import { useStoreData } from '../../context/StoreDataContext';
import { useToast } from '../../context/ToastContext';
import { INITIAL_CATEGORIES } from '../../data/categories';
import {
  CheeseFamily,
  HoneyCategory,
  HoneyPairingProfile,
  PairingIntensity,
  TeaFamily,
} from '../../data/types';
import { SafeImage } from '../../components/common/SafeImage';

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

function arePairingsEqual(a: HoneyPairingProfile, b: HoneyPairingProfile): boolean {
  return (
    a.intensity === b.intensity &&
    a.idealMoment === b.idealMoment &&
    a.cheese.name === b.cheese.name &&
    a.cheese.cheeseFamily === b.cheese.cheeseFamily &&
    a.cheese.pairingNote === b.cheese.pairingNote &&
    a.cheese.garnishTip === b.cheese.garnishTip &&
    a.tea.name === b.tea.name &&
    a.tea.teaFamily === b.tea.teaFamily &&
    a.tea.steepNote === b.tea.steepNote &&
    a.tea.pairingNote === b.tea.pairingNote
  );
}

export const AdminPairingsPage: React.FC = () => {
  const { categories, updateCategory } = useStoreData();
  const { showToast } = useToast();

  const orderedCategories = useMemo(
    () => [...categories].sort((a, b) => a.displayOrder - b.displayOrder),
    [categories]
  );

  const [viewMode, setViewMode] = useState<'editor' | 'matrix'>('editor');
  const [selectedId, setSelectedId] = useState<string>(() => orderedCategories[0]?.id ?? '');
  const [searchQuery, setSearchQuery] = useState('');
  const [intensityFilter, setIntensityFilter] = useState<'all' | PairingIntensity>('all');
  const [drafts, setDrafts] = useState<Record<string, HoneyPairingProfile>>(() => {
    const map: Record<string, HoneyPairingProfile> = {};
    for (const cat of orderedCategories) {
      map[cat.id] = cat.pairingProfile;
    }
    return map;
  });

  // Sync newly added categories without clobbering unsaved edits
  useEffect(() => {
    setDrafts((prev) => {
      const next = { ...prev };
      let changed = false;
      for (const cat of orderedCategories) {
        if (!next[cat.id]) {
          next[cat.id] = cat.pairingProfile;
          changed = true;
        }
      }
      return changed ? next : prev;
    });
    if (orderedCategories.length > 0 && !orderedCategories.some((c) => c.id === selectedId)) {
      setSelectedId(orderedCategories[0].id);
    }
  }, [orderedCategories, selectedId]);

  const filteredCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orderedCategories.filter((cat) => {
      const draft = drafts[cat.id] || cat.pairingProfile;
      if (intensityFilter !== 'all' && draft.intensity !== intensityFilter) return false;
      if (!q) return true;
      const haystack = [
        cat.name,
        cat.originNote,
        draft.intensity,
        draft.cheese.name,
        draft.cheese.cheeseFamily,
        draft.tea.name,
        draft.tea.teaFamily,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [orderedCategories, drafts, intensityFilter, searchQuery]);

  const dirtyIds = useMemo(() => {
    return orderedCategories
      .filter((cat) => {
        const draft = drafts[cat.id];
        return draft && !arePairingsEqual(draft, cat.pairingProfile);
      })
      .map((cat) => cat.id);
  }, [orderedCategories, drafts]);

  const selectedCategory: HoneyCategory | undefined =
    orderedCategories.find((c) => c.id === selectedId) || orderedCategories[0];

  const currentDraft: HoneyPairingProfile | undefined = selectedCategory
    ? drafts[selectedCategory.id] || selectedCategory.pairingProfile
    : undefined;

  const selectedIndex = selectedCategory
    ? orderedCategories.findIndex((c) => c.id === selectedCategory.id)
    : -1;

  const updateCurrentDraft = (updater: (prev: HoneyPairingProfile) => HoneyPairingProfile) => {
    if (!selectedCategory) return;
    setDrafts((prev) => {
      const base = prev[selectedCategory.id] || selectedCategory.pairingProfile;
      return {
        ...prev,
        [selectedCategory.id]: updater(base),
      };
    });
  };

  const handleSaveSingle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCategory || !currentDraft) return;

    const normalized: HoneyPairingProfile = {
      intensity: currentDraft.intensity,
      idealMoment:
        currentDraft.idealMoment.trim() || 'Artisanal tasting board & afternoon tea ritual',
      cheese: {
        name: currentDraft.cheese.name.trim() || 'Aged Farmhouse Cheese',
        cheeseFamily: currentDraft.cheese.cheeseFamily,
        pairingNote:
          currentDraft.cheese.pairingNote.trim() ||
          'Natural floral nectar balances savory cheese richness.',
        garnishTip:
          currentDraft.cheese.garnishTip.trim() || 'Serve with roasted nuts and artisan crackers.',
      },
      tea: {
        name: currentDraft.tea.name.trim() || 'Single-Origin Botanical Tea',
        teaFamily: currentDraft.tea.teaFamily,
        steepNote: currentDraft.tea.steepNote.trim() || '85°C · 3 min steep',
        pairingNote:
          currentDraft.tea.pairingNote.trim() ||
          'Stir into warm tea after steeping to preserve delicate aromatics.',
      },
    };

    updateCategory({
      ...selectedCategory,
      pairingProfile: normalized,
    });
    setDrafts((prev) => ({ ...prev, [selectedCategory.id]: normalized }));
    showToast(`Pairings for "${selectedCategory.name}" published live`, 'success');
  };

  const handleSaveAllDirty = () => {
    if (dirtyIds.length === 0) return;
    let updatedCount = 0;
    for (const id of dirtyIds) {
      const cat = orderedCategories.find((c) => c.id === id);
      const draft = drafts[id];
      if (!cat || !draft) continue;
      updateCategory({ ...cat, pairingProfile: draft });
      updatedCount += 1;
    }
    showToast(
      `Published pairing updates for ${updatedCount} ${updatedCount === 1 ? 'collection' : 'collections'}`,
      'success'
    );
  };

  const handleRestoreDefault = () => {
    if (!selectedCategory) return;
    const baseline =
      INITIAL_CATEGORIES.find((c) => c.id === selectedCategory.id)?.pairingProfile ??
      selectedCategory.pairingProfile;

    setDrafts((prev) => ({
      ...prev,
      [selectedCategory.id]: baseline,
    }));
    updateCategory({
      ...selectedCategory,
      pairingProfile: baseline,
    });
    showToast(`Restored curated pairing defaults for "${selectedCategory.name}"`, 'info');
  };

  const handleDiscardSingle = () => {
    if (!selectedCategory) return;
    setDrafts((prev) => ({
      ...prev,
      [selectedCategory.id]: selectedCategory.pairingProfile,
    }));
    showToast(`Reverted unsaved changes for "${selectedCategory.name}"`, 'info');
  };

  const stepCollection = (delta: number) => {
    if (orderedCategories.length === 0 || selectedIndex < 0) return;
    const nextIdx = (selectedIndex + delta + orderedCategories.length) % orderedCategories.length;
    setSelectedId(orderedCategories[nextIdx].id);
  };

  const isCurrentDirty = Boolean(
    selectedCategory &&
      currentDraft &&
      !arePairingsEqual(currentDraft, selectedCategory.pairingProfile)
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#C58917] mb-1">
            Tasting &amp; Sommelier Curation · All {orderedCategories.length} Collections
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#2E5126]">
            Cheese &amp; Tea Pairing Editor
          </h1>
          <p className="text-xs text-[#53654D] mt-1 max-w-2xl">
            Curate cheese boards, garnish notes, tea rituals, and steep temperatures for every honey harvest. Saved changes publish immediately to the public Honey Pairing Guide and collection pages.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="inline-flex items-center p-1 bg-white border border-[#2E5126]/12 rounded-lg">
            <button
              type="button"
              onClick={() => setViewMode('editor')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'editor'
                  ? 'bg-[#2E5126] text-[#F7F9F4]'
                  : 'text-[#53654D] hover:text-[#2E5126]'
              }`}
            >
              Split Editor
            </button>
            <button
              type="button"
              onClick={() => setViewMode('matrix')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'matrix'
                  ? 'bg-[#2E5126] text-[#F7F9F4]'
                  : 'text-[#53654D] hover:text-[#2E5126]'
              }`}
            >
              All {orderedCategories.length} Matrix
            </button>
          </div>

          <Link
            to="/pairing-guide"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-white border border-[#2E5126]/15 text-[#2E5126] hover:border-[#C58917] hover:text-[#C58917] transition-colors whitespace-nowrap shrink-0"
          >
            <span>Preview Guide</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          {dirtyIds.length > 0 && (
            <button
              type="button"
              onClick={handleSaveAllDirty}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-[#C58917] text-[#F7F9F4] hover:bg-[#2E5126] transition-colors whitespace-nowrap shrink-0"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save All ({dirtyIds.length})</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white border border-[#2E5126]/10 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#53654D] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search collection, cheese, or tea..."
            aria-label="Search collections and pairings"
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#2E5126]/15 text-xs focus:outline-none focus:border-[#C58917]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(['all', ...INTENSITY_OPTIONS] as const).map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => setIntensityFilter(level)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                intensityFilter === level
                  ? 'bg-[#2E5126] text-[#F7F9F4]'
                  : 'bg-[#F7F5F0] text-[#53654D] hover:text-[#2E5126]'
              }`}
            >
              {level === 'all' ? 'All Intensities' : level}
            </button>
          ))}
        </div>
      </div>

      {viewMode === 'matrix' ? (
        /* 9-Collection Overview Matrix */
        <div className="bg-white border border-[#2E5126]/10 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#2E5126]/10 bg-[#F7F9F4]/60 text-[11px] font-semibold text-[#53654D]">
                  <th className="py-3 px-4">#</th>
                  <th className="py-3 px-4">Honey Collection</th>
                  <th className="py-3 px-4">Intensity</th>
                  <th className="py-3 px-4">Cheese Pairing</th>
                  <th className="py-3 px-4">Tea Ritual</th>
                  <th className="py-3 px-4">Steep Guide</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2E5126]/8 text-xs">
                {filteredCategories.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-[#53654D]">
                      No collections match your filter.{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setIntensityFilter('all');
                        }}
                        className="text-[#C58917] font-medium underline ml-1"
                      >
                        Reset filters
                      </button>
                    </td>
                  </tr>
                ) : (
                  filteredCategories.map((cat) => {
                    const draft = drafts[cat.id] || cat.pairingProfile;
                    const dirty = !arePairingsEqual(draft, cat.pairingProfile);
                    return (
                      <tr
                        key={cat.id}
                        className="hover:bg-[#F7F9F4]/45 transition-colors"
                      >
                        <td className="py-3 px-4 font-mono-tabular text-[#53654D]">
                          {String(cat.displayOrder).padStart(2, '0')}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-medium text-[#2E5126]">{cat.name}</div>
                          <div className="text-[11px] text-[#53654D]">
                            {cat.originNote}
                            {dirty && (
                              <span className="text-[#C58917] font-medium"> · Unsaved draft</span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-[#53654D] whitespace-nowrap">
                          {draft.intensity}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-medium text-[#2E5126]">{draft.cheese.name}</div>
                          <div className="text-[11px] text-[#53654D]">
                            {draft.cheese.cheeseFamily}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-medium text-[#2E5126]">{draft.tea.name}</div>
                          <div className="text-[11px] text-[#53654D]">{draft.tea.teaFamily}</div>
                        </td>
                        <td className="py-3 px-4 font-mono-tabular text-[#53654D] whitespace-nowrap">
                          {draft.tea.steepNote}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedId(cat.id);
                              setViewMode('editor');
                            }}
                            className="px-3 py-1.5 rounded-md text-xs font-medium bg-[#2E5126] text-[#F7F9F4] hover:bg-[#C58917] transition-colors whitespace-nowrap"
                          >
                            Edit Pairing
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Split Selector + Detailed Pairing Editor */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Collection List */}
          <div className="lg:col-span-4 bg-white border border-[#2E5126]/10 rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-[#2E5126]/10 flex items-center justify-between">
              <span className="text-xs font-semibold text-[#2E5126]">
                Honey Collections ({filteredCategories.length}/{orderedCategories.length})
              </span>
              {dirtyIds.length > 0 && (
                <span className="text-[11px] font-medium text-[#C58917] font-mono-tabular">
                  {dirtyIds.length} unsaved
                </span>
              )}
            </div>

            {filteredCategories.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#53654D] space-y-2">
                <p>No collections match "{searchQuery}".</p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setIntensityFilter('all');
                  }}
                  className="text-[#C58917] font-medium underline"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="divide-y divide-[#2E5126]/8 max-h-[680px] overflow-y-auto">
                {filteredCategories.map((cat) => {
                  const isSelected = selectedCategory?.id === cat.id;
                  const draft = drafts[cat.id] || cat.pairingProfile;
                  const dirty = !arePairingsEqual(draft, cat.pairingProfile);
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedId(cat.id)}
                      className={`w-full text-left px-4 py-3.5 transition-colors flex items-start gap-3 ${
                        isSelected
                          ? 'bg-[#F7F9F4] text-[#2E5126]'
                          : 'hover:bg-[#F7F5F0]/70 text-[#2E5126]'
                      }`}
                    >
                      <span
                        className={`font-mono-tabular text-xs font-semibold pt-0.5 shrink-0 ${
                          isSelected ? 'text-[#C58917]' : 'text-[#53654D]'
                        }`}
                      >
                        {String(cat.displayOrder).padStart(2, '0')}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold truncate">{cat.name}</span>
                          {dirty ? (
                            <span className="text-[11px] font-medium text-[#C58917] shrink-0">
                              Edited
                            </span>
                          ) : (
                            <Check className="w-3.5 h-3.5 text-[#4F773E] shrink-0 opacity-75" />
                          )}
                        </div>
                        <p className="text-[11px] text-[#53654D] truncate mt-0.5">
                          {draft.cheese.name} · {draft.tea.name}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Pairing Detail Form */}
          <div className="lg:col-span-8">
            {selectedCategory && currentDraft ? (
              <form
                onSubmit={handleSaveSingle}
                className="bg-white border border-[#2E5126]/10 rounded-xl p-5 sm:p-7 space-y-6"
              >
                {/* Collection Banner Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#2E5126]/10">
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-16 h-16 rounded-xl overflow-hidden border border-[#2E5126]/10 shrink-0">
                      <SafeImage
                        src={selectedCategory.image}
                        alt={selectedCategory.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs text-[#53654D]">
                        <span className="font-mono-tabular font-semibold text-[#C58917]">
                          Collection {String(selectedCategory.displayOrder).padStart(2, '0')}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{selectedCategory.originNote}</span>
                        <span aria-hidden="true">·</span>
                        <span className={selectedCategory.isActive ? 'text-[#4F773E]' : 'text-red-700'}>
                          {selectedCategory.isActive ? 'Active' : 'Hidden'}
                        </span>
                      </div>
                      <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#2E5126] truncate">
                        {selectedCategory.name}
                      </h2>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => stepCollection(-1)}
                      aria-label="Previous collection"
                      className="p-2 rounded-lg border border-[#2E5126]/15 text-[#2E5126] hover:border-[#C58917] hover:text-[#C58917] transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => stepCollection(1)}
                      aria-label="Next collection"
                      className="p-2 rounded-lg border border-[#2E5126]/15 text-[#2E5126] hover:border-[#C58917] hover:text-[#C58917] transition-colors"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Overall Tasting Profile */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#2E5126] mb-1.5">
                      Flavor Intensity
                    </label>
                    <select
                      value={currentDraft.intensity}
                      onChange={(e) =>
                        updateCurrentDraft((prev) => ({
                          ...prev,
                          intensity: e.target.value as PairingIntensity,
                        }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 text-sm bg-white focus:outline-none focus:border-[#C58917]"
                    >
                      {INTENSITY_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#2E5126] mb-1.5">
                      Ideal Serving Moment
                    </label>
                    <input
                      type="text"
                      value={currentDraft.idealMoment}
                      onChange={(e) =>
                        updateCurrentDraft((prev) => ({
                          ...prev,
                          idealMoment: e.target.value,
                        }))
                      }
                      placeholder="e.g., Sunset aperitif & quiet afternoon pot"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 text-sm focus:outline-none focus:border-[#C58917]"
                    />
                  </div>
                </div>

                {/* Cheese Pairing Section */}
                <div className="pt-5 border-t border-[#2E5126]/10 space-y-4">
                  <div className="flex items-center gap-2 text-[#2E5126]">
                    <Utensils className="w-4 h-4 text-[#C58917]" />
                    <h3 className="font-display text-xl font-semibold">Cheese Board Pairing</h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#2E5126] mb-1.5">
                        Recommended Cheese *
                      </label>
                      <input
                        required
                        type="text"
                        value={currentDraft.cheese.name}
                        onChange={(e) =>
                          updateCurrentDraft((prev) => ({
                            ...prev,
                            cheese: { ...prev.cheese, name: e.target.value },
                          }))
                        }
                        placeholder="e.g., Triple-Crème Brie de Meaux"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 text-sm focus:outline-none focus:border-[#C58917]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#2E5126] mb-1.5">
                        Cheese Family
                      </label>
                      <select
                        value={currentDraft.cheese.cheeseFamily}
                        onChange={(e) =>
                          updateCurrentDraft((prev) => ({
                            ...prev,
                            cheese: {
                              ...prev.cheese,
                              cheeseFamily: e.target.value as CheeseFamily,
                            },
                          }))
                        }
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 text-sm bg-white focus:outline-none focus:border-[#C58917]"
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
                    <label className="block text-xs font-medium text-[#2E5126] mb-1.5">
                      Cheese Tasting Note
                    </label>
                    <textarea
                      rows={3}
                      value={currentDraft.cheese.pairingNote}
                      onChange={(e) =>
                        updateCurrentDraft((prev) => ({
                          ...prev,
                          cheese: { ...prev.cheese, pairingNote: e.target.value },
                        }))
                      }
                      placeholder="Explain why this honey's acidity, sweetness, or texture complements the cheese..."
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 text-sm focus:outline-none focus:border-[#C58917]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#2E5126] mb-1.5">
                      Board Garnish &amp; Accompaniment Tip
                    </label>
                    <input
                      type="text"
                      value={currentDraft.cheese.garnishTip}
                      onChange={(e) =>
                        updateCurrentDraft((prev) => ({
                          ...prev,
                          cheese: { ...prev.cheese, garnishTip: e.target.value },
                        }))
                      }
                      placeholder="e.g., Warm fig sourdough, toasted Marcona almonds & crisp pear"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 text-sm focus:outline-none focus:border-[#C58917]"
                    />
                  </div>
                </div>

                {/* Tea Ritual Section */}
                <div className="pt-5 border-t border-[#2E5126]/10 space-y-4">
                  <div className="flex items-center gap-2 text-[#2E5126]">
                    <CupSoda className="w-4 h-4 text-[#4F773E]" />
                    <h3 className="font-display text-xl font-semibold">Tea Ritual Pairing</h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#2E5126] mb-1.5">
                        Recommended Tea *
                      </label>
                      <input
                        required
                        type="text"
                        value={currentDraft.tea.name}
                        onChange={(e) =>
                          updateCurrentDraft((prev) => ({
                            ...prev,
                            tea: { ...prev.tea, name: e.target.value },
                          }))
                        }
                        placeholder="e.g., Silver Needle White"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 text-sm focus:outline-none focus:border-[#C58917]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#2E5126] mb-1.5">
                        Tea Family
                      </label>
                      <select
                        value={currentDraft.tea.teaFamily}
                        onChange={(e) =>
                          updateCurrentDraft((prev) => ({
                            ...prev,
                            tea: { ...prev.tea, teaFamily: e.target.value as TeaFamily },
                          }))
                        }
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 text-sm bg-white focus:outline-none focus:border-[#C58917]"
                      >
                        {TEA_FAMILY_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#2E5126] mb-1.5">
                        Steep Temp &amp; Time
                      </label>
                      <input
                        type="text"
                        value={currentDraft.tea.steepNote}
                        onChange={(e) =>
                          updateCurrentDraft((prev) => ({
                            ...prev,
                            tea: { ...prev.tea, steepNote: e.target.value },
                          }))
                        }
                        placeholder="85°C · 3 min steep"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 text-sm font-mono-tabular focus:outline-none focus:border-[#C58917]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#2E5126] mb-1.5">
                      Tea Pairing Note
                    </label>
                    <textarea
                      rows={3}
                      value={currentDraft.tea.pairingNote}
                      onChange={(e) =>
                        updateCurrentDraft((prev) => ({
                          ...prev,
                          tea: { ...prev.tea, pairingNote: e.target.value },
                        }))
                      }
                      placeholder="Describe when to stir in the honey and how the aromatics interact..."
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 text-sm focus:outline-none focus:border-[#C58917]"
                    />
                  </div>
                </div>

                {/* Action Footer */}
                <div className="pt-5 border-t border-[#2E5126]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleRestoreDefault}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-[#2E5126]/15 text-[#53654D] hover:text-[#2E5126] hover:border-[#2E5126]/30 transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Restore Default</span>
                    </button>
                    {isCurrentDirty && (
                      <button
                        type="button"
                        onClick={handleDiscardSingle}
                        className="px-3.5 py-2 rounded-lg text-xs font-medium text-[#53654D] hover:text-[#2E5126] transition-colors"
                      >
                        Discard Draft
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <Link
                      to={`/pairing-guide?collection=${selectedCategory.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-medium border border-[#2E5126]/20 text-[#2E5126] hover:border-[#C58917] hover:text-[#C58917] transition-colors"
                    >
                      <span>View Live Card</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-medium bg-[#2E5126] text-[#F7F9F4] hover:bg-[#C58917] transition-colors"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Save Pairing</span>
                    </button>
                  </div>
                </div>
              </form>
            ) : (
              <div className="bg-white border border-[#2E5126]/10 rounded-xl p-10 text-center text-sm text-[#53654D]">
                Select a honey collection to edit its cheese and tea pairing recommendations.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
