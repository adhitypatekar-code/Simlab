import React, { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  ChartNoAxesCombined,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Search,
  Users,
} from 'lucide-react';
import {
  Link,
  Navigate,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom';
import { QUIZ_QUESTIONS } from '@/data/quizQuestions';
import { SIMULATIONS } from '@/data/simulations';
import { SUBJECTS } from '@/data/subjects';
import { LEARNING_CONTENT } from '@/data/learningContent';
import {
  AdminAnalytics,
  AdminDateRange,
  AdminStudentDetail,
  AdminStudentPage,
  AdminTopicAnalytics,
  ADMIN_TOKEN_KEY,
  authenticateAdmin,
  getAdminAnalytics,
  getAdminOverview,
  getAdminSession,
  getAdminSimulations,
  getAdminStudent,
  getAdminStudents,
  logoutAdmin,
} from './adminApi';
import {
  AdminDateRangeFilter,
  AdminPanel,
  EmptyState,
  ErrorPanel,
  formatAdminDate,
  LoadingPanel,
  PageHeading,
  StatCard,
  TrendBars,
  defaultAdminDateRange,
} from './components/AdminComponents';

const linkStyle = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
    isActive
      ? 'bg-blue-50 text-blue-800'
      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950'
  }`;

export const RequireAdmin: React.FC = () => {
  const location = useLocation();
  const [state, setState] = useState<'checking' | 'allowed' | 'denied' | 'error'>('checking');
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    const token = window.localStorage.getItem(ADMIN_TOKEN_KEY);
    if (!token) {
      setState('denied');
      return () => {
        active = false;
      };
    }

    setState('checking');
    getAdminSession(token)
      .then((session) => {
        if (!active) return;
        if (session) {
          setState('allowed');
        } else {
          logoutAdmin();
          setState('denied');
        }
      })
      .catch((requestError: unknown) => {
        if (!active) return;
        setError(
          requestError instanceof Error
            ? requestError.message
            : 'Could not verify administrator access.',
        );
        setState('error');
      });
    return () => {
      active = false;
    };
  }, [retry]);

  if (state === 'checking') {
    return <div className="flex min-h-screen items-center justify-center px-4 text-sm text-slate-600" role="status">Verifying administrator access...</div>;
  }
  if (state === 'denied') {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }
  if (state === 'error') {
    return (
      <main className="mx-auto max-w-xl p-6 pt-16">
        <ErrorPanel message={error} onRetry={() => setRetry((value) => value + 1)} />
      </main>
    );
  }
  return <Outlet />;
};

export const AdminLayout: React.FC = () => {
  const navigate = useNavigate();
  const navigation = [
    { to: '/admin/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/admin/users', label: 'Students', icon: Users },
    { to: '/admin/analytics', label: 'Learning Analytics', icon: ChartNoAxesCombined },
    { to: '/admin/content', label: 'Content Overview', icon: BookOpen },
  ];

  const handleLogout = () => {
    logoutAdmin();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 md:flex">
      <aside className="border-b border-slate-200 bg-white p-4 md:min-h-screen md:w-64 md:border-b-0 md:border-r md:p-5">
        <Link to="/admin/dashboard" className="flex items-center gap-3 px-2 py-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-700 text-white">
            <GraduationCap className="h-5 w-5" />
          </span>
          <span>
            <span className="block text-base font-black tracking-tight">SimuLab</span>
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">Administration</span>
          </span>
        </Link>
        <nav aria-label="Admin navigation" className="mt-5 flex gap-1 overflow-x-auto md:block md:space-y-1">
          {navigation.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={linkStyle}>
              <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span className="whitespace-nowrap">{label}</span>
            </NavLink>
          ))}
        </nav>
        <button
          type="button"
          onClick={handleLogout}
          className="mt-3 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-rose-50 hover:text-rose-700 md:mt-8"
        >
          <LogOut aria-hidden="true" className="h-4 w-4" />
          Logout
        </button>
      </aside>
      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-7xl">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export const AdminLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await authenticateAdmin(email.trim(), password);
      navigate('/admin/dashboard', { replace: true });
    } catch (requestError: unknown) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Unable to sign in as an administrator.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/60 sm:p-9">
        <Link to="/" className="text-sm font-bold text-blue-700 hover:text-blue-900">SimuLab</Link>
        <p className="mt-8 text-xs font-bold uppercase tracking-[0.18em] text-blue-700">Administrator access</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-950">Admin sign in</h1>
        <p className="mt-2 text-sm text-slate-600">Sign in with an existing account that has administrator privileges.</p>
        <form className="mt-7 space-y-4" onSubmit={onSubmit}>
          <label className="block text-sm font-semibold text-slate-700" htmlFor="admin-email">
            Email
            <input
              id="admin-email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
            />
          </label>
          <label className="block text-sm font-semibold text-slate-700" htmlFor="admin-password">
            Password
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
            />
          </label>
          {error && <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-800" role="alert">{error}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-blue-700 px-4 py-3 text-sm font-bold text-white transition hover:bg-blue-800 disabled:cursor-wait disabled:opacity-60"
          >
            {submitting ? 'Verifying...' : 'Sign in securely'}
          </button>
        </form>
      </section>
    </main>
  );
};

function formatDuration(seconds: number): string {
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;
  return remaining ? `${hours} hr ${remaining} min` : `${hours} hr`;
}

function useAdminRangeData<T>(
  loader: (range: AdminDateRange) => Promise<T>,
  range: AdminDateRange,
  retry: number,
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    loader(range)
      .then((result) => {
        if (active) setData(result);
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : 'Unable to load administrator data.',
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [loader, range, retry]);

  return { data, loading, error };
}

const loadAdminOverview = (range: AdminDateRange) =>
  Promise.all([getAdminOverview(range), getAdminAnalytics(range)]);

export const AdminOverviewPage: React.FC = () => {
  const [range, setRange] = useState<AdminDateRange>(defaultAdminDateRange);
  const [retry, setRetry] = useState(0);
  const { data, loading, error } = useAdminRangeData(loadAdminOverview, range, retry);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <PageHeading eyebrow="Platform overview" title="Admin Dashboard" description="Live platform activity and learning outcomes from student records." />
        <AdminDateRangeFilter value={range} onApply={setRange} />
      </div>
      {error && <ErrorPanel message={error} onRetry={() => setRetry((value) => value + 1)} />}
      {loading && !data ? <LoadingPanel /> : data && (
        <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Registered students" value={data[0].total_students} detail={`${data[0].new_registrations} new in selected period`} icon={Users} />
            <StatCard label="Active students" value={data[0].active_students} detail={`${data[0].inactive_students} inactive in selected period`} icon={GraduationCap} />
            <StatCard label="Learning topics" value={data[0].total_topics} detail="Available in the learning catalogue" icon={BookOpen} />
            <StatCard label="Overall completion" value={`${data[0].overall_completion_percentage}%`} detail="Average mastery across student accounts" icon={ChartNoAxesCombined} />
            <StatCard label="Quiz attempts" value={data[0].total_quiz_attempts} detail="Recorded in selected period" icon={ChartNoAxesCombined} />
            <StatCard label="Learning sessions" value={data[0].total_learning_sessions} detail="Recorded in selected period" icon={BookOpen} />
            <StatCard label="Learning time" value={formatDuration(data[0].total_learning_time_seconds)} detail="Student session time in selected period" icon={ChartNoAxesCombined} />
            <StatCard label="Simulation launches" value={data[0].total_simulation_launches} detail="Recorded in selected period" icon={LayoutDashboard} />
          </section>
          <section className="grid gap-5 xl:grid-cols-3">
            <AdminPanel title="Student registrations" description="New student accounts by day">
              <TrendBars points={data[1].registrations} />
            </AdminPanel>
            <AdminPanel title="Daily active students" description="Distinct students with recorded learning activity">
              <TrendBars points={data[1].daily_active_students} />
            </AdminPanel>
            <AdminPanel title="Learning activity" description="Recorded student events by day">
              <TrendBars points={data[1].learning_activities} />
            </AdminPanel>
          </section>
          <AdminPanel title="Recent student activity" description="Latest recorded student events in the selected period">
            {data[0].recent_activities.length === 0 ? <EmptyState>No student activity was recorded in this period.</EmptyState> : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[620px] text-left text-sm">
                  <thead className="text-xs uppercase tracking-wide text-slate-500">
                    <tr><th className="py-2 pr-4">Student</th><th className="py-2 pr-4">Activity</th><th className="py-2 pr-4">Topic</th><th className="py-2">When</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data[0].recent_activities.map((activity) => (
                      <tr key={activity.id}>
                        <td className="py-3 pr-4 font-semibold">{activity.student_name || `Student #${activity.student_id}`}</td>
                        <td className="py-3 pr-4">{activity.title}</td>
                        <td className="py-3 pr-4 text-slate-600">{activity.topic_id || '—'}</td>
                        <td className="py-3 text-slate-500">{new Date(activity.timestamp).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </AdminPanel>
        </>
      )}
    </div>
  );
};

export const AdminStudentsPage: React.FC = () => {
  const [searchText, setSearchText] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<AdminStudentPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const pageSize = 25;

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    getAdminStudents(search, page, pageSize)
      .then((response) => {
        if (active) setResult(response);
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(requestError instanceof Error ? requestError.message : 'Unable to load students.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search, page, retry]);

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchText.trim());
  };

  return (
    <div className="space-y-6">
      <PageHeading eyebrow="Student management" title="Students" description="Search student accounts and inspect their individual learning records." />
      <form className="flex flex-col gap-2 sm:flex-row" onSubmit={submitSearch}>
        <label className="relative flex-1">
          <span className="sr-only">Search students</span>
          <Search aria-hidden="true" className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input value={searchText} onChange={(event) => setSearchText(event.target.value)} placeholder="Search name or email" className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100" />
        </label>
        <button type="submit" className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-slate-700">Search</button>
      </form>
      {error && <ErrorPanel message={error} onRetry={() => setRetry((value) => value + 1)} />}
      {loading && !result ? <LoadingPanel /> : result && (
        <AdminPanel title={`Student accounts (${result.total})`} description="No passwords, tokens, or authentication details are shown.">
          {result.items.length === 0 ? <EmptyState>No students match this search.</EmptyState> : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="text-xs uppercase tracking-wide text-slate-500">
                  <tr><th className="py-2 pr-4">Student</th><th className="py-2 pr-4">Registered</th><th className="py-2 pr-4">Last active</th><th className="py-2 pr-4">Activities</th><th className="py-2 pr-4">Quiz attempts</th><th className="py-2 pr-4">Progress</th><th className="py-2">Details</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {result.items.map((student) => (
                    <tr key={student.id}>
                      <td className="py-3 pr-4"><span className="block font-semibold">{student.full_name || 'Unnamed student'}</span><span className="text-xs text-slate-500">{student.email}</span></td>
                      <td className="py-3 pr-4">{formatAdminDate(student.registered_at)}</td>
                      <td className="py-3 pr-4">{formatAdminDate(student.last_active_at)}</td>
                      <td className="py-3 pr-4">{student.learning_activity_count}</td>
                      <td className="py-3 pr-4">{student.quiz_attempt_count}</td>
                      <td className="py-3 pr-4">{student.overall_completion_percentage}%</td>
                      <td className="py-3"><Link className="font-bold text-blue-700 hover:underline" to={`/admin/users/${student.id}`}>Inspect</Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-sm">
            <span className="text-slate-500">Page {result.page} of {Math.max(1, Math.ceil(result.total / result.page_size))}</span>
            <div className="flex gap-2">
              <button type="button" disabled={page <= 1} onClick={() => setPage((value) => value - 1)} className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold disabled:opacity-40">Previous</button>
              <button type="button" disabled={page * pageSize >= result.total} onClick={() => setPage((value) => value + 1)} className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold disabled:opacity-40">Next</button>
            </div>
          </div>
        </AdminPanel>
      )}
    </div>
  );
};

export const AdminStudentDetailPage: React.FC = () => {
  const { userId } = useParams<{ userId: string }>();
  const numericId = Number(userId);
  const [student, setStudent] = useState<AdminStudentDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    if (!Number.isInteger(numericId) || numericId < 1) {
      setError('Student not found.');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    getAdminStudent(numericId)
      .then((response) => {
        if (active) setStudent(response);
      })
      .catch((requestError: unknown) => {
        if (active) setError(requestError instanceof Error ? requestError.message : 'Unable to load this student.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [numericId, retry]);

  return (
    <div className="space-y-6">
      <Link to="/admin/users" className="text-sm font-bold text-blue-700 hover:underline">← Back to students</Link>
      {loading && !student ? <LoadingPanel /> : error ? <ErrorPanel message={error} onRetry={() => setRetry((value) => value + 1)} /> : student && (
        <>
          <PageHeading eyebrow="Student record" title={student.full_name || 'Student'} description={student.email} />
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Overall progress" value={`${student.overall_completion_percentage}%`} detail="Calculated from this student's learning records" icon={ChartNoAxesCombined} />
            <StatCard label="Quiz attempts" value={student.quiz_attempt_count} detail="Persisted assessments" icon={BookOpen} />
            <StatCard label="Learning sessions" value={student.learning_session_count} detail={formatAdminDate(student.last_active_at)} icon={GraduationCap} />
            <StatCard label="Activities" value={student.learning_activity_count} detail={`Registered ${formatAdminDate(student.registered_at)}`} icon={Users} />
          </section>
          <AdminPanel title="Topic completion" description="Only records belonging to this selected student are shown.">
            <div className="space-y-3">
              {student.topics.map((topic) => (
                <div key={topic.topic_id} className="grid gap-2 sm:grid-cols-[minmax(150px,1fr)_2fr_auto] sm:items-center">
                  <span className="text-sm font-semibold">{topic.title}</span>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-blue-600" style={{ width: `${topic.completion_percentage}%` }} /></div>
                  <span className="text-xs font-bold text-slate-600">{topic.completion_percentage}% · {topic.quizzes_attempted} quizzes</span>
                </div>
              ))}
            </div>
          </AdminPanel>
          <section className="grid gap-5 xl:grid-cols-2">
            <AdminPanel title="Strong topics"><TopicList topics={student.strong_topics} empty="No strong topics identified yet." /></AdminPanel>
            <AdminPanel title="Topics to review"><TopicList topics={student.weak_topics} empty="No weak topics identified yet." /></AdminPanel>
            <AdminPanel title="Quiz history">
              {student.quiz_attempts.length === 0 ? <EmptyState>No quiz attempts recorded.</EmptyState> : (
                <div className="space-y-2">
                  {student.quiz_attempts.map((quiz) => <div key={quiz.id} className="flex justify-between gap-3 border-b border-slate-100 py-2 text-sm"><span>{quiz.topic_title || quiz.topic_id}<span className="block text-xs text-slate-500">{new Date(quiz.created_at).toLocaleString()}</span></span><strong>{quiz.score}%</strong></div>)}
                </div>
              )}
            </AdminPanel>
            <AdminPanel title="Recent learning activity">
              {student.recent_activities.length === 0 ? <EmptyState>No learning activity recorded.</EmptyState> : (
                <div className="space-y-2">
                  {student.recent_activities.slice(0, 10).map((activity) => <div key={activity.id} className="border-b border-slate-100 py-2 text-sm"><span className="font-semibold">{activity.title}</span><span className="block text-xs text-slate-500">{new Date(activity.timestamp).toLocaleString()}</span></div>)}
                </div>
              )}
            </AdminPanel>
          </section>
        </>
      )}
    </div>
  );
};

const TopicList: React.FC<{ topics: string[]; empty: string }> = ({ topics, empty }) => (
  topics.length ? <ul className="space-y-2">{topics.map((topic) => <li key={topic} className="rounded-lg bg-slate-50 px-3 py-2 text-sm">{topic}</li>)}</ul> : <EmptyState>{empty}</EmptyState>
);

function topicStudyScore(topic: AdminTopicAnalytics): number {
  return topic.activity_count + topic.learning_sessions + topic.quiz_attempts;
}

export const AdminAnalyticsPage: React.FC = () => {
  const [range, setRange] = useState<AdminDateRange>(defaultAdminDateRange);
  const [retry, setRetry] = useState(0);
  const { data, loading, error } = useAdminRangeData<AdminAnalytics>(getAdminAnalytics, range, retry);
  const mostStudied = useMemo(
    () => [...(data?.topics ?? [])].sort((a, b) => topicStudyScore(b) - topicStudyScore(a)),
    [data],
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <PageHeading eyebrow="Learning analytics" title="Student engagement" description="Topic-level completion, learning time, activity, and persisted quiz performance." />
        <AdminDateRangeFilter value={range} onApply={setRange} />
      </div>
      {error && <ErrorPanel message={error} onRetry={() => setRetry((value) => value + 1)} />}
      {loading && !data ? <LoadingPanel /> : data && (
        <>
          <section className="grid gap-5 xl:grid-cols-3">
            <AdminPanel title="Registrations"><TrendBars points={data.registrations} /></AdminPanel>
            <AdminPanel title="Daily active students"><TrendBars points={data.daily_active_students} /></AdminPanel>
            <AdminPanel title="Learning activity"><TrendBars points={data.learning_activities} /></AdminPanel>
          </section>
          <section className="grid gap-5 xl:grid-cols-2">
            <AdminPanel title="Topic completion" description="Average mastery across all registered student accounts.">
              <div className="space-y-3">
                {data.topics.map((topic) => <PercentageRow key={topic.topic_id} title={topic.title} value={topic.completion_percentage} suffix="%" />)}
              </div>
            </AdminPanel>
            <AdminPanel title="Quiz performance" description="Average saved quiz score for the selected date range.">
              <div className="space-y-3">
                {data.topics.map((topic) => (
                  <div key={topic.topic_id} className="grid gap-2 sm:grid-cols-[minmax(130px,1fr)_2fr_auto] sm:items-center">
                    <span className="text-sm font-semibold">{topic.title}</span>
                    {topic.average_quiz_score === null ? (
                      <span className="text-sm text-slate-500 sm:col-span-2">No quiz attempts in this period</span>
                    ) : (
                      <>
                        <div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-emerald-500" style={{ width: `${topic.average_quiz_score}%` }} /></div>
                        <span className="text-xs font-bold text-slate-600">{topic.average_quiz_score}% · {topic.quiz_attempts}</span>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </AdminPanel>
          </section>
          <section className="grid gap-5 xl:grid-cols-2">
            <AdminPanel title="Most studied topics" description="Ranked by recorded activities, sessions, and quiz attempts.">
              <RankedTopics topics={mostStudied.slice(0, 5)} />
            </AdminPanel>
            <AdminPanel title="Least studied topics" description="Lowest recorded activity in the selected period.">
              <RankedTopics topics={[...mostStudied].reverse().slice(0, 5)} />
            </AdminPanel>
          </section>
          <AdminPanel title="Learning time by topic" description="Recorded session duration in the selected period.">
            <div className="space-y-3">
              {[...data.topics].sort((a, b) => b.learning_time_seconds - a.learning_time_seconds).map((topic) => (
                <div key={topic.topic_id} className="flex items-center justify-between gap-4 border-b border-slate-100 py-2 text-sm">
                  <span className="font-semibold">{topic.title}</span>
                  <span className="text-slate-600">{formatDuration(topic.learning_time_seconds)} · {topic.students} students</span>
                </div>
              ))}
            </div>
          </AdminPanel>
        </>
      )}
    </div>
  );
};

const PercentageRow: React.FC<{ title: string; value: number; suffix: string }> = ({ title, value, suffix }) => (
  <div className="grid gap-2 sm:grid-cols-[minmax(130px,1fr)_2fr_auto] sm:items-center">
    <span className="text-sm font-semibold">{title}</span>
    <div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-blue-600" style={{ width: `${value}%` }} /></div>
    <span className="text-xs font-bold text-slate-600">{value}{suffix}</span>
  </div>
);

const RankedTopics: React.FC<{ topics: AdminTopicAnalytics[] }> = ({ topics }) => (
  topics.length ? (
    <ol className="space-y-2">
      {topics.map((topic) => (
        <li key={topic.topic_id} className="flex items-center justify-between gap-4 rounded-lg bg-slate-50 px-3 py-2 text-sm">
          <span className="font-semibold">{topic.title}</span>
          <span className="text-slate-500">{topicStudyScore(topic)} recorded events</span>
        </li>
      ))}
    </ol>
  ) : <EmptyState>No topic activity recorded in this period.</EmptyState>
);

export const AdminContentPage: React.FC = () => {
  const [range, setRange] = useState<AdminDateRange>(defaultAdminDateRange);
  const [retry, setRetry] = useState(0);
  const { data: usage, loading, error } = useAdminRangeData(getAdminSimulations, range, retry);
  const usageById = useMemo(
    () => new Map((usage?.simulations ?? []).map((item) => [item.simulation_id, item])),
    [usage],
  );
  const quizCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const question of QUIZ_QUESTIONS) {
      counts.set(question.topicId, (counts.get(question.topicId) ?? 0) + 1);
    }
    return counts;
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <PageHeading eyebrow="Content overview" title="Learning catalogue" description="Available subjects, learning materials, quizzes, and simulation usage." />
        <AdminDateRangeFilter value={range} onApply={setRange} />
      </div>
      <section className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Subjects" value={SUBJECTS.length} detail="Configured in the shared catalogue" icon={BookOpen} />
        <StatCard label="Learning modules" value={Object.keys(LEARNING_CONTENT).length} detail="Existing theory and lesson modules" icon={GraduationCap} />
        <StatCard label="Quiz questions" value={QUIZ_QUESTIONS.length} detail="Existing assessment content" icon={ChartNoAxesCombined} />
      </section>
      <AdminPanel title="Computer science modules">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {SUBJECTS.map((subject) => (
            <article key={subject.id} className="rounded-xl border border-slate-200 p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-blue-700">{subject.shortName}</p>
              <h2 className="mt-2 text-sm font-bold">{subject.name}</h2>
              <p className="mt-1 text-xs text-slate-500">{subject.description}</p>
            </article>
          ))}
        </div>
      </AdminPanel>
      <AdminPanel title="Learning materials and quizzes">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-slate-500"><tr><th className="py-2 pr-4">Topic</th><th className="py-2 pr-4">Subject</th><th className="py-2 pr-4">Lesson</th><th className="py-2">Quiz questions</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {Object.values(LEARNING_CONTENT).map((topic) => (
                <tr key={topic.id}><td className="py-3 pr-4 font-semibold">{topic.title}</td><td className="py-3 pr-4">{topic.subjectName}</td><td className="py-3 pr-4">Available</td><td className="py-3">{quizCounts.get(topic.id) ?? 0}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </AdminPanel>
      <AdminPanel title="Simulation usage" description="Usage totals are fetched from student activity and session records.">
        {error && <ErrorPanel message={error} onRetry={() => setRetry((value) => value + 1)} />}
        {loading && !usage ? <LoadingPanel /> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-slate-500"><tr><th className="py-2 pr-4">Simulation</th><th className="py-2 pr-4">Status</th><th className="py-2 pr-4">Students</th><th className="py-2 pr-4">Launches</th><th className="py-2 pr-4">Completions</th><th className="py-2">Learning time</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {SIMULATIONS.map((simulation) => {
                  const record = usageById.get(simulation.id);
                  return (
                    <tr key={simulation.id}>
                      <td className="py-3 pr-4 font-semibold">{simulation.title}</td>
                      <td className="py-3 pr-4 capitalize">{simulation.status}</td>
                      <td className="py-3 pr-4">{record?.students_used ?? (simulation.status === 'available' ? 0 : '—')}</td>
                      <td className="py-3 pr-4">{record?.launches ?? (simulation.status === 'available' ? 0 : '—')}</td>
                      <td className="py-3 pr-4">{record?.completions ?? (simulation.status === 'available' ? 0 : '—')}</td>
                      <td className="py-3">{record ? formatDuration(record.active_seconds) : '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </AdminPanel>
    </div>
  );
};
