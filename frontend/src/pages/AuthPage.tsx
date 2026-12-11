import React, { FormEvent, useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Layers, LockKeyhole, Mail, UserRound } from 'lucide-react';
import { authenticate, AUTH_TOKEN_KEY, clearLegacyLearningCache } from '@/services/api';
import { Button } from '@/components/ui';

export const AuthPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const isRegister = location.pathname === '/register';
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [college, setCollege] = useState('');
  const [course, setCourse] = useState('');
  const [yearOfStudy, setYearOfStudy] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const token = window.localStorage.getItem(AUTH_TOKEN_KEY);

  useEffect(() => {
    setError('');
    setPassword('');
    setConfirmPassword('');
    setFullName('');
    setCollege('');
    setCourse('');
    setYearOfStudy('');
  }, [isRegister]);

  if (token) return <Navigate to="/dashboard" replace />;

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    if (isRegister && password !== confirmPassword) {
      setError('The passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      if (isRegister && fullName.trim().length < 2) {
        setError('Please enter your full name.');
        setSubmitting(false);
        return;
      }
      const result = await authenticate(email.trim(), password, isRegister, isRegister ? {
        full_name: fullName.trim(),
        college: college.trim() || undefined,
        course: course.trim() || undefined,
        year_of_study: yearOfStudy.trim() || undefined,
      } : undefined);
      window.localStorage.setItem(AUTH_TOKEN_KEY, result.access_token);
      clearLegacyLearningCache();
      const destination = (location.state as { from?: string } | null)?.from || '/dashboard';
      navigate(destination, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to connect. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = 'w-full rounded-xl border border-border-default bg-white py-3 pl-11 pr-4 text-sm text-text-primary placeholder:text-slate-400 outline-none transition focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/10';

  return (
    <main className="min-h-screen bg-bg-secondary px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-text-secondary hover:text-brand-primary">
          <ArrowLeft className="h-4 w-4" /> Back to SimuLab
        </Link>
        <div className="mt-8 grid overflow-hidden rounded-3xl border border-border-default bg-white shadow-xl shadow-slate-200/60 md:min-h-[650px] md:grid-cols-2">
          <section className="relative hidden flex-col justify-between overflow-hidden bg-brand-primary p-12 text-white md:flex">
            <div className="absolute -right-20 -top-16 h-72 w-72 rounded-full border-[36px] border-white/10" />
            <div className="absolute -bottom-28 -left-20 h-80 w-80 rounded-full border-[42px] border-white/10" />
            <div className="relative flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15"><Layers className="h-6 w-6" /></div>
              <span className="text-xl font-extrabold tracking-tight">SimuLab</span>
            </div>
            <div className="relative max-w-md">
              <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-blue-100">Learn by exploring</p>
              <h1 className="text-4xl font-black leading-tight">Make complex computer science feel clear.</h1>
              <p className="mt-5 leading-relaxed text-blue-100">Step through algorithms, experiment with inputs, and keep your learning progress in one place.</p>
            </div>
            <p className="relative text-xs text-blue-100">Interactive computer science learning</p>
          </section>

          <section className="flex items-center justify-center p-6 sm:p-12">
            <div className="w-full max-w-md">
              <div className="mb-8 md:hidden">
                <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-primary text-white"><Layers className="h-6 w-6" /></div>
                <span className="text-lg font-extrabold">SimuLab</span>
              </div>
              <p className="text-sm font-semibold text-brand-primary">Your learning space</p>
              <h2 className="mt-2 text-3xl font-black tracking-tight text-text-primary">{isRegister ? 'Create your account' : 'Welcome back'}</h2>
              <p className="mt-2 text-sm text-text-secondary">{isRegister ? 'Create an account to start tracking your progress.' : 'Sign in to continue your learning journey.'}</p>

              <form className="mt-8 space-y-5" onSubmit={onSubmit}>
                {isRegister && (
                  <>
                    <label className="block text-sm font-semibold text-text-primary" htmlFor="full-name">Full name
                      <span className="relative mt-2 block"><UserRound className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input id="full-name" className={inputClass} type="text" autoComplete="name" placeholder="Your full name" value={fullName} onChange={(e) => setFullName(e.target.value)} required minLength={2} maxLength={200} /></span>
                    </label>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="block text-sm font-semibold text-text-primary" htmlFor="college">College or university <span className="font-normal text-text-secondary">(optional)</span>
                        <input id="college" className="mt-2 w-full rounded-xl border border-border-default px-3 py-3 text-sm outline-none focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/10" type="text" autoComplete="organization" placeholder="University name" value={college} onChange={(e) => setCollege(e.target.value)} maxLength={200} />
                      </label>
                      <label className="block text-sm font-semibold text-text-primary" htmlFor="course">Course or degree <span className="font-normal text-text-secondary">(optional)</span>
                        <input id="course" className="mt-2 w-full rounded-xl border border-border-default px-3 py-3 text-sm outline-none focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/10" type="text" autoComplete="off" placeholder="B.Tech / BSc /..." value={course} onChange={(e) => setCourse(e.target.value)} maxLength={200} />
                      </label>
                    </div>
                    <label className="block text-sm font-semibold text-text-primary" htmlFor="year">Year of study <span className="font-normal text-text-secondary">(optional)</span>
                      <input id="year" className="mt-2 w-full rounded-xl border border-border-default px-3 py-3 text-sm outline-none focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/10" type="text" placeholder="Example: 2nd Year" value={yearOfStudy} onChange={(e) => setYearOfStudy(e.target.value)} maxLength={50} />
                    </label>
                  </>
                )}
                <label className="block text-sm font-semibold text-text-primary" htmlFor="email">Email address
                  <span className="relative mt-2 block"><Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input id="email" className={inputClass} type="email" autoComplete="email" autoCapitalize="none" spellCheck={false} placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required /></span>
                </label>
                <label className="block text-sm font-semibold text-text-primary" htmlFor="password">Password
                  <span className="relative mt-2 block"><LockKeyhole className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input id="password" className={`${inputClass} pr-12`} type={showPassword ? 'text' : 'password'} autoComplete={isRegister ? 'new-password' : 'current-password'} placeholder="At least 8 characters" minLength={8} maxLength={128} value={password} onChange={(e) => setPassword(e.target.value)} required /><button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-text-primary">{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></span>
                </label>
                {isRegister && <label className="block text-sm font-semibold text-text-primary" htmlFor="confirm-password">Re-enter password
                  <span className="relative mt-2 block"><LockKeyhole className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input id="confirm-password" className={inputClass} type={showPassword ? 'text' : 'password'} autoComplete="new-password" placeholder="Enter your password again" minLength={8} maxLength={128} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required /></span>
                </label>}
                {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
                <Button type="submit" fullWidth disabled={submitting} aria-busy={submitting} className="!py-3">{submitting ? 'Please wait...' : isRegister ? 'Create account' : 'Sign in'}</Button>
              </form>

              <p className="mt-6 text-center text-sm text-text-secondary">{isRegister ? 'Already have an account?' : 'New to SimuLab?'}{' '}
                <Link className="font-bold text-brand-primary hover:underline" to={isRegister ? '/login' : '/register'}>{isRegister ? 'Sign in' : 'Create an account'}</Link>
              </p>
              <p className="mt-6 text-center text-xs text-text-secondary">By continuing, you agree to use SimuLab responsibly.</p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
};
