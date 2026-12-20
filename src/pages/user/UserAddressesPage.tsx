import React, { useState } from 'react';
import { MapPin, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { SavedAddress } from '../../data/types';
import { isValidIndianMobile, isValidPincode } from '../../utils/validators';

export const UserAddressesPage: React.FC = () => {
  const { user, saveAddress, deleteAddress } = useAuth();
  const { showToast } = useToast();

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<Omit<SavedAddress, 'id'>>({
    label: 'Home',
    fullName: user?.fullName || '',
    mobile: user?.mobile || '',
    addressLine: '',
    city: '',
    state: '',
    pincode: '',
    isDefault: false,
  });
  const [error, setError] = useState('');

  if (!user) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.fullName.trim() || !form.addressLine.trim() || !form.city.trim() || !form.state.trim()) {
      setError('Please complete all required address fields.');
      return;
    }
    if (!isValidIndianMobile(form.mobile)) {
      setError('Enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (!isValidPincode(form.pincode)) {
      setError('Enter a valid 6-digit Indian pincode.');
      return;
    }

    saveAddress({
      ...form,
      id: `addr-${Date.now()}`,
      isDefault: form.isDefault || user.addresses.length === 0,
    });
    setShowForm(false);
    setForm({
      label: 'Home',
      fullName: user.fullName,
      mobile: user.mobile,
      addressLine: '',
      city: '',
      state: '',
      pincode: '',
      isDefault: false,
    });
    showToast('Delivery address saved', 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#C58917] mb-1">Delivery Locations</p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#2E5126]">
            Saved Addresses
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((s) => !s)}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-medium bg-[#2E5126] text-[#F7F9F4] hover:bg-[#C58917] transition-colors self-start"
        >
          <Plus className="w-4 h-4" />
          <span>{showForm ? 'Close Form' : 'Add New Address'}</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-[#2E5126]/10 rounded-2xl p-6 space-y-4 max-w-2xl"
        >
          <h2 className="font-display text-2xl font-semibold text-[#2E5126]">New Delivery Address</h2>
          {error && <p className="text-xs text-red-700">{error}</p>}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Label</label>
              <input
                type="text"
                value={form.label}
                onChange={(e) => setForm({ ...form, label: e.target.value })}
                placeholder="Home / Office"
                className="w-full px-3 py-2 rounded-lg border border-[#2E5126]/20 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Recipient Name</label>
              <input
                type="text"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#2E5126]/20 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Mobile</label>
              <input
                type="tel"
                maxLength={10}
                value={form.mobile}
                onChange={(e) => setForm({ ...form, mobile: e.target.value.replace(/\D/g, '') })}
                className="w-full px-3 py-2 rounded-lg border border-[#2E5126]/20 text-sm font-mono-tabular"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Street Address</label>
            <input
              type="text"
              value={form.addressLine}
              onChange={(e) => setForm({ ...form, addressLine: e.target.value })}
              placeholder="House / Flat, Society, Road"
              className="w-full px-3 py-2 rounded-lg border border-[#2E5126]/20 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">City</label>
              <input
                type="text"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#2E5126]/20 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">State</label>
              <input
                type="text"
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#2E5126]/20 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Pincode</label>
              <input
                type="text"
                maxLength={6}
                value={form.pincode}
                onChange={(e) => setForm({ ...form, pincode: e.target.value.replace(/\D/g, '') })}
                className="w-full px-3 py-2 rounded-lg border border-[#2E5126]/20 text-sm font-mono-tabular"
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-[#2E5126] cursor-pointer">
            <input
              type="checkbox"
              checked={form.isDefault}
              onChange={(e) => setForm({ ...form, isDefault: e.target.checked })}
              className="accent-[#2E5126]"
            />
            <span>Set as default checkout address</span>
          </label>

          <div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg text-sm font-medium bg-[#2E5126] text-[#F7F9F4] hover:bg-[#C58917]"
            >
              Save Address
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {user.addresses.map((addr) => (
          <div
            key={addr.id}
            className="bg-white border border-[#2E5126]/10 rounded-xl p-5 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2E5126]">
                  <MapPin className="w-4 h-4 text-[#C58917]" />
                  <span>{addr.label}</span>
                </span>
                {addr.isDefault && (
                  <span className="text-xs font-medium text-[#4F773E]">Default</span>
                )}
              </div>
              <p className="text-sm font-medium text-[#2E5126]">{addr.fullName}</p>
              <p className="text-xs text-[#53654D] mt-1">{addr.addressLine}</p>
              <p className="text-xs text-[#53654D]">
                {addr.city}, {addr.state} – <span className="font-mono-tabular">{addr.pincode}</span>
              </p>
              <p className="text-xs font-mono-tabular text-[#53654D] mt-1">+91 {addr.mobile}</p>
            </div>

            <div className="pt-4 mt-4 border-t border-[#2E5126]/8 flex items-center justify-between text-xs">
              {!addr.isDefault ? (
                <button
                  type="button"
                  onClick={() => {
                    saveAddress({ ...addr, isDefault: true });
                    showToast(`${addr.label} set as default address`, 'info');
                  }}
                  className="font-medium text-[#C58917] hover:text-[#2E5126]"
                >
                  Make Default
                </button>
              ) : (
                <span className="text-[#53654D]">Primary checkout location</span>
              )}
              <button
                type="button"
                onClick={() => {
                  deleteAddress(addr.id);
                  showToast('Address removed', 'info');
                }}
                className="inline-flex items-center gap-1 text-[#53654D] hover:text-red-700"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
