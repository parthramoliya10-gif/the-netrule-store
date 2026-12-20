import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export const AdminProfilePage: React.FC = () => {
  const { user, updateProfile, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: user?.fullName || 'Administrator',
    email: user?.email || 'admin@thenaturalstore.in',
    mobile: user?.mobile || '9898001122',
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile(form);
    showToast('Administrator profile updated', 'success');
  };

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <p className="text-xs font-semibold text-[#C58917] mb-1">Administrator Account</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#2E5126]">
          Admin Profile
        </h1>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white border border-[#2E5126]/10 rounded-2xl p-6 sm:p-8 space-y-4"
      >
        <div>
          <label className="block text-xs font-medium mb-1">Full Name</label>
          <input
            type="text"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Admin Email</label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">Mobile Number</label>
          <input
            type="tel"
            value={form.mobile}
            onChange={(e) => setForm({ ...form, mobile: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 text-sm font-mono-tabular"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#2E5126]/10">
          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg text-sm font-medium bg-[#2E5126] text-[#F7F9F4] hover:bg-[#C58917]"
          >
            Save Profile
          </button>
          <button
            type="button"
            onClick={() => {
              logout();
              showToast('Logged out of Admin Console', 'info');
              navigate('/login');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-medium text-red-700 border border-red-200 hover:bg-red-50"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </form>
    </div>
  );
};
