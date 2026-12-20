import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { isValidEmail, isValidIndianMobile } from '../../utils/validators';
import { PasswordStrengthMeter } from '../../components/forms/PasswordStrengthMeter';

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    mobile: '',
    email: '',
    dob: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next: Record<string, string> = {};
    if (form.fullName.trim().length < 2) next.fullName = 'Full name is required.';
    if (!isValidIndianMobile(form.mobile))
      next.mobile = 'Enter a valid 10-digit Indian mobile number (starts with 6–9).';
    if (!isValidEmail(form.email)) next.email = 'Enter a valid email address.';
    if (!form.dob) {
      next.dob = 'Date of birth is required.';
    } else if (new Date(form.dob) > new Date()) {
      next.dob = 'Date of birth cannot be in the future.';
    }
    if (form.password.length < 8)
      next.password = 'Password must be at least 8 characters long.';
    if (form.confirmPassword !== form.password)
      next.confirmPassword = 'Passwords do not match.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const result = await register({
        fullName: form.fullName,
        mobile: form.mobile,
        email: form.email,
        dob: form.dob,
        password: form.password,
      });

      if (!result.success) {
        setServerError(result.error || 'Registration failed.');
        return;
      }

      if (result.needsEmailConfirmation) {
        showToast('Account created. Check your email to confirm it, then sign in.', 'success');
        navigate('/login', { replace: true });
        return;
      }

      showToast('Account created! Welcome to The Natural Store', 'success');
      navigate('/account', { replace: true });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white dark:bg-[#142211] border border-[#2E5126]/10 dark:border-[#EEF4E9]/12 rounded-2xl p-6 sm:p-8 shadow-xs">
      <div className="mb-6">
        <p className="text-xs font-semibold text-[#4A783D] dark:text-[#8EC37D] mb-1">Create Account</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#2E5126] dark:text-[#EEF4E9]">
          Join The Natural Store
        </h1>
        <p className="text-xs text-[#52664D] dark:text-[#A8BC9F] mt-1">
          Create a secure store account with your email and password.
        </p>
      </div>

      {serverError && (
        <div role="alert" className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-500/30 text-xs text-red-800 dark:text-red-200">
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor="reg-name" className="block text-xs font-medium text-[#2E5126] dark:text-[#EEF4E9] mb-1">
            Full Name *
          </label>
          <input
            id="reg-name"
            type="text"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            placeholder="Aarav Mehta"
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 dark:border-[#EEF4E9]/15 bg-white dark:bg-[#1C2F18] text-[#2E5126] dark:text-[#EEF4E9] text-sm focus:outline-none focus:border-[#4A783D]"
          />
          {errors.fullName && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.fullName}</p>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="reg-mobile" className="block text-xs font-medium text-[#2E5126] dark:text-[#EEF4E9] mb-1">
              Mobile Number *
            </label>
            <div className="flex">
              <span className="inline-flex items-center px-2.5 rounded-l-lg border border-r-0 border-[#2E5126]/20 dark:border-[#EEF4E9]/15 bg-[#F6F8F3] dark:bg-[#1C2F18] text-xs font-mono-tabular text-[#52664D] dark:text-[#A8BC9F]">
                +91
              </span>
              <input
                id="reg-mobile"
                type="tel"
                maxLength={10}
                value={form.mobile}
                onChange={(e) => setForm({ ...form, mobile: e.target.value.replace(/\D/g, '') })}
                placeholder="9825011223"
                className="flex-1 min-w-0 px-3 py-2.5 rounded-r-lg border border-[#2E5126]/20 dark:border-[#EEF4E9]/15 bg-white dark:bg-[#1C2F18] text-[#2E5126] dark:text-[#EEF4E9] text-sm font-mono-tabular focus:outline-none focus:border-[#4A783D]"
              />
            </div>
            {errors.mobile && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.mobile}</p>}
          </div>

          <div>
            <label htmlFor="reg-dob" className="block text-xs font-medium text-[#2E5126] dark:text-[#EEF4E9] mb-1">
              Date of Birth *
            </label>
            <input
              id="reg-dob"
              type="date"
              value={form.dob}
              onChange={(e) => setForm({ ...form, dob: e.target.value })}
              className="w-full px-3 py-2.5 rounded-lg border border-[#2E5126]/20 dark:border-[#EEF4E9]/15 bg-white dark:bg-[#1C2F18] text-[#2E5126] dark:text-[#EEF4E9] text-sm focus:outline-none focus:border-[#4A783D]"
            />
            {errors.dob && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.dob}</p>}
          </div>
        </div>

        <div>
          <label htmlFor="reg-email" className="block text-xs font-medium text-[#2E5126] dark:text-[#EEF4E9] mb-1">
            Email Address *
          </label>
          <input
            id="reg-email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="you@example.com"
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 dark:border-[#EEF4E9]/15 bg-white dark:bg-[#1C2F18] text-[#2E5126] dark:text-[#EEF4E9] text-sm focus:outline-none focus:border-[#4A783D]"
          />
          {errors.email && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.email}</p>}
        </div>

        <div>
          <label htmlFor="reg-password" className="block text-xs font-medium text-[#2E5126] dark:text-[#EEF4E9] mb-1">
            Password *
          </label>
          <div className="relative">
            <input
              id="reg-password"
              type={showPassword ? 'text' : 'password'}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Minimum 8 characters"
              className="w-full pl-3.5 pr-10 py-2.5 rounded-lg border border-[#2E5126]/20 dark:border-[#EEF4E9]/15 bg-white dark:bg-[#1C2F18] text-[#2E5126] dark:text-[#EEF4E9] text-sm focus:outline-none focus:border-[#4A783D]"
            />
            <button
              type="button"
              onClick={() => setShowPassword((p) => !p)}
              aria-label="Toggle password visibility"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#52664D] dark:text-[#A8BC9F]"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          <PasswordStrengthMeter password={form.password} />
          {errors.password && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.password}</p>}
        </div>

        <div>
          <label htmlFor="reg-confirm" className="block text-xs font-medium text-[#2E5126] dark:text-[#EEF4E9] mb-1">
            Confirm Password *
          </label>
          <div className="relative">
            <input
              id="reg-confirm"
              type={showConfirm ? 'text' : 'password'}
              value={form.confirmPassword}
              onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
              placeholder="Re-enter your password"
              className="w-full pl-3.5 pr-10 py-2.5 rounded-lg border border-[#2E5126]/20 dark:border-[#EEF4E9]/15 bg-white dark:bg-[#1C2F18] text-[#2E5126] dark:text-[#EEF4E9] text-sm focus:outline-none focus:border-[#4A783D]"
            />
            <button
              type="button"
              onClick={() => setShowConfirm((p) => !p)}
              aria-label="Toggle confirm password visibility"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#52664D] dark:text-[#A8BC9F]"
            >
              {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.confirmPassword && (
            <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.confirmPassword}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3 rounded-lg text-sm font-medium bg-[#2E5126] dark:bg-[#4A783D] text-[#F6F8F3] hover:bg-[#3F6B35] dark:hover:bg-[#5E944F] disabled:opacity-60 transition-colors"
        >
          {submitting ? 'Creating Account...' : 'Create Account'}
        </button>
      </form>

      <p className="text-center text-xs text-[#52664D] dark:text-[#A8BC9F] mt-6">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-[#4A783D] dark:text-[#8EC37D] hover:text-[#2E5126] dark:hover:text-[#EEF4E9]">
          Sign In
        </Link>
      </p>
    </div>
  );
};
