import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { isSupabaseConfigured } from '../services/supabase/supabaseClient';

export const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isAdmin, loginDemoRole } = useAuth();

  if (!isAuthenticated || !isAdmin) {
    return (
      <div className="min-h-screen bg-[#F6F8F3] dark:bg-[#0D160B] text-[#2E5126] dark:text-[#EEF4E9] flex items-center justify-center px-4 transition-colors">
        <div className="max-w-md w-full bg-white dark:bg-[#142211] border border-[#2E5126]/12 dark:border-[#EEF4E9]/14 rounded-xl p-8 text-center">
          <div className="w-12 h-12 rounded-full bg-[#2E5126] dark:bg-[#4A783D] text-[#EEF4E9] flex items-center justify-center mx-auto mb-4">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h1 className="font-display text-3xl font-semibold mb-2">Admin Access Required</h1>
          <p className="text-sm text-[#52664D] dark:text-[#A8BC9F] leading-relaxed mb-6">
            The Natural Store Admin Console requires an administrator account. Sign in with an account that has the admin role.
          </p>
          <div className="flex flex-col gap-3">
            {!isSupabaseConfigured() && <button
              type="button"
              onClick={() => loginDemoRole('admin')}
              className="w-full py-2.5 px-5 rounded-lg text-sm font-medium bg-[#2E5126] dark:bg-[#4A783D] text-[#F6F8F3] hover:bg-[#3F6B35] dark:hover:bg-[#5E944F] transition-colors"
            >
              Enter Admin Panel (Preview Mode)
            </button>}
            <Link
              to="/login"
              className="w-full py-2.5 px-5 rounded-lg text-sm font-medium border border-[#2E5126]/20 dark:border-[#EEF4E9]/20 text-[#2E5126] dark:text-[#EEF4E9] hover:bg-[#F6F8F3] dark:hover:bg-[#1C2F18] transition-colors"
            >
              Go to Login Page
            </Link>
            <Link to="/" className="text-xs text-[#52664D] dark:text-[#A8BC9F] hover:text-[#2E5126] dark:hover:text-[#EEF4E9] mt-1">
              Return to Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
