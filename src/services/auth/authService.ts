import { UserProfile } from '../../data/types';
import { isSupabaseConfigured, supabase } from '../supabase/supabaseClient';

export interface LoginWithEmailPayload { email: string; password: string }
export interface LoginWithMobilePayload { mobile: string; password: string }
export interface RegisterPayload { fullName: string; mobile: string; email: string; dob: string; password: string }
export interface AuthServiceResult {
  success: boolean;
  user?: UserProfile;
  needsEmailConfirmation?: boolean;
  error?: string;
}

function toUserProfile(row: any): UserProfile {
  return {
    id: row.id,
    fullName: row.full_name || row.email || 'Customer',
    email: row.email || '',
    mobile: row.mobile || '',
    dob: row.dob || '',
    role: row.role === 'admin' ? 'admin' : 'customer',
    status: row.status === 'Inactive' ? 'Inactive' : 'Active',
    joinedDate: row.created_at?.slice(0, 10) || new Date().toISOString().slice(0, 10),
    addresses: row.addresses || [],
  };
}

async function getProfile(userId: string): Promise<UserProfile | undefined> {
  if (!supabase) return undefined;
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
  if (error) throw error;
  return data ? toUserProfile(data) : undefined;
}

function authError(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error || '');
  if (/failed to fetch|fetch failed|networkerror|network request failed/i.test(message)) {
    return 'Cannot reach Supabase. Check the Project URL in .env under Supabase Project Settings → API, then restart both local servers.';
  }
  return message || 'Authentication failed. Please try again.';
}

export const authService = {
  async getCurrentProfile(userId: string) { return getProfile(userId); },

  async loginWithEmail(payload: LoginWithEmailPayload, directory: UserProfile[]): Promise<AuthServiceResult> {
    if (isSupabaseConfigured() && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email: payload.email.trim(), password: payload.password });
      if (error) return { success: false, error: authError(error) };
      try {
        const user = await getProfile(data.user.id);
        return user ? { success: true, user } : { success: false, error: 'Your account profile is missing. Please contact the store administrator.' };
      } catch (profileError) { return { success: false, error: authError(profileError) }; }
    }
    await new Promise((resolve) => setTimeout(resolve, 300));
    const matched = directory.find((u) => u.email.toLowerCase() === payload.email.trim().toLowerCase());
    return matched && payload.password.length >= 6 ? { success: true, user: matched } : { success: false, error: 'Invalid email or password.' };
  },

  async loginWithMobile(payload: LoginWithMobilePayload, directory: UserProfile[]): Promise<AuthServiceResult> {
    if (isSupabaseConfigured() && supabase) {
      const phone = `+91${payload.mobile.replace(/\D/g, '').slice(-10)}`;
      const { data, error } = await supabase.auth.signInWithPassword({ phone, password: payload.password });
      if (error) return { success: false, error: authError(error) };
      try {
        const user = await getProfile(data.user.id);
        return user ? { success: true, user } : { success: false, error: 'Your account profile is missing. Please contact the store administrator.' };
      } catch (profileError) { return { success: false, error: authError(profileError) }; }
    }
    await new Promise((resolve) => setTimeout(resolve, 300));
    const cleaned = payload.mobile.replace(/\D/g, '').slice(-10);
    const matched = directory.find((u) => u.mobile.replace(/\D/g, '').endsWith(cleaned));
    return matched && payload.password.length >= 6 ? { success: true, user: matched } : { success: false, error: 'Invalid mobile number or password.' };
  },

  async register(payload: RegisterPayload, _directory: UserProfile[]): Promise<AuthServiceResult> {
    if (isSupabaseConfigured() && supabase) {
      const { data, error } = await supabase.auth.signUp({
        email: payload.email.trim().toLowerCase(), password: payload.password,
        options: {
          emailRedirectTo: window.location.origin,
          data: { full_name: payload.fullName.trim(), mobile: payload.mobile.replace(/\D/g, '').slice(-10), dob: payload.dob },
        },
      });
      if (error) return { success: false, error: authError(error) };
      if (!data.session || !data.user) return { success: true, needsEmailConfirmation: true };
      try {
        const user = await getProfile(data.user.id);
        return user ? { success: true, user } : { success: true, needsEmailConfirmation: true };
      } catch (profileError) { return { success: false, error: authError(profileError) }; }
    }
    await new Promise((resolve) => setTimeout(resolve, 350));
    const exists = _directory.some((u) => u.email.toLowerCase() === payload.email.trim().toLowerCase());
    if (exists) return { success: false, error: 'An account with this email address already exists.' };
    return { success: true, user: { id: `usr-${Date.now()}`, fullName: payload.fullName.trim(), email: payload.email.trim().toLowerCase(), mobile: payload.mobile.replace(/\D/g, '').slice(-10), dob: payload.dob, role: 'customer', status: 'Active', joinedDate: new Date().toISOString().slice(0, 10), addresses: [] } };
  },

  async resendConfirmation(email: string): Promise<{ success: boolean; message: string; retryAfterSeconds?: number }> {
    if (!supabase) return { success: false, message: 'Supabase is not configured.' };
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: email.trim().toLowerCase(),
      options: { emailRedirectTo: window.location.origin },
    });
    if (!error) return { success: true, message: 'Confirmation email sent. Check your inbox and spam folder.' };
    const message = authError(error);
    const cooldown = message.match(/after\s+(\d+)\s+seconds?/i);
    return {
      success: false,
      message: cooldown ? `Please wait before requesting another email.` : message,
      retryAfterSeconds: cooldown ? Number(cooldown[1]) : undefined,
    };
  },

  async requestPasswordReset(email: string): Promise<{ success: boolean; message: string }> {
    if (isSupabaseConfigured() && supabase) {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), { redirectTo: `${window.location.origin}/forgot-password` });
      return error ? { success: false, message: authError(error) } : { success: true, message: `If an account exists for ${email}, a password reset link has been sent.` };
    }
    return { success: true, message: `Password reset preview prepared for ${email}.` };
  },

  async updatePassword(password: string): Promise<{ success: boolean; error?: string }> {
    if (!supabase) return { success: false, error: 'Supabase is not configured.' };
    const { error } = await supabase.auth.updateUser({ password });
    return error ? { success: false, error: authError(error) } : { success: true };
  },
};
