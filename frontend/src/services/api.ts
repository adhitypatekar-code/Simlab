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
    : undefined) || (typeof window !== 'undefined'
    ? `http://${window.location.hostname}:8000/api/v1`
    : 'http://localhost:8000/api/v1');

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

const LEGACY_LEARNING_CACHE_KEYS = [
  'simulab_learning_progress',
  'simulab_quiz_history',
  'simulab_activity_history',
  'simulab_learning_sessions',
];

export function clearLegacyLearningCache(): void {
  LEGACY_LEARNING_CACHE_KEYS.forEach((key) => window.localStorage.removeItem(key));
}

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

export interface DashboardContinueLearningItem {
  resource_id: string;
  title: string;
  subject_id: string;
  subject_name: string;
  last_accessed: string;
  progress_percentage: number;
  navigation_path: string;
  resource_type: 'simulation' | 'topic';
  current_step: number;
  total_steps: number;
  completed: boolean;
}

export interface DashboardSummary {
  user_name: string;
  subjects_available: number;
  simulations_completed: number;
  total_simulations: number;
  learning_progress_percentage: number;
  quiz_accuracy_percentage: number;
  total_quizzes_attempted: number;
  total_learning_time_seconds: number;
  total_learning_sessions: number;
  recent_activities: Array<{
    id: number;
    event_type: string;
    topic_id?: string | null;
    title: string;
    description?: string | null;
    timestamp: string;
  }>;
  continue_learning: DashboardContinueLearningItem[];
}

export interface TopicProgressRecord {
  id?: number | null;
  topic_id: string;
  title: string;
  is_opened: boolean;
  lesson_completed: boolean;
  quizzes_attempted: number;
  best_quiz_score: number;
  last_quiz_score: number;
  completion_percentage: number;
  updated_at?: string | null;
}

export interface ProgressSummary {
  total_topics: number;
  topics_opened: number;
  lessons_completed: number;
  quizzes_attempted: number;
  average_quiz_score: number;
  overall_completion_percentage: number;
  topics: TopicProgressRecord[];
}

export interface QuizSubmission {
  topic_id: string;
  submission_id: string;
  topic_title?: string;
  difficulty: string;
  score: number;
  total_questions: number;
  correct_answers: number;
  incorrect_answers: number;
  completed: boolean;
}

export interface LearningActivityInput {
  event_type: string;
  topic_id?: string;
  title: string;
  description?: string;
}

export interface LearningSessionInput {
  topic_id?: string;
  duration_seconds: number;
  session_date?: string;
}

export interface SimulationProgress {
  simulation_id: string;
  current_step: number;
  total_steps: number;
  input_state: unknown | null;
  completed: boolean;
  updated_at?: string | null;
}

export interface SimulationProgressUpdate {
  current_step: number;
  total_steps: number;
  input_state: unknown | null;
  completed: boolean;
}

export interface QuizAttemptRecord {
  id: number;
  topic_id: string;
  topic_title?: string | null;
  difficulty: string;
  score: number;
  total_questions: number;
  correct_answers: number;
  incorrect_answers: number;
  completed: boolean;
  created_at: string;
}

export interface LearningActivityRecord {
  id: number;
  event_type: string;
  topic_id?: string | null;
  title: string;
  description?: string | null;
  timestamp: string;
}

export interface LearningSessionRecord {
  id: number;
  topic_id?: string | null;
  duration_seconds: number;
  session_date: string;
  created_at: string;
}

export interface AnalyticsTopicRecord {
  topic_id: string;
  title: string;
  completion_percentage: number;
  lesson_completed: boolean;
  quizzes_attempted: number;
  best_quiz_score: number;
  average_quiz_score: number;
  current_difficulty: string;
  last_activity?: string | null;
}

export interface AnalyticsSummaryRecord {
  total_topics: number;
  topics_completed: number;
  topics_in_progress: number;
  topics_not_started: number;
  total_quizzes_attempted: number;
  average_quiz_score: number;
  highest_quiz_score: number;
  overall_completion_percentage: number;
  total_learning_time_seconds: number;
  daily_learning_time_seconds: number;
  weekly_learning_time_seconds: number;
  average_session_duration_seconds: number;
  strongest_topic?: string | null;
  weakest_topic?: string | null;
  strong_topics: string[];
  focus_areas: string[];
  insufficient_data: boolean;
  insufficient_data_message?: string | null;
  topic_analytics: AnalyticsTopicRecord[];
  daily_activity_trends: Array<{
    date: string;
    day_name: string;
    duration_minutes: number;
    activities_count: number;
  }>;
  recent_activities: LearningActivityRecord[];
  recent_quizzes: QuizAttemptRecord[];
  recommendations: Array<{
    id: string;
    topic_id: string;
    type: 'review_theory' | 'start_topic' | 'take_quiz' | 'try_harder' | 'launch_simulation';
    title: string;
    reason: string;
    action_label: string;
    action_path: string;
    priority: 'high' | 'medium' | 'low';
  }>;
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

export async function getDashboardSummary(): Promise<DashboardSummary> {
  return parseApiResponse(await authenticatedRequest('/dashboard/summary'));
}

export async function getProgress(): Promise<ProgressSummary> {
  return parseApiResponse(await authenticatedRequest('/progress'));
}

export async function getSimulationProgress(
  simulationId: string,
): Promise<SimulationProgress> {
  return parseApiResponse(await authenticatedRequest(
    `/progress/simulation/${encodeURIComponent(simulationId)}`,
  ));
}

export async function saveSimulationProgress(
  simulationId: string,
  progress: SimulationProgressUpdate,
): Promise<SimulationProgress> {
  return parseApiResponse(await authenticatedRequest(
    `/progress/simulation/${encodeURIComponent(simulationId)}`,
    { method: 'PUT', body: JSON.stringify(progress) },
  ));
}

export async function openLearningTopic(topicId: string): Promise<TopicProgressRecord> {
  return parseApiResponse(await authenticatedRequest(
    `/progress/topic/${encodeURIComponent(topicId)}/open`,
    { method: 'POST' },
  ));
}

export async function completeLearningLesson(
  topicId: string,
  title?: string,
): Promise<TopicProgressRecord> {
  return parseApiResponse(await authenticatedRequest('/progress/lesson', {
    method: 'POST',
    body: JSON.stringify({ topic_id: topicId, title }),
  }));
}

export async function submitQuizResult(
  submission: QuizSubmission,
): Promise<QuizAttemptRecord> {
  return parseApiResponse(await authenticatedRequest('/analytics/quizzes', {
    method: 'POST',
    body: JSON.stringify(submission),
  }));
}

export async function getAnalyticsSummary(): Promise<AnalyticsSummaryRecord> {
  return parseApiResponse(await authenticatedRequest('/analytics/summary'));
}

export async function getQuizHistory(): Promise<QuizAttemptRecord[]> {
  return parseApiResponse(await authenticatedRequest('/analytics/quizzes'));
}

export async function getActivityHistory(): Promise<LearningActivityRecord[]> {
  return parseApiResponse(await authenticatedRequest('/analytics/activities'));
}

export async function getLearningSessions(): Promise<LearningSessionRecord[]> {
  return parseApiResponse(await authenticatedRequest('/analytics/sessions'));
}

export async function logLearningActivity(
  activity: LearningActivityInput,
): Promise<LearningActivityRecord> {
  return parseApiResponse(await authenticatedRequest('/analytics/activities', {
    method: 'POST',
    body: JSON.stringify(activity),
  }));
}

export async function saveLearningSession(
  session: LearningSessionInput,
): Promise<Record<string, unknown>> {
  return parseApiResponse(await authenticatedRequest('/analytics/sessions', {
    method: 'POST',
    body: JSON.stringify(session),
  }));
}

export async function resetLearningProgress(): Promise<void> {
  await parseApiResponse(await authenticatedRequest('/progress/reset', { method: 'POST' }));
}

export async function resetLearningAnalytics(): Promise<void> {
  await parseApiResponse(await authenticatedRequest('/analytics/reset', { method: 'POST' }));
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
