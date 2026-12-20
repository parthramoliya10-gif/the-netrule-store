import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { authService } from '../../services/auth/authService';
import { isValidEmail } from '../../utils/validators';
import { PasswordStrengthMeter } from '../../components/forms/PasswordStrengthMeter';
import { supabase } from '../../services/supabase/supabaseClient';

export const ForgotPasswordPage: React.FC = () => {
  const [step, setStep] = useState<'request' | 'reset' | 'done'>('request');
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  React.useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') setStep('reset');
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!isValidEmail(email)) {
      setError('Please enter a valid registered email address.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await authService.requestPasswordReset(email);
      setInfoMessage(res.message);
      if (!res.success) setError(res.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCompleteReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    const result = await authService.updatePassword(newPassword);
    setSubmitting(false);
    if (!result.success) {
      setError(result.error || 'Unable to update password. Request a new reset link.');
      return;
    }
    setStep('done');
  };

  return (
    <div className="bg-white dark:bg-[#142211] border border-[#2E5126]/10 dark:border-[#EEF4E9]/12 rounded-2xl p-6 sm:p-8 shadow-xs">
      <div className="mb-6">
        <p className="text-xs font-semibold text-[#4A783D] dark:text-[#8EC37D] mb-1">Account Recovery</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#2E5126] dark:text-[#EEF4E9]">
          Reset Password
        </h1>
      </div>

      {error && (
        <div role="alert" className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-500/30 text-xs text-red-800 dark:text-red-200">
          {error}
        </div>
      )}

      {step === 'request' && (
        <form onSubmit={handleRequestReset} noValidate className="space-y-4">
          <p className="text-xs text-[#52664D] dark:text-[#A8BC9F] leading-relaxed">
            Enter the email address associated with your The Natural Store account. We will send a secure password reset link.
          </p>
          <div>
            <label htmlFor="fp-email" className="block text-xs font-medium text-[#2E5126] dark:text-[#EEF4E9] mb-1.5">
              Email Address
            </label>
            <input
              id="fp-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 dark:border-[#EEF4E9]/15 bg-white dark:bg-[#1C2F18] text-[#2E5126] dark:text-[#EEF4E9] text-sm focus:outline-none focus:border-[#4A783D]"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-lg text-sm font-medium bg-[#2E5126] dark:bg-[#4A783D] text-[#F6F8F3] hover:bg-[#3F6B35] dark:hover:bg-[#5E944F] disabled:opacity-60 transition-colors"
          >
            {submitting ? 'Sending Instructions...' : 'Send Reset Link'}
          </button>
          {infoMessage && <p role="status" className="text-xs text-[#4A783D] dark:text-[#8EC37D]">{infoMessage}</p>}
        </form>
      )}

      {step === 'reset' && (
        <form onSubmit={handleCompleteReset} noValidate className="space-y-4">
          <div className="p-3.5 rounded-lg bg-[#F6F8F3] dark:bg-[#1C2F18] border border-[#4A783D]/35 text-xs text-[#2E5126] dark:text-[#EEF4E9]">
            {infoMessage}
          </div>

          <div>
            <label htmlFor="fp-new" className="block text-xs font-medium text-[#2E5126] dark:text-[#EEF4E9] mb-1">
              New Password
            </label>
            <div className="relative">
              <input
                id="fp-new"
                type={showPwd ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="w-full pl-3.5 pr-10 py-2.5 rounded-lg border border-[#2E5126]/20 dark:border-[#EEF4E9]/15 bg-white dark:bg-[#1C2F18] text-[#2E5126] dark:text-[#EEF4E9] text-sm focus:outline-none focus:border-[#4A783D]"
              />
              <button
                type="button"
                onClick={() => setShowPwd((p) => !p)}
                aria-label="Toggle visibility"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#52664D] dark:text-[#A8BC9F]"
              >
                {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <PasswordStrengthMeter password={newPassword} />
          </div>

          <div>
            <label htmlFor="fp-confirm" className="block text-xs font-medium text-[#2E5126] dark:text-[#EEF4E9] mb-1">
              Confirm New Password
            </label>
            <input
              id="fp-confirm"
              type={showPwd ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 dark:border-[#EEF4E9]/15 bg-white dark:bg-[#1C2F18] text-[#2E5126] dark:text-[#EEF4E9] text-sm focus:outline-none focus:border-[#4A783D]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-lg text-sm font-medium bg-[#2E5126] dark:bg-[#4A783D] text-[#F6F8F3] hover:bg-[#3F6B35] dark:hover:bg-[#5E944F] transition-colors"
          >
            Update Password
          </button>
        </form>
      )}

      {step === 'done' && (
        <div className="py-4 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-[#4A783D]/15 text-[#4A783D] dark:text-[#8EC37D] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h2 className="font-display text-2xl font-semibold text-[#2E5126] dark:text-[#EEF4E9]">
            Password Reset Complete
          </h2>
          <p className="text-xs text-[#52664D] dark:text-[#A8BC9F]">
            Your password update preview succeeded for <strong>{email}</strong>. You may now sign in.
          </p>
          <Link
            to="/login"
            className="inline-block px-6 py-2.5 rounded-lg text-sm font-medium bg-[#2E5126] dark:bg-[#4A783D] text-[#F6F8F3] hover:bg-[#3F6B35] dark:hover:bg-[#5E944F] transition-colors"
          >
            Return to Login
          </Link>
        </div>
      )}

      {step !== 'done' && (
        <p className="text-center text-xs text-[#52664D] dark:text-[#A8BC9F] mt-6">
          Remembered your password?{' '}
          <Link to="/login" className="font-semibold text-[#4A783D] dark:text-[#8EC37D] hover:text-[#2E5126] dark:hover:text-[#EEF4E9]">
            Back to Sign In
          </Link>
        </p>
      )}
    </div>
  );
};
