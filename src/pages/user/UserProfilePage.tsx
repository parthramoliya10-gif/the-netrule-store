import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { isValidEmail, isValidIndianMobile } from '../../utils/validators';
import { formatDate } from '../../utils/formatters';

export const UserProfilePage: React.FC = () => {
  const { user, updateProfile } = useAuth();
  const { showToast } = useToast();

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    email: user?.email || '',
    mobile: user?.mobile || '',
    dob: user?.dob || '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!user) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (form.fullName.trim().length < 2) next.fullName = 'Full name is required.';
    if (!isValidEmail(form.email)) next.email = 'Valid email is required.';
    if (!isValidIndianMobile(form.mobile)) next.mobile = 'Valid 10-digit Indian mobile required.';
    if (!form.dob) next.dob = 'Date of birth is required.';

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    updateProfile({
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      mobile: form.mobile.trim(),
      dob: form.dob,
    });
    setEditing(false);
    showToast('Profile updated successfully', 'success');
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#C58917] mb-1">Personal Information</p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#2E5126]">
            My Profile
          </h1>
        </div>
        {!editing && (
          <button
            type="button"
            onClick={() => {
              setForm({
                fullName: user.fullName,
                email: user.email,
                mobile: user.mobile,
                dob: user.dob,
              });
              setEditing(true);
            }}
            className="px-4 py-2 rounded-lg text-xs font-medium bg-[#2E5126] text-[#F7F9F4] hover:bg-[#C58917] transition-colors"
          >
            Edit Profile
          </button>
        )}
      </div>

      <div className="bg-white border border-[#2E5126]/10 rounded-2xl p-6 sm:p-8">
        {editing ? (
          <form onSubmit={handleSave} noValidate className="space-y-4">
            <div>
              <label htmlFor="prof-name" className="block text-xs font-medium text-[#2E5126] mb-1">
                Full Name
              </label>
              <input
                id="prof-name"
                type="text"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 text-sm focus:outline-none focus:border-[#C58917]"
              />
              {errors.fullName && <p className="text-xs text-red-700 mt-1">{errors.fullName}</p>}
            </div>

            <div>
              <label htmlFor="prof-email" className="block text-xs font-medium text-[#2E5126] mb-1">
                Email Address
              </label>
              <input
                id="prof-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 text-sm focus:outline-none focus:border-[#C58917]"
              />
              {errors.email && <p className="text-xs text-red-700 mt-1">{errors.email}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="prof-mobile" className="block text-xs font-medium text-[#2E5126] mb-1">
                  Mobile Number
                </label>
                <input
                  id="prof-mobile"
                  type="tel"
                  maxLength={10}
                  value={form.mobile}
                  onChange={(e) => setForm({ ...form, mobile: e.target.value.replace(/\D/g, '') })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 text-sm font-mono-tabular focus:outline-none focus:border-[#C58917]"
                />
                {errors.mobile && <p className="text-xs text-red-700 mt-1">{errors.mobile}</p>}
              </div>

              <div>
                <label htmlFor="prof-dob" className="block text-xs font-medium text-[#2E5126] mb-1">
                  Date of Birth
                </label>
                <input
                  id="prof-dob"
                  type="date"
                  value={form.dob}
                  onChange={(e) => setForm({ ...form, dob: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 text-sm focus:outline-none focus:border-[#C58917]"
                />
                {errors.dob && <p className="text-xs text-red-700 mt-1">{errors.dob}</p>}
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg text-sm font-medium bg-[#2E5126] text-[#F7F9F4] hover:bg-[#C58917] transition-colors"
              >
                Save Changes
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="px-5 py-2.5 rounded-lg text-sm font-medium border border-[#2E5126]/20 text-[#2E5126] hover:bg-[#F7F9F4]"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <dl className="divide-y divide-[#2E5126]/10 text-sm">
            <div className="py-4 flex flex-col sm:flex-row sm:justify-between gap-1">
              <dt className="text-[#53654D]">Full Name</dt>
              <dd className="font-medium text-[#2E5126]">{user.fullName}</dd>
            </div>
            <div className="py-4 flex flex-col sm:flex-row sm:justify-between gap-1">
              <dt className="text-[#53654D]">Email Address</dt>
              <dd className="font-medium text-[#2E5126]">{user.email}</dd>
            </div>
            <div className="py-4 flex flex-col sm:flex-row sm:justify-between gap-1">
              <dt className="text-[#53654D]">Mobile Number</dt>
              <dd className="font-mono-tabular font-medium text-[#2E5126]">+91 {user.mobile}</dd>
            </div>
            <div className="py-4 flex flex-col sm:flex-row sm:justify-between gap-1">
              <dt className="text-[#53654D]">Date of Birth</dt>
              <dd className="font-mono-tabular font-medium text-[#2E5126]">{formatDate(user.dob)}</dd>
            </div>
            <div className="py-4 flex flex-col sm:flex-row sm:justify-between gap-1">
              <dt className="text-[#53654D]">Member Since</dt>
              <dd className="font-mono-tabular font-medium text-[#2E5126]">
                {formatDate(user.joinedDate)}
              </dd>
            </div>
          </dl>
        )}
      </div>
    </div>
  );
};
