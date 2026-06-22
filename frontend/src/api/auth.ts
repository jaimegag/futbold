import { API_BASE } from './config';
import { handleResponse } from './client';

const BASE = `${API_BASE}/api/auth`;

export type UserRole = 'MANAGER' | 'VIEWER';

export interface AuthUser {
  username: string;
  role: UserRole;
}

export const authApi = {
  login: (username: string, password: string): Promise<AuthUser> =>
    fetch(`${BASE}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
      credentials: 'include',
    }).then(r => handleResponse<AuthUser>(r)),

  me: (): Promise<AuthUser> =>
    fetch(`${BASE}/me`, { credentials: 'include' }).then(r => handleResponse<AuthUser>(r)),

  logout: (): Promise<void> =>
    fetch(`${BASE}/logout`, { method: 'POST', credentials: 'include' }).then(r => {
      if (!r.ok) throw new Error('Logout failed');
    }),
};
