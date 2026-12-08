import { HealthResponse } from '@/types';

/**
 * Normalizes any backend URL string:
 * - Trims whitespace
 * - Strips trailing slashes
 * - Appends /api/v1 if not already present
 * - Handles malformed input safely
 */
export function normalizeApiUrl(rawUrl?: string): string {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return 'http://localhost:8000/api/v1';
  }

  const trimmed = rawUrl.trim().replace(/\/+$/, '');
  if (!trimmed) {
    return 'http://localhost:8000/api/v1';
  }

  // If URL already ends with /api/v1, return as is
  if (trimmed.endsWith('/api/v1')) {
    return trimmed;
  }

  // If URL ends with /api (without /v1), append /v1
  if (trimmed.endsWith('/api')) {
    return `${trimmed}/v1`;
  }

  // Otherwise append /api/v1
  return `${trimmed}/api/v1`;
}

/**
 * Extracts the base origin/host URL without /api/v1 suffix.
 * Used for pointing to Swagger docs at /docs or Redoc at /redoc.
 */
export function extractBackendRootUrl(apiUrl: string): string {
  return apiUrl.replace(/\/api\/v1\/?$/, '').replace(/\/api\/?$/, '');
}

// Canonical environment variable resolution:
// 1. VITE_API_URL (canonical production variable used on Vercel)
// 2. VITE_API_BASE_URL (legacy/local development variable)
// 3. Fallback to local FastAPI development server: http://localhost:8000/api/v1
const rawEnvUrl =
  (typeof import.meta !== 'undefined' && import.meta.env
    ? import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL
    : undefined) || 'http://localhost:8000/api/v1';

export const API_BASE_URL = normalizeApiUrl(rawEnvUrl);
export const BACKEND_ROOT_URL = extractBackendRootUrl(API_BASE_URL);
export const API_DOCS_URL = `${BACKEND_ROOT_URL}/docs`;

export interface AuthUser {
  id: number;
  email: string;
  full_name?: string | null;
  college?: string | null;
  course?: string | null;
  year_of_study?: string | null;
}

export interface AuthResult {
  access_token: string;
  token_type: string;
  user: AuthUser;
}

export const AUTH_TOKEN_KEY = 'simulab_access_token';

export type BookmarkResourceType = 'simulation' | 'topic';

export interface BookmarkRecord {
  id: number;
  resource_type: BookmarkResourceType;
  resource_id: string;
  title: string;
  href: string;
  subject: string;
  description: string;
  created_at: string;
}

export interface BookmarkInput extends Omit<BookmarkRecord, 'id' | 'created_at'> {}

export interface UserSettings {
  language: 'en' | 'es' | 'hi' | 'fr' | 'de';
  weekly_study_goal_minutes: number;
  reduced_motion: boolean;
  learning_reminders: boolean;
  updated_at?: string | null;
}

export const DEFAULT_USER_SETTINGS: UserSettings = {
  language: 'en',
  weekly_study_goal_minutes: 300,
  reduced_motion: false,
  learning_reminders: false,
};

async function authenticatedRequest(path: string, options: RequestInit = {}): Promise<Response> {
  const token = window.localStorage.getItem(AUTH_TOKEN_KEY);
  const response = await fetchWithTimeout(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      Accept: 'application/json',
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  if (response.status === 401) {
    window.localStorage.removeItem(AUTH_TOKEN_KEY);
    window.location.assign('/login');
    throw new Error('Your session has expired. Please sign in again.');
  }
  return response;
}

async function parseApiResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(typeof body.detail === 'string' ? body.detail : 'The request could not be completed.');
  }
  if (response.status === 204) return undefined as T;
  return response.json();
}

export async function getBookmarks(): Promise<BookmarkRecord[]> {
  return parseApiResponse(await authenticatedRequest('/bookmarks'));
}

export async function addBookmark(bookmark: BookmarkInput): Promise<BookmarkRecord> {
  return parseApiResponse(await authenticatedRequest('/bookmarks', { method: 'POST', body: JSON.stringify(bookmark) }));
}

export async function removeBookmark(bookmarkId: number): Promise<void> {
  return parseApiResponse(await authenticatedRequest(`/bookmarks/${bookmarkId}`, { method: 'DELETE' }));
}

export async function getUserSettings(): Promise<UserSettings> {
  return parseApiResponse(await authenticatedRequest('/settings'));
}

export async function saveUserSettings(settings: UserSettings): Promise<UserSettings> {
  return parseApiResponse(await authenticatedRequest('/settings', { method: 'PUT', body: JSON.stringify(settings) }));
}

export async function authenticate(
  email: string,
  password: string,
  register = false,
  profile?: { full_name: string; college?: string; course?: string; year_of_study?: string },
): Promise<AuthResult> {
  try {
    const response = await fetchWithTimeout(`${API_BASE_URL}/auth/${register ? 'register' : 'login'}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        email: email.trim(),
        password,
        ...(register && profile ? profile : {}),
      }),
      // Render's free service can take a while to wake after inactivity.
      timeoutMs: 60000,
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      const detail = typeof body.detail === 'string'
        ? body.detail
        : Array.isArray(body.detail)
          ? body.detail.map((issue: { msg?: string }) => issue.msg).filter(Boolean).join(' ')
          : 'Authentication failed. Please check your details and try again.';
      throw new Error(detail);
    }
    return body as AuthResult;
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new Error('The server is taking longer than expected to respond. Please try again in a moment.');
    }
    if (error instanceof TypeError) {
      throw new Error('Could not reach the server. Check your internet connection and try again.');
    }
    throw error;
  }
}

export async function getCurrentUser(token: string): Promise<AuthUser> {
  const response = await fetchWithTimeout(`${API_BASE_URL}/auth/me`, {
    headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error('Your session has expired. Please sign in again.');
  return response.json();
}

export async function updateCurrentUser(profile: {
  full_name: string;
  college?: string | null;
  course?: string | null;
  year_of_study?: string | null;
}): Promise<AuthUser> {
  return parseApiResponse(await authenticatedRequest('/auth/profile', {
    method: 'PUT',
    body: JSON.stringify(profile),
  }));
}

export interface FetchOptions extends RequestInit {
  timeoutMs?: number;
  retries?: number;
  retryDelayMs?: number;
}

/**
 * Custom fetch wrapper with configurable timeout via AbortController.
 * Default timeout: 10,000ms (to accommodate free-tier cold starts).
 */
export async function fetchWithTimeout(
  url: string,
  options: FetchOptions = {}
): Promise<Response> {
  const { timeoutMs = 10000, ...fetchOptions } = options;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...fetchOptions,
      signal: controller.signal,
    });
    return response;
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Custom fetch wrapper with bounded retry and exponential backoff for GET / idempotent calls.
 * Never causes uncontrolled loops. Retries only on network failure, timeout, or 503/504 status.
 */
export async function fetchWithRetry(
  url: string,
  options: FetchOptions = {}
): Promise<Response> {
  const {
    retries = 2,
    retryDelayMs = 1500,
    ...restOptions
  } = options;

  let attempt = 0;
  let lastError: Error | null = null;

  while (attempt <= retries) {
    try {
      const response = await fetchWithTimeout(url, restOptions);
      // If 503 (service waking or unavailable) and retries remain, back off and retry
      if (response.status === 503 && attempt < retries) {
        attempt++;
        await new Promise((resolve) => setTimeout(resolve, retryDelayMs * attempt));
        continue;
      }
      return response;
    } catch (err: any) {
      lastError = err instanceof Error ? err : new Error(String(err));
      // Retry only on network failure or abort timeout
      if (attempt < retries) {
        attempt++;
        await new Promise((resolve) => setTimeout(resolve, retryDelayMs * attempt));
      } else {
        break;
      }
    }
  }

  throw lastError || new Error(`Request failed after ${retries} retries`);
}

/**
 * Active health check with cold-start awareness.
 * Calls /api/v1/health with timeout and bounded retry.
 */
export async function checkBackendHealth(
  options?: { timeoutMs?: number; retries?: number }
): Promise<HealthResponse> {
  const response = await fetchWithRetry(`${API_BASE_URL}/health`, {
    timeoutMs: options?.timeoutMs ?? 8000,
    retries: options?.retries ?? 1,
    headers: {
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Health check failed with status ${response.status}`);
  }

  return response.json();
}
