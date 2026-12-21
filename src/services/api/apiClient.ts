import { supabase } from '../supabase/supabaseClient';

/** Express API client. Authenticated requests automatically forward the Supabase JWT. */

const configuredApiBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim();
const API_BASE_URL =
  (configuredApiBaseUrl || 'https://the-netrule-store-c6tv.onrender.com/api/v1')
    .replace(/\/+$/, '');

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
  accessToken?: string
): Promise<ApiResponse<T>> {
  const { data: sessionData } = supabase ? await supabase.auth.getSession() : { data: { session: null } };
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(sessionData.session?.access_token ? { Authorization: `Bearer ${sessionData.session.access_token}` } : {}),
    ...(options.headers as Record<string, string>),
  };

  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || `API Error (${response.status})`);
  }

  return (await response.json()) as ApiResponse<T>;
}

export const API_ENDPOINTS = {
  auth: {
    register: '/auth/register',
    login: '/auth/login',
    forgotPassword: '/auth/forgot-password',
    profile: '/auth/me',
  },
  products: '/products',
  categories: '/categories',
  orders: '/orders',
  payments: {
    createRazorpayOrder: '/payments/razorpay/create-order',
    verifyRazorpaySignature: '/payments/razorpay/verify',
  },
  contact: '/inquiries',
  newsletter: '/newsletter/subscribe',
} as const;
