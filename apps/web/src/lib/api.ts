export interface SessionUser {
  id: string;
  username: string;
  displayName?: string;
  role: string;
}

export interface Session {
  accessToken: string;
  refreshToken: string;
  user: SessionUser;
}

const API_BASE =
  import.meta.env.VITE_API_BASE_URL ?? (window.location.protocol === 'file:' ? 'http://localhost:3000/api' : '/api');
const SESSION_KEY = 'huberp_web_session';

export function loadSession(): Session | null {
  const raw = localStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Session;
  } catch {
    localStorage.removeItem(SESSION_KEY);
    return null;
  }
}

export function saveSession(session: Session | null) {
  if (!session) {
    localStorage.removeItem(SESSION_KEY);
    return;
  }
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export async function login(username: string, password: string): Promise<Session> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
  } catch {
    throw new Error('API servisine ulaşılamıyor. PostgreSQL ve HubERP API çalışıyor olmalı.');
  }
  if (!response.ok) throw new Error('Kullanıcı adı veya şifre hatalı');
  const data = await response.json();
  return data as Session;
}

export async function apiGet<T>(path: string): Promise<T> {
  return apiRequest<T>(path);
}

export async function apiPost<T>(path: string, body?: unknown): Promise<T> {
  return apiRequest<T>(path, { method: 'POST', body });
}

export async function apiPatch<T>(path: string, body?: unknown): Promise<T> {
  return apiRequest<T>(path, { method: 'PATCH', body });
}

async function apiRequest<T>(path: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
  const session = loadSession();
  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method: options.method ?? 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(session?.accessToken ? { Authorization: `Bearer ${session.accessToken}` } : {})
      },
      body: options.body ? JSON.stringify(options.body) : undefined
    });
  } catch {
    throw new Error('API servisine ulaşılamıyor. PostgreSQL ve HubERP API çalışıyor olmalı.');
  }

  if (response.status === 401) {
    saveSession(null);
    window.location.reload();
    throw new Error('Oturum süresi doldu');
  }

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `API hatası: ${response.status}`);
  }

  return response.json() as Promise<T>;
}
