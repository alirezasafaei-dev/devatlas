import { webEnv } from "../../../lib/env";

interface Org {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  logoUrl: string | null;
  role?: string;
  createdAt: string;
}

interface Member {
  id: string;
  userId: string;
  email: string;
  displayName: string | null;
  avatarUrl: string | null;
  role: string;
  acceptedAt: string | null;
  createdAt: string;
}

interface Invitation {
  id: string;
  organizationId: string;
  organizationName?: string;
  organizationSlug?: string;
  email: string;
  role: string;
  token: string;
  invitedAt: string;
  expiresAt: string;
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

function headers(token: string) {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

export const orgApi = {
  async create(
    token: string,
    data: { name: string; slug: string; description?: string },
  ): Promise<Org> {
    const res = await fetch(`${BASE}/api/v1/orgs`, {
      method: "POST",
      headers: headers(token),
      body: JSON.stringify(data),
    });
    return handleResponse<Org>(res);
  },

  async list(token: string): Promise<Org[]> {
    const res = await fetch(`${BASE}/api/v1/orgs`, {
      headers: headers(token),
    });
    return handleResponse<Org[]>(res);
  },

  async get(token: string, slug: string): Promise<Org> {
    const res = await fetch(`${BASE}/api/v1/orgs/${slug}`, {
      headers: headers(token),
    });
    return handleResponse<Org>(res);
  },

  async update(token: string, slug: string, data: Partial<Org>): Promise<Org> {
    const res = await fetch(`${BASE}/api/v1/orgs/${slug}`, {
      method: "PUT",
      headers: headers(token),
      body: JSON.stringify(data),
    });
    return handleResponse<Org>(res);
  },

  async delete(token: string, slug: string): Promise<void> {
    await fetch(`${BASE}/api/v1/orgs/${slug}`, {
      method: "DELETE",
      headers: headers(token),
    });
  },

  async getMembers(token: string, slug: string): Promise<Member[]> {
    const res = await fetch(`${BASE}/api/v1/orgs/${slug}/members`, {
      headers: headers(token),
    });
    return handleResponse<Member[]>(res);
  },

  async updateMemberRole(
    token: string,
    slug: string,
    memberId: string,
    role: string,
  ): Promise<Member> {
    const res = await fetch(
      `${BASE}/api/v1/orgs/${slug}/members/${memberId}/role`,
      {
        method: "PUT",
        headers: headers(token),
        body: JSON.stringify({ role }),
      },
    );
    return handleResponse<Member>(res);
  },

  async removeMember(
    token: string,
    slug: string,
    memberId: string,
  ): Promise<void> {
    await fetch(`${BASE}/api/v1/orgs/${slug}/members/${memberId}`, {
      method: "DELETE",
      headers: headers(token),
    });
  },

  async invite(
    token: string,
    slug: string,
    data: { email: string; role?: string },
  ): Promise<{ message: string; token?: string }> {
    const res = await fetch(`${BASE}/api/v1/orgs/${slug}/invites`, {
      method: "POST",
      headers: headers(token),
      body: JSON.stringify(data),
    });
    return handleResponse<{ message: string; token?: string }>(res);
  },

  async getInvitations(token: string, slug: string): Promise<Invitation[]> {
    const res = await fetch(`${BASE}/api/v1/orgs/${slug}/invites`, {
      headers: headers(token),
    });
    return handleResponse<Invitation[]>(res);
  },

  async getPendingInvites(token: string): Promise<Invitation[]> {
    const res = await fetch(`${BASE}/api/v1/orgs/invites/pending`, {
      headers: headers(token),
    });
    return handleResponse<Invitation[]>(res);
  },

  async acceptInvite(token: string, inviteToken: string): Promise<void> {
    await fetch(`${BASE}/api/v1/orgs/invites/${inviteToken}/accept`, {
      method: "POST",
      headers: headers(token),
    });
  },

  async declineInvite(token: string, inviteToken: string): Promise<void> {
    await fetch(`${BASE}/api/v1/orgs/invites/${inviteToken}/decline`, {
      method: "POST",
      headers: headers(token),
    });
  },
};
