import {
  API_BASE_URL,
  authenticate,
} from '@/services/api';

export const ADMIN_TOKEN_KEY = 'simulab_admin_access_token';

export interface AdminDateRange {
  start_date: string;
  end_date: string;
}

export interface AdminSession {
  authorized: true;
  user: {
    id: number;
    email: string;
    full_name: string | null;
  };
}

export interface AdminOverview {
  period_start: string;
  period_end: string;
  total_students: number;
  new_registrations: number;
  active_students: number;
  inactive_students: number;
  total_topics: number;
  overall_completion_percentage: number;
  total_learning_time_seconds: number;
  total_learning_sessions: number;
  total_quiz_attempts: number;
  total_simulation_launches: number;
  recent_activities: AdminRecentActivity[];
}

export interface AdminTrendPoint {
  date: string;
  count: number;
}

export interface AdminTopicUsage {
  topic_id: string;
  title: string;
  attempts: number;
  students: number;
}

export interface AdminAnalytics {
  period_start: string;
  period_end: string;
  registrations: AdminTrendPoint[];
  daily_active_students: AdminTrendPoint[];
  learning_activities: AdminTrendPoint[];
  most_used_simulations: AdminTopicUsage[];
  most_attempted_quizzes: AdminTopicUsage[];
  topics: AdminTopicAnalytics[];
}

export interface AdminRecentActivity {
  id: number;
  student_id: number;
  student_name: string | null;
  event_type: string;
  topic_id: string | null;
  title: string;
  timestamp: string;
}

export interface AdminTopicAnalytics {
  topic_id: string;
  title: string;
  students: number;
  activity_count: number;
  learning_sessions: number;
  learning_time_seconds: number;
  completion_percentage: number;
  quiz_attempts: number;
  average_quiz_score: number | null;
}

export interface AdminStudentListItem {
  id: number;
  full_name: string | null;
  email: string;
  registered_at: string;
  last_active_at: string | null;
  learning_activity_count: number;
  learning_session_count: number;
  quiz_attempt_count: number;
  overall_completion_percentage: number;
}

export interface AdminStudentPage {
  items: AdminStudentListItem[];
  total: number;
  page: number;
  page_size: number;
}

export interface AdminTopicProgress {
  topic_id: string;
  title: string;
  is_opened: boolean;
  lesson_completed: boolean;
  quizzes_attempted: number;
  best_quiz_score: number;
  average_quiz_score: number;
  completion_percentage: number;
}

export interface AdminActivity {
  id: number;
  event_type: string;
  topic_id: string | null;
  title: string;
  description: string | null;
  timestamp: string;
}

export interface AdminQuizAttempt {
  id: number;
  topic_id: string;
  topic_title: string | null;
  difficulty: string;
  score: number;
  total_questions: number;
  correct_answers: number;
  incorrect_answers: number;
  completed: boolean;
  created_at: string;
}

export interface AdminLearningSession {
  id: number;
  topic_id: string | null;
  duration_seconds: number;
  session_date: string;
  created_at: string;
}

export interface AdminStudentDetail extends AdminStudentListItem {
  topics: AdminTopicProgress[];
  strong_topics: string[];
  weak_topics: string[];
  simulation_activities: AdminActivity[];
  recent_activities: AdminActivity[];
  quiz_attempts: AdminQuizAttempt[];
  learning_sessions: AdminLearningSession[];
}

export interface AdminSimulationUsage {
  simulation_id: string;
  title: string;
  subject_id: string;
  launches: number;
  completions: number;
  students_used: number;
  learning_sessions: number;
  active_seconds: number;
}

export interface AdminSimulationTrend {
  date: string;
  launches: number;
  learning_sessions: number;
}

export interface AdminSimulations {
  period_start: string;
  period_end: string;
  total_launches: number;
  total_learning_sessions: number;
  simulations: AdminSimulationUsage[];
  usage_trends: AdminSimulationTrend[];
}

async function responseData<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let message = 'The administrator request could not be completed.';
    try {
      const body = await response.json();
      if (typeof body.detail === 'string') message = body.detail;
    } catch {
      // The response may be empty or non-JSON.
    }
    throw new Error(message);
  }
  return response.json() as Promise<T>;
}

export async function getAdminSession(token: string): Promise<AdminSession | null> {
  const response = await fetch(`${API_BASE_URL}/admin/session`, {
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
  });
  if (response.status === 401 || response.status === 403) return null;
  return responseData<AdminSession>(response);
}

export async function authenticateAdmin(
  email: string,
  password: string,
): Promise<AdminSession> {
  const result = await authenticate(email, password);
  const session = await getAdminSession(result.access_token);
  if (!session) {
    throw new Error('This account does not have administrator access.');
  }
  window.localStorage.setItem(ADMIN_TOKEN_KEY, result.access_token);
  return session;
}

export function logoutAdmin(): void {
  window.localStorage.removeItem(ADMIN_TOKEN_KEY);
}

async function adminRequest<T>(path: string): Promise<T> {
  const token = window.localStorage.getItem(ADMIN_TOKEN_KEY);
  if (!token) {
    window.location.assign('/admin/login');
    throw new Error('Administrator sign-in is required.');
  }
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
  });
  if (response.status === 401 || response.status === 403) {
    logoutAdmin();
    window.location.assign('/admin/login');
    throw new Error('Your administrator session has expired.');
  }
  return responseData<T>(response);
}

function rangeQuery(range: AdminDateRange): string {
  const query = new URLSearchParams({
    start_date: range.start_date,
    end_date: range.end_date,
  });
  return `?${query.toString()}`;
}

export function getAdminOverview(range: AdminDateRange): Promise<AdminOverview> {
  return adminRequest(`/admin/overview${rangeQuery(range)}`);
}

export function getAdminAnalytics(range: AdminDateRange): Promise<AdminAnalytics> {
  return adminRequest(`/admin/analytics${rangeQuery(range)}`);
}

export function getAdminStudents(
  search: string,
  page: number,
  pageSize: number,
): Promise<AdminStudentPage> {
  const query = new URLSearchParams({
    page: String(page),
    page_size: String(pageSize),
  });
  if (search.trim()) query.set('search', search.trim());
  return adminRequest(`/admin/users?${query.toString()}`);
}

export function getAdminStudent(userId: number): Promise<AdminStudentDetail> {
  return adminRequest(`/admin/users/${encodeURIComponent(userId)}`);
}

export function getAdminSimulations(range: AdminDateRange): Promise<AdminSimulations> {
  return adminRequest(`/admin/simulations${rangeQuery(range)}`);
}
