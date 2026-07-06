import { webEnv } from "../../../lib/env";

interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

interface AuthUser {
  id: string;
  email: string;
  displayName: string | null;
  avatarUrl: string | null;
  role: string;
}

interface AuthResponse {
  user: AuthUser;
  tokens: AuthTokens;
}

const BASE = webEnv.apiBaseUrl;

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(
      body.message || body.error?.message || `HTTP ${res.status}`,
    );
  }
  return res.json();
}

export const authApi = {
  async register(
    email: string,
    password: string,
    displayName?: string,
  ): Promise<AuthResponse> {
    const res = await fetch(`${BASE}/api/v1/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, displayName }),
    });
    return handleResponse<AuthResponse>(res);
  },

  async login(email: string, password: string): Promise<AuthResponse> {
    const res = await fetch(`${BASE}/api/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    return handleResponse<AuthResponse>(res);
  },

  async logout(refreshToken: string): Promise<void> {
    await fetch(`${BASE}/api/v1/auth/logout`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });
  },

  async refresh(refreshToken: string): Promise<AuthResponse> {
    const res = await fetch(`${BASE}/api/v1/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });
    return handleResponse<AuthResponse>(res);
  },

  async getMe(accessToken: string): Promise<AuthUser> {
    const res = await fetch(`${BASE}/api/v1/auth/me`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
    return handleResponse<AuthUser>(res);
  },
};
