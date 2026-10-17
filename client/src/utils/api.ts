const API_BASE = "http://localhost:5000/api";

export const getToken = (): string | null => {
  return localStorage.getItem("cc_admin_token");
};

export const setToken = (token: string): void => {
  localStorage.setItem("cc_admin_token", token);
};

export const removeToken = (): void => {
  localStorage.removeItem("cc_admin_token");
  localStorage.removeItem("cc_admin_user");
};

export const getStoredUser = () => {
  try {
    const raw = localStorage.getItem("cc_admin_user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const setStoredUser = (user: any) => {
  localStorage.setItem("cc_admin_user", JSON.stringify(user));
};

export const apiRequest = async (
  endpoint: string,
  options: RequestInit = {}
) => {
  const token = getToken();
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  // If body is NOT FormData, default to application/json
  if (options.body && !(options.body instanceof FormData)) {
    if (!headers["Content-Type"]) {
      headers["Content-Type"] = "application/json";
    }
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || `Request failed with status ${response.status}`);
  }

  return data;
};
