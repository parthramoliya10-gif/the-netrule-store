import React, { useState } from 'react';
import { Edit2, Plus, Search, Star, Trash2, Upload, X } from 'lucide-react';
import { useStoreData } from '../../context/StoreDataContext';
import { useToast } from '../../context/ToastContext';
import { HoneyProduct } from '../../data/types';
import { IMAGE_ASSETS } from '../../data/categories';
import { formatCurrency, slugify } from '../../utils/formatters';
import { SafeImage } from '../../components/common/SafeImage';

export const AdminProductsPage: React.FC = () => {
  const { products, categories, addProduct, updateProduct, deleteProduct } = useStoreData();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: '',
    description: '',
    shortDescription: '',
    categoryId: categories[0]?.id || 'cat-01',
    originalPrice: 1000,
    sellingPrice: 850,
    weight: '500g Glass Jar',
    stock: 25,
    status: 'Active' as HoneyProduct['status'],
    featured: false,
    image: IMAGE_ASSETS.wildflower,
  });

  const filtered = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase());
    const matchesCat = categoryFilter === 'all' || p.categoryId === categoryFilter;
    return matchesSearch && matchesCat;
  });

  const openAddModal = () => {
    setEditingId(null);
    setForm({
      name: '',
      description: '',
      shortDescription: '',
      categoryId: categories[0]?.id || 'cat-01',
      originalPrice: 1050,
      sellingPrice: 890,
      weight: '500g Glass Jar',
      stock: 30,
      status: 'Active',
      featured: false,
      image: IMAGE_ASSETS.wildflower,
    });
    setModalOpen(true);
  };

  const openEditModal = (prod: HoneyProduct) => {
    setEditingId(prod.id);
    setForm({
      name: prod.name,
      description: prod.description,
      shortDescription: prod.shortDescription,
      categoryId: prod.categoryId,
      originalPrice: prod.originalPrice,
      sellingPrice: prod.sellingPrice,
      weight: prod.weight,
      stock: prod.stock,
      status: prod.status,
      featured: prod.featured,
      image: prod.images[0] || IMAGE_ASSETS.wildflower,
    });
    setModalOpen(true);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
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
    if (!form.name.trim()) return;
    const cat = categories.find((c) => c.id === form.categoryId);

    if (editingId) {
      const existing = products.find((p) => p.id === editingId);
      if (!existing) return;
      updateProduct({
        ...existing,
        name: form.name.trim(),
        slug: slugify(form.name),
        description: form.description.trim() || existing.description,
        shortDescription: form.shortDescription.trim() || form.description.slice(0, 110),
        categoryId: form.categoryId,
        categoryName: cat?.name || existing.categoryName,
        originalPrice: Number(form.originalPrice),
        sellingPrice: Number(form.sellingPrice),
        weight: form.weight.trim(),
        stock: Number(form.stock),
        status: form.status,
        featured: form.featured,
        images: [form.image, ...existing.images.slice(1)],
      });
      showToast(`Updated ${form.name}`, 'success');
    } else {
      const newProd: HoneyProduct = {
        id: `prod-${Date.now()}`,
        sku: `AUR-${Math.floor(1000 + Math.random() * 9000)}`,
        slug: `${slugify(form.name)}-${Date.now().toString().slice(-3)}`,
        name: form.name.trim(),
        categoryId: form.categoryId,
        categoryName: cat?.name || 'Demo Category 01',
        shortDescription:
          form.shortDescription.trim() ||
          form.description.trim().slice(0, 110) ||
          'Artisanal single-origin raw honey batch.',
        description:
          form.description.trim() ||
          'Cold-extracted raw artisanal honey bottled in UV-shielded reusable glass.',
        originalPrice: Number(form.originalPrice),
        sellingPrice: Number(form.sellingPrice),
        weight: form.weight.trim() || '500g Glass Jar',
        rating: 4.8,
        reviewCount: 1,
        stock: Number(form.stock),
        status: form.status,
        featured: form.featured,
        bestSeller: form.featured,
        images: [form.image],
        specifications: [
          { label: 'Net Weight', value: form.weight.trim() || '500 g' },
          { label: 'Extraction', value: 'Cold-Spun Raw' },
        ],
        tastingNotes: 'Rich natural floral warmth',
        harvestBatch: `Batch #${new Date().getFullYear()}-NEW`,
      };
      addProduct(newProd);
      showToast(`Added product ${newProd.name}`, 'success');
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#C58917] mb-1">Catalog Management</p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#2E5126]">
            Products ({products.length})
          </h1>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-medium bg-[#2E5126] text-[#F7F9F4] hover:bg-[#C58917] transition-colors self-start"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Product</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white border border-[#2E5126]/10 rounded-xl p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#53654D] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by product name or SKU..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#2E5126]/15 text-sm focus:outline-none focus:border-[#C58917]"
          />
        </div>
        <select
          aria-label="Filter by category"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 rounded-lg border border-[#2E5126]/15 text-xs font-medium text-[#2E5126] bg-white"
        >
          <option value="all">All Nine Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Products Data Table */}
      <div className="bg-white border border-[#2E5126]/10 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F7F5F0] text-[#53654D] border-b border-[#2E5126]/10">
              <tr>
                <th className="px-5 py-3.5 font-medium">Product</th>
                <th className="px-5 py-3.5 font-medium">Category</th>
                <th className="px-5 py-3.5 font-medium text-right">MRP / Selling</th>
                <th className="px-5 py-3.5 font-medium text-right">Stock</th>
                <th className="px-5 py-3.5 font-medium">Status</th>
                <th className="px-5 py-3.5 font-medium text-center">Featured</th>
                <th className="px-5 py-3.5 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2E5126]/8">
              {filtered.map((prod) => (
                <tr key={prod.id} className="hover:bg-[#F7F9F4]/40">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-10 rounded-md overflow-hidden shrink-0">
                        <SafeImage src={prod.images[0]} alt={prod.name} className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <p className="font-semibold text-sm text-[#2E5126]">{prod.name}</p>
                        <p className="text-[11px] font-mono-tabular text-[#53654D]">
                          {prod.sku} · {prod.weight}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-[#53654D] max-w-[180px] truncate">
                    {prod.categoryName}
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono-tabular whitespace-nowrap">
                    <span className="font-semibold text-[#2E5126]">
                      {formatCurrency(prod.sellingPrice)}
                    </span>
                    <span className="text-[#53654D] line-through ml-1.5">
                      {formatCurrency(prod.originalPrice)}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono-tabular font-medium">
                    <span className={prod.stock <= 12 ? 'text-amber-700' : 'text-[#2E5126]'}>
                      {prod.stock}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 font-medium">
                    <span
                      className={
                        prod.status === 'Active'
                          ? 'text-[#4F773E]'
                          : prod.status === 'Draft'
                          ? 'text-[#53654D]'
                          : 'text-red-700'
                      }
                    >
                      {prod.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-center">
                    <button
                      type="button"
                      onClick={() => updateProduct({ ...prod, featured: !prod.featured })}
                      aria-label={`Toggle featured for ${prod.name}`}
                      className={`p-1.5 rounded-md ${
                        prod.featured ? 'text-[#E6A817]' : 'text-[#2E5126]/25 hover:text-[#2E5126]/60'
                      }`}
                    >
                      <Star className={`w-4 h-4 ${prod.featured ? 'fill-current' : ''}`} />
                    </button>
                  </td>
                  <td className="px-5 py-3.5 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openEditModal(prod)}
                      className="p-1.5 text-[#53654D] hover:text-[#2E5126]"
                      aria-label={`Edit ${prod.name}`}
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        deleteProduct(prod.id);
                        showToast(`Deleted ${prod.name}`, 'info');
                      }}
                      className="p-1.5 text-[#53654D] hover:text-red-700 ml-1"
                      aria-label={`Delete ${prod.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Product Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-7 max-h-[90vh] overflow-y-auto space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#2E5126]/10">
              <h2 className="font-display text-2xl font-semibold text-[#2E5126]">
                {editingId ? 'Edit Honey Product' : 'Add New Honey Product'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1.5">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">Product Name *</label>
                  <input
                    required
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#2E5126]/20 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Category *</label>
                  <select
                    value={form.categoryId}
                    onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#2E5126]/20 text-sm bg-white"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Short Description</label>
                <input
                  type="text"
                  value={form.shortDescription}
                  onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#2E5126]/20 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Full Description</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#2E5126]/20 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Original Price (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={form.originalPrice}
                    onChange={(e) => setForm({ ...form, originalPrice: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg border border-[#2E5126]/20 text-sm font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Discount Price (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={form.sellingPrice}
                    onChange={(e) => setForm({ ...form, sellingPrice: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg border border-[#2E5126]/20 text-sm font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Stock Qty</label>
                  <input
                    type="number"
                    min={0}
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg border border-[#2E5126]/20 text-sm font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value as HoneyProduct['status'] })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#2E5126]/20 text-sm bg-white"
                  >
                    <option value="Active">Active</option>
                    <option value="Draft">Draft</option>
                    <option value="Out of Stock">Out of Stock</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                <div>
                  <label className="block text-xs font-medium mb-1">Pack Weight</label>
                  <input
                    type="text"
                    value={form.weight}
                    onChange={(e) => setForm({ ...form, weight: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#2E5126]/20 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">Product Image Upload</label>
                  <label className="flex items-center gap-2 px-3 py-2 rounded-lg border border-dashed border-[#2E5126]/25 text-xs text-[#53654D] hover:border-[#C58917] cursor-pointer">
                    <Upload className="w-4 h-4 text-[#C58917]" />
                    <span>Upload image preview (Supabase Storage in Phase 2)</span>
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-20 h-16 rounded-lg overflow-hidden border border-[#2E5126]/10">
                  <SafeImage src={form.image} alt="Preview" className="w-full h-full object-cover" />
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-medium text-[#2E5126] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                    className="accent-[#2E5126]"
                  />
                  <span>Mark as Featured Product on Storefront</span>
                </label>
              </div>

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
                  {editingId ? 'Save Product Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
