import React, { createContext, useContext, useEffect, useState } from 'react';
import { SavedAddress, UserProfile } from '../data/types';
import { authService, AuthServiceResult, LoginWithEmailPayload, LoginWithMobilePayload, RegisterPayload } from '../services/auth/authService';
import { isSupabaseConfigured, supabase } from '../services/supabase/supabaseClient';
import { useStoreData } from './StoreDataContext';

interface AuthContextValue {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  loginWithEmail: (payload: LoginWithEmailPayload) => Promise<AuthServiceResult>;
  loginWithMobile: (payload: LoginWithMobilePayload) => Promise<AuthServiceResult>;
  register: (payload: RegisterPayload) => Promise<AuthServiceResult>;
  loginDemoRole: (role: 'customer' | 'admin') => UserProfile | null;
  updateProfile: (updates: Partial<Pick<UserProfile, 'fullName' | 'email' | 'mobile' | 'dob'>>) => void;
  saveAddress: (address: SavedAddress) => void;
  deleteAddress: (addressId: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { users, updateUserRecord } = useStoreData();
  const [user, setUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    if (!supabase) return;
    let mounted = true;
    const loadProfile = async (id: string) => {
      try {
        const profile = await authService.getCurrentProfile(id);
        if (mounted) setUser(profile ?? null);
      } catch { if (mounted) setUser(null); }
    };
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) void loadProfile(data.session.user.id);
      else if (mounted) setUser(null);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) window.setTimeout(() => { void loadProfile(session.user.id); }, 0);
      else if (mounted) setUser(null);
    });
    return () => { mounted = false; listener.subscription.unsubscribe(); };
  }, []);

  const loginWithEmail = async (payload: LoginWithEmailPayload) => {
    const result = await authService.loginWithEmail(payload, users);
    if (result.success && result.user) setUser(result.user);
    return result;
  };

  const loginWithMobile = async (payload: LoginWithMobilePayload) => {
    const result = await authService.loginWithMobile(payload, users);
    if (result.success && result.user) setUser(result.user);
    return result;
  };

  const register = async (payload: RegisterPayload) => {
    const result = await authService.register(payload, users);
    if (result.success && result.user) {
      if (!isSupabaseConfigured()) updateUserRecord(result.user);
      setUser(result.user);
    }
    return result;
  };

  const loginDemoRole = (role: 'customer' | 'admin') => {
    if (isSupabaseConfigured()) return null;
    const target = users.find((item) => item.role === role) ?? null;
    setUser(target);
    return target;
  };

  const updateProfile = (updates: Partial<Pick<UserProfile, 'fullName' | 'email' | 'mobile' | 'dob'>>) => {
    if (!user) return;
    const next = { ...user, ...updates };
    setUser(next);
    if (supabase) {
      const profileUpdates = { full_name: next.fullName, mobile: next.mobile, dob: next.dob };
      void supabase.from('profiles').update(profileUpdates).eq('id', user.id);
      if (updates.email && updates.email !== user.email) void supabase.auth.updateUser({ email: updates.email.trim().toLowerCase() });
    }
    else updateUserRecord(next);
  };

  const saveAddress = (address: SavedAddress) => {
    if (!user) return;
    let addresses = user.addresses.some((item) => item.id === address.id)
      ? user.addresses.map((item) => item.id === address.id ? address : item)
      : [...user.addresses, address];
    if (address.isDefault) addresses = addresses.map((item) => ({ ...item, isDefault: item.id === address.id }));
    const next = { ...user, addresses };
    setUser(next);
    if (supabase) void supabase.from('profiles').update({ addresses }).eq('id', user.id);
    else updateUserRecord(next);
  };

  const deleteAddress = (addressId: string) => {
    if (!user) return;
    const next = { ...user, addresses: user.addresses.filter((item) => item.id !== addressId) };
    setUser(next);
    if (supabase) void supabase.from('profiles').update({ addresses: next.addresses }).eq('id', user.id);
    else updateUserRecord(next);
  };

  const logout = () => {
    setUser(null);
    if (supabase) void supabase.auth.signOut();
  };

  return <AuthContext.Provider value={{ user, isAuthenticated: Boolean(user), isAdmin: user?.role === 'admin', loginWithEmail, loginWithMobile, register, loginDemoRole, updateProfile, saveAddress, deleteAddress, logout }}>{children}</AuthContext.Provider>;
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
