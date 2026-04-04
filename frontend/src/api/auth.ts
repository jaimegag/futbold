import { API_BASE } from './config';

const BASE = `${API_BASE}/api/auth`;

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error((body as { error?: string }).error ?? 'Request failed');
  }
  return res.json() as Promise<T>;
}

export interface AuthUser {
  username: string;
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
