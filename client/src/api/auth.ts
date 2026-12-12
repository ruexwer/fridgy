import { AUTH_TIMEOUT_MS, MOCK_AUTH } from '@/lib/config';
import { getAccessToken } from '@/lib/token-storage';

import { mockAuthApi } from './auth.mock';
import { request } from './client';

export type User = {
  id: string;
  email: string;
  displayName?: string | null;
};

export type LoginResponse = {
  accessToken: string;
  tokenType: 'Bearer';
  user: User;
};

const serverAuthApi = {
  register: (body: { email: string; password: string; displayName?: string }) =>
    request<User>('/auth/register', { method: 'POST', body, timeoutMs: AUTH_TIMEOUT_MS }),

  login: (body: { email: string; password: string }) =>
    request<LoginResponse>('/auth/login', { method: 'POST', body, timeoutMs: AUTH_TIMEOUT_MS }),

  me: () => request<{ id: string; email: string; displayName?: string | null }>('/auth/me', { auth: true, timeoutMs: AUTH_TIMEOUT_MS }),

  logout: () =>
    request<{ message: string }>('/auth/logout', { method: 'POST', auth: true, timeoutMs: AUTH_TIMEOUT_MS }),

  forgotPassword: (email: string) =>
    request<{ message: string }>('/auth/forgot-password', {
      method: 'POST',
      body: { email },
      timeoutMs: AUTH_TIMEOUT_MS,
    }),

  resetPassword: (token: string, newPassword: string) =>
    request<{ message: string }>('/auth/reset-password', {
      method: 'POST',
      body: { token, newPassword },
      timeoutMs: AUTH_TIMEOUT_MS,
    }),
};

export const authApi: typeof serverAuthApi = MOCK_AUTH
  ? { ...mockAuthApi, me: async () => mockAuthApi.me(await getAccessToken()) }
  : serverAuthApi;
