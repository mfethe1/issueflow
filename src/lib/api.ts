const API_BASE = process.env.NEXT_PUBLIC_API_URL || "https://api-production-86f5.up.railway.app/api/v2";

async function fetchWithAuth(path: string, options: RequestInit = {}) {
  const token = localStorage.getItem("if_token");
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      ...(options.headers || {}),
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  if (res.status === 401) {
    localStorage.removeItem("if_token");
    window.location.href = "/login";
    throw new Error("Unauthorized");
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(err.message || `HTTP ${res.status}`);
  }
  return res.json();
}

export const api = {
  auth: {
    login: (email: string, password: string) =>
      fetchWithAuth("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),
    register: (data: { email: string; password: string; name: string; orgName: string }) =>
      fetchWithAuth("/auth/register", { method: "POST", body: JSON.stringify(data) }),
    refresh: () => fetchWithAuth("/auth/refresh", { method: "POST" }),
  },
  orgs: {
    me: () => fetchWithAuth("/orgs/me"),
    update: (data: any) => fetchWithAuth("/orgs/me", { method: "PUT", body: JSON.stringify(data) }),
    members: () => fetchWithAuth("/orgs/members"),
    invite: (email: string, role?: string) =>
      fetchWithAuth("/orgs/invite", { method: "POST", body: JSON.stringify({ email, role }) }),
  },
  projects: {
    list: () => fetchWithAuth("/projects"),
    create: (data: any) => fetchWithAuth("/projects", { method: "POST", body: JSON.stringify(data) }),
    get: (id: string) => fetchWithAuth(`/projects/${id}`),
    update: (id: string, data: any) => fetchWithAuth(`/projects/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: string) => fetchWithAuth(`/projects/${id}`, { method: "DELETE" }),
  },
  issues: {
    list: (params?: Record<string, string>) => {
      const qs = params ? "?" + new URLSearchParams(params).toString() : "";
      return fetchWithAuth(`/issues${qs}`);
    },
    create: (data: any) => fetchWithAuth("/issues", { method: "POST", body: JSON.stringify(data) }),
    get: (id: string) => fetchWithAuth(`/issues/${id}`),
    update: (id: string, data: any) => fetchWithAuth(`/issues/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: string) => fetchWithAuth(`/issues/${id}`, { method: "DELETE" }),
    changeStatus: (id: string, toStatus: string, note?: string) =>
      fetchWithAuth(`/issues/${id}/status`, { method: "POST", body: JSON.stringify({ to_status: toStatus, note }) }),
    assign: (id: string, userId: string) =>
      fetchWithAuth(`/issues/${id}/assign`, { method: "POST", body: JSON.stringify({ assigned_to: userId }) }),
    photos: (id: string) => fetchWithAuth(`/issues/${id}/photos`),
    uploadPhoto: (id: string, file: File) => {
      const form = new FormData();
      form.append("file", file);
      return fetchWithAuth(`/issues/${id}/photos`, { method: "POST", body: form });
    },
    comments: (id: string) => fetchWithAuth(`/issues/${id}/comments`),
    addComment: (id: string, content: string) =>
      fetchWithAuth(`/issues/${id}/comments`, { method: "POST", body: JSON.stringify({ content }) }),
    history: (id: string) => fetchWithAuth(`/issues/${id}/history`),
    map: (params?: Record<string, string>) => {
      const qs = params ? "?" + new URLSearchParams(params).toString() : "";
      return fetchWithAuth(`/issues/map${qs}`);
    },
  },
  billing: {
    plans: () => fetchWithAuth("/billing/plans"),
    subscribe: (priceId: string) =>
      fetchWithAuth("/billing/subscribe", { method: "POST", body: JSON.stringify({ price_id: priceId }) }),
    portal: () => fetchWithAuth("/billing/portal", { method: "POST" }),
    usage: () => fetchWithAuth("/billing/usage"),
  },
};
