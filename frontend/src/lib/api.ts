const API_BASE = import.meta.env.VITE_API_URL || '/api';
const TOKEN_KEY = 'athletix_token';

export function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token: string | null): void {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function apiFetch<T = any>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  const isFormData = options.body instanceof FormData;
  if (!isFormData && options.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    let msg = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      msg = data.detail || data.message || msg;
    } catch {
      // ignore json parse error
    }
    throw new ApiError(res.status, msg);
  }

  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    return res.json();
  }
  return (await res.text()) as unknown as T;
}

export async function uploadFile(category: 'avatars' | 'certificates' | 'facilities', file: File) {
  const fd = new FormData();
  fd.append('category', category);
  fd.append('file', file);
  return apiFetch<{ url: string; filename: string }>('/uploads', {
    method: 'POST',
    body: fd,
  });
}

export const ROLE_LABELS: Record<string, string> = {
  athlete: 'Athlete',
  coach: 'Coach',
  academy: 'Sports Academy',
  facility_owner: 'Facility Owner',
  organizer: 'Competition Organizer',
  admin: 'Administrator',
};

export function mediaUrl(path?: string | null): string | undefined {
  if (!path) return undefined;
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  if (API_BASE.startsWith('http')) {
    const origin = API_BASE.replace(/\/api\/?$/, '');
    return `${origin}${path}`;
  }
  return path;
}
