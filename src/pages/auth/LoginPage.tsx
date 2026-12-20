import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Phone, Shield, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { isValidEmail, isValidIndianMobile } from '../../utils/validators';
import { isSupabaseConfigured } from '../../services/supabase/supabaseClient';
import { authService } from '../../services/auth/authService';

export const LoginPage: React.FC = () => {
  const { loginWithEmail, loginWithMobile, loginDemoRole } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const fromPath = (location.state as { from?: string } | null)?.from;

  const [method, setMethod] = useState<'email' | 'mobile'>('email');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resendingConfirmation, setResendingConfirmation] = useState(false);
  const [confirmationMessage, setConfirmationMessage] = useState('');
  const [confirmationCooldown, setConfirmationCooldown] = useState(0);

  useEffect(() => {
    if (confirmationCooldown <= 0) return;
    const timer = window.setTimeout(() => setConfirmationCooldown((seconds) => seconds - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [confirmationCooldown]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setConfirmationMessage('');

    if (method === 'email' && !isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (method === 'mobile' && !isValidIndianMobile(mobile)) {
      setError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const result =
        method === 'email'
          ? await loginWithEmail({ email, password })
          : await loginWithMobile({ mobile, password });

      if (!result.success || !result.user) {
        setError(result.error || 'Unable to sign in.');
        return;
      }

      showToast(`Welcome back, ${result.user.fullName}`, 'success');
      if (result.user.role === 'admin') {
        navigate('/admin', { replace: true });
      } else {
        navigate(fromPath || '/account', { replace: true });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendConfirmation = async () => {
    if (confirmationCooldown > 0 || resendingConfirmation) return;
    if (!isValidEmail(email)) {
      setConfirmationMessage('Enter your account email above first.');
      return;
    }
    setResendingConfirmation(true);
    const result = await authService.resendConfirmation(email);
    setConfirmationMessage(result.message);
    if (result.retryAfterSeconds) setConfirmationCooldown(result.retryAfterSeconds);
    setResendingConfirmation(false);
  };

  const handleDemoAccess = (role: 'customer' | 'admin') => {
    const account = loginDemoRole(role);
    if (!account) return;
    showToast(`Signed in as preview ${role}: ${account.fullName}`, 'success');
    navigate(role === 'admin' ? '/admin' : '/account', { replace: true });
  };

  return (
    <div className="bg-white dark:bg-[#142211] border border-[#2E5126]/10 dark:border-[#EEF4E9]/12 rounded-2xl p-6 sm:p-8 shadow-xs">
      <div className="mb-6">
        <p className="text-xs font-semibold text-[#4A783D] dark:text-[#8EC37D] mb-1">Member Sign In</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#2E5126] dark:text-[#EEF4E9]">
          Welcome Back
        </h1>
        <p className="text-xs text-[#52664D] dark:text-[#A8BC9F] mt-1">
          {isSupabaseConfigured() ? 'Sign in with your store account email and password.' : 'Choose email or Indian mobile number to access your The Natural Store dashboard.'}
        </p>
      </div>

      {/* Method Switcher */}
      <div className={`grid ${isSupabaseConfigured() ? 'grid-cols-1' : 'grid-cols-2'} gap-1.5 p-1 rounded-lg bg-[#F6F8F3] dark:bg-[#1C2F18] border border-[#2E5126]/10 dark:border-[#EEF4E9]/12 mb-6`}>
        <button
          type="button"
          onClick={() => {
            setMethod('email');
            setError('');
          }}
          className={`flex items-center justify-center gap-1.5 py-2 rounded-md text-xs font-medium transition-colors ${
            method === 'email'
              ? 'bg-[#2E5126] dark:bg-[#4A783D] text-[#F6F8F3]'
              : 'text-[#52664D] dark:text-[#A8BC9F] hover:text-[#2E5126] dark:hover:text-[#EEF4E9]'
          }`}
        >
          <Mail className="w-3.5 h-3.5" />
          <span>Email Login</span>
        </button>
        {!isSupabaseConfigured() && <button
          type="button"
          onClick={() => {
            setMethod('mobile');
            setError('');
          }}
          className={`flex items-center justify-center gap-1.5 py-2 rounded-md text-xs font-medium transition-colors ${
            method === 'mobile'
              ? 'bg-[#2E5126] dark:bg-[#4A783D] text-[#F6F8F3]'
              : 'text-[#52664D] dark:text-[#A8BC9F] hover:text-[#2E5126] dark:hover:text-[#EEF4E9]'
          }`}
        >
          <Phone className="w-3.5 h-3.5" />
          <span>Mobile Login</span>
        </button>}
      </div>

      {error && (
        <div role="alert" className="mb-5 p-3.5 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-500/30 text-xs text-red-800 dark:text-red-200">
          {error}
          {isSupabaseConfigured() && method === 'email' && /email not confirmed/i.test(error) && (
            <div className="mt-2">
              <button type="button" onClick={handleResendConfirmation} disabled={resendingConfirmation || confirmationCooldown > 0} className="font-semibold underline underline-offset-2 disabled:opacity-60">
                {resendingConfirmation ? 'Sending confirmation email...' : confirmationCooldown > 0 ? `Try again in ${confirmationCooldown}s` : 'Resend confirmation email'}
              </button>
              {confirmationMessage && <p role="status" className="mt-2">{confirmationMessage}</p>}
            </div>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {method === 'email' ? (
          <div>
            <label htmlFor="login-email" className="block text-xs font-medium text-[#2E5126] dark:text-[#EEF4E9] mb-1.5">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="aarav.mehta@example.com"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#2E5126]/20 dark:border-[#EEF4E9]/15 bg-white dark:bg-[#1C2F18] text-[#2E5126] dark:text-[#EEF4E9] text-sm focus:outline-none focus:border-[#4A783D]"
            />
          </div>
        ) : (
          <div>
            <label htmlFor="login-mobile" className="block text-xs font-medium text-[#2E5126] dark:text-[#EEF4E9] mb-1.5">
              Mobile Number (India)
            </label>
            <div className="flex">
              <span className="inline-flex items-center px-3 rounded-l-lg border border-r-0 border-[#2E5126]/20 dark:border-[#EEF4E9]/15 bg-[#F6F8F3] dark:bg-[#1C2F18] text-xs font-mono-tabular text-[#52664D] dark:text-[#A8BC9F]">
                +91
              </span>
              <input
                id="login-mobile"
                type="tel"
                maxLength={10}
                value={mobile}
                onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                placeholder="9825011223"
                className="flex-1 px-3.5 py-2.5 rounded-r-lg border border-[#2E5126]/20 dark:border-[#EEF4E9]/15 bg-white dark:bg-[#1C2F18] text-[#2E5126] dark:text-[#EEF4E9] text-sm font-mono-tabular focus:outline-none focus:border-[#4A783D]"
              />
            </div>
          </div>
        )}

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="login-password" className="block text-xs font-medium text-[#2E5126] dark:text-[#EEF4E9]">
              Password
            </label>
            <Link
              to="/forgot-password"
              className="text-xs font-medium text-[#4A783D] dark:text-[#8EC37D] hover:text-[#2E5126] dark:hover:text-[#EEF4E9]"
            >
              Forgot Password?
            </Link>
          </div>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full pl-3.5 pr-10 py-2.5 rounded-lg border border-[#2E5126]/20 dark:border-[#EEF4E9]/15 bg-white dark:bg-[#1C2F18] text-[#2E5126] dark:text-[#EEF4E9] text-sm focus:outline-none focus:border-[#4A783D]"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#52664D] dark:text-[#A8BC9F] hover:text-[#2E5126] dark:hover:text-[#EEF4E9]"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3 rounded-lg text-sm font-medium bg-[#2E5126] dark:bg-[#4A783D] text-[#F6F8F3] hover:bg-[#3F6B35] dark:hover:bg-[#5E944F] disabled:opacity-60 transition-colors"
        >
          {submitting ? 'Signing In...' : 'Login'}
        </button>
      </form>

      {/* Preview Mode Quick Access — Clearly Separated Mock Helper */}
      {!isSupabaseConfigured() && <div className="mt-6 pt-5 border-t border-[#2E5126]/10 dark:border-[#EEF4E9]/10">
        <p className="text-[11px] font-medium text-[#52664D] dark:text-[#A8BC9F] mb-3">
          Preview accounts are available while Supabase is not configured:
        </p>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => handleDemoAccess('customer')}
            className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-medium border border-[#2E5126]/20 dark:border-[#EEF4E9]/20 text-[#2E5126] dark:text-[#EEF4E9] hover:bg-[#F6F8F3] dark:hover:bg-[#1C2F18] transition-colors whitespace-nowrap"
          >
            <User className="w-3.5 h-3.5" />
            <span>Demo Customer</span>
          </button>
          <button
            type="button"
            onClick={() => handleDemoAccess('admin')}
            className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-medium border border-[#4A783D]/40 bg-[#F6F8F3] dark:bg-[#1C2F18] text-[#2E5126] dark:text-[#EEF4E9] hover:bg-[#4A783D]/15 transition-colors whitespace-nowrap"
          >
            <Shield className="w-3.5 h-3.5 text-[#4A783D] dark:text-[#8EC37D]" />
            <span>Demo Admin</span>
          </button>
        </div>
      </div>}

      <p className="text-center text-xs text-[#52664D] dark:text-[#A8BC9F] mt-6">
        New to The Natural Store?{' '}
        <Link to="/register" className="font-semibold text-[#4A783D] dark:text-[#8EC37D] hover:text-[#2E5126] dark:hover:text-[#EEF4E9]">
          Create an Account
        </Link>
      </p>
    </div>
  );
};
