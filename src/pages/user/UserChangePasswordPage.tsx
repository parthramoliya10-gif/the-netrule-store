import React, { useState } from 'react';
import { CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { PasswordStrengthMeter } from '../../components/forms/PasswordStrengthMeter';
import { useToast } from '../../context/ToastContext';

export const UserChangePasswordPage: React.FC = () => {
  const { showToast } = useToast();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');
  const [updated, setUpdated] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setUpdated(false);

    if (!currentPassword) {
      setError('Enter your current password.');
      return;
    }
    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }

    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setUpdated(true);
    showToast('Password updated (Phase 1 preview)', 'success');
  };

  return (
    <div className="max-w-lg space-y-6">
      <div>
        <p className="text-xs font-semibold text-[#C58917] mb-1">Account Security</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#2E5126]">
          Change Password
        </h1>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="bg-white border border-[#2E5126]/10 rounded-2xl p-6 sm:p-8 space-y-4"
      >
        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
            {error}
          </div>
        )}
        {updated && (
          <div className="p-3 rounded-lg bg-[#4F773E]/12 border border-[#4F773E]/25 text-xs text-[#2E5126] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#4F773E]" />
            <span>Password successfully updated for this session preview.</span>
          </div>
        )}

        <div>
          <label htmlFor="cp-current" className="block text-xs font-medium text-[#2E5126] mb-1">
            Current Password
          </label>
          <input
            id="cp-current"
            type={showPwd ? 'text' : 'password'}
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 text-sm focus:outline-none focus:border-[#C58917]"
          />
        </div>

        <div>
          <label htmlFor="cp-new" className="block text-xs font-medium text-[#2E5126] mb-1">
            New Password
          </label>
          <div className="relative">
            <input
              id="cp-new"
              type={showPwd ? 'text' : 'password'}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full pl-3.5 pr-10 py-2.5 rounded-lg border border-[#2E5126]/20 text-sm focus:outline-none focus:border-[#C58917]"
            />
            <button
              type="button"
              onClick={() => setShowPwd((p) => !p)}
              aria-label="Toggle visibility"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#53654D]"
            >
              {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          <PasswordStrengthMeter password={newPassword} />
        </div>

        <div>
          <label htmlFor="cp-confirm" className="block text-xs font-medium text-[#2E5126] mb-1">
            Confirm New Password
          </label>
          <input
            id="cp-confirm"
            type={showPwd ? 'text' : 'password'}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 text-sm focus:outline-none focus:border-[#C58917]"
          />
        </div>

        <button
          type="submit"
          className="px-6 py-2.5 rounded-lg text-sm font-medium bg-[#2E5126] text-[#F7F9F4] hover:bg-[#C58917] transition-colors"
        >
          Update Password
        </button>
      </form>
    </div>
  );
};
