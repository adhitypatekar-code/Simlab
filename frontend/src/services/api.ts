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
