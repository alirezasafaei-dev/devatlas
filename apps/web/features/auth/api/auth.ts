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
  emailVerifiedAt: string | null;
}

interface AuthResponse {
  user: AuthUser;
  tokens: AuthTokens;
}

const BASE = webEnv.apiBaseUrl;

function formatApiError(body: {
  message?: string;
  error?: { message?: string | string[] };
}): string {
  const message = body.error?.message ?? body.message;
  if (Array.isArray(message)) {
    return message.join(", ");
  }
  return message || "Request failed";
}

async function handleResponse<T>(res: Response): Promise<T> {
  const body = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(formatApiError(body));
  }

  if (body && typeof body === "object" && "data" in body) {
    return body.data as T;
  }

  return body as T;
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

  async verifyEmail(token: string): Promise<{ user: AuthUser }> {
    const res = await fetch(`${BASE}/api/v1/auth/verify-email`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    });
    return handleResponse<{ user: AuthUser }>(res);
  },

  async resendVerification(accessToken: string): Promise<void> {
    const res = await fetch(`${BASE}/api/v1/auth/resend-verification`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(formatApiError(body));
    }
  },
};
