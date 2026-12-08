import React, { FormEvent, useEffect, useState } from 'react';
import { BookOpenCheck, Globe2, Save, Sparkles } from 'lucide-react';
import { Card, SectionHeading } from '@/components/ui';
import { AUTH_TOKEN_KEY, AuthUser, DEFAULT_USER_SETTINGS, getCurrentUser, getUserSettings, saveUserSettings, updateCurrentUser, UserSettings } from '@/services/api';
import { useToast } from '@/components/ui';
import { useMotionPreference } from '@/features/settings/MotionPreferenceContext';

const LANGUAGES: { value: UserSettings['language']; label: string }[] = [
  { value: 'en', label: 'English' },
  { value: 'es', label: 'Español' },
  { value: 'hi', label: 'हिन्दी' },
  { value: 'fr', label: 'Français' },
  { value: 'de', label: 'Deutsch' },
];

const GOALS = [120, 180, 300, 420, 600, 900];

export const SettingsPage: React.FC = () => {
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_USER_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<AuthUser | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const { showToast } = useToast();
  const { setReducedMotion } = useMotionPreference();

  useEffect(() => {
    let active = true;
    getUserSettings().then((saved) => {
      if (!active) return;
      setSettings(saved);
      setReducedMotion(saved.reduced_motion);
    }).catch((error) => {
      if (active) showToast(error instanceof Error ? error.message : 'Could not load your settings.', 'error');
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [showToast]);

  useEffect(() => {
    let active = true;
    const token = window.localStorage.getItem(AUTH_TOKEN_KEY);
    if (token) {
      getCurrentUser(token).then((user) => {
        if (active) setProfile(user);
      }).catch((error) => {
        if (active) showToast(error instanceof Error ? error.message : 'Could not load your profile.', 'error');
      });
    }
    return () => { active = false; };
  }, [showToast]);

  const update = <K extends keyof UserSettings>(key: K, value: UserSettings[K]) => {
    setSettings((current) => ({ ...current, [key]: value }));
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    try {
      const saved = await saveUserSettings(settings);
      setSettings(saved);
      setReducedMotion(saved.reduced_motion);
      showToast('Your preferences have been saved.', 'success');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not save your settings.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!profile?.full_name?.trim() || profile.full_name.trim().length < 2) {
      showToast('Full name must contain at least 2 characters.', 'error');
      return;
    }
    setSavingProfile(true);
    try {
      const saved = await updateCurrentUser({
        full_name: profile.full_name.trim(),
        college: profile.college?.trim() || null,
        course: profile.course?.trim() || null,
        year_of_study: profile.year_of_study?.trim() || null,
      });
      setProfile(saved);
      showToast('Your profile has been saved.', 'success');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not save your profile.', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeading badge="Personalize SimuLab" title="Settings" subtitle="Set your learning preferences and accessibility options." />
      {loading ? <Card><p className="py-8 text-center text-sm text-text-secondary">Loading your preferences…</p></Card> : (
        <form onSubmit={handleSave} className="space-y-5">
          {profile && (
            <Card>
              <div className="mb-6">
                <h2 className="font-bold text-text-primary">Profile information</h2>
                <p className="mt-1 text-sm text-text-secondary">Update the name and academic details shown across SimuLab.</p>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <label className="text-sm font-semibold text-text-primary">Full name
                  <input value={profile.full_name || ''} onChange={(event) => setProfile((current) => current ? { ...current, full_name: event.target.value } : current)} minLength={2} maxLength={200} className="mt-2 block w-full rounded-xl border border-border-default px-3 py-3 font-normal outline-none focus:border-brand-primary" />
                </label>
                <label className="text-sm font-semibold text-text-primary">College or university
                  <input value={profile.college || ''} onChange={(event) => setProfile((current) => current ? { ...current, college: event.target.value } : current)} maxLength={200} className="mt-2 block w-full rounded-xl border border-border-default px-3 py-3 font-normal outline-none focus:border-brand-primary" />
                </label>
                <label className="text-sm font-semibold text-text-primary">Course or degree
                  <input value={profile.course || ''} onChange={(event) => setProfile((current) => current ? { ...current, course: event.target.value } : current)} maxLength={200} className="mt-2 block w-full rounded-xl border border-border-default px-3 py-3 font-normal outline-none focus:border-brand-primary" />
                </label>
                <label className="text-sm font-semibold text-text-primary">Year of study
                  <input value={profile.year_of_study || ''} onChange={(event) => setProfile((current) => current ? { ...current, year_of_study: event.target.value } : current)} maxLength={50} className="mt-2 block w-full rounded-xl border border-border-default px-3 py-3 font-normal outline-none focus:border-brand-primary" />
                </label>
              </div>
              <button type="button" onClick={handleSaveProfile} disabled={savingProfile} className="mt-5 inline-flex items-center gap-2 rounded-xl border border-brand-primary/30 bg-highlight px-4 py-2 text-sm font-semibold text-brand-primary disabled:opacity-60">
                {savingProfile ? 'Saving profile…' : 'Save profile'}
              </button>
            </Card>
          )}
          <Card>
            <div className="mb-6 flex items-start gap-3">
              <div className="rounded-xl bg-highlight p-2.5 text-brand-primary"><Globe2 className="h-5 w-5" /></div>
              <div><h2 className="font-bold text-text-primary">Language and learning goals</h2><p className="mt-1 text-sm text-text-secondary">Choose a preferred language and set a weekly study target.</p></div>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="text-sm font-semibold text-text-primary" htmlFor="language">Preferred language
                <select id="language" value={settings.language} onChange={(event) => update('language', event.target.value as UserSettings['language'])} className="mt-2 block w-full rounded-xl border border-border-default bg-white px-3 py-3 font-normal outline-none focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/10">
                  {LANGUAGES.map((language) => <option key={language.value} value={language.value}>{language.label}</option>)}
                </select>
                <span className="mt-1.5 block text-xs font-normal text-text-secondary">This saves your preference. The interface is currently available in English.</span>
              </label>
              <label className="text-sm font-semibold text-text-primary" htmlFor="weekly-goal">Weekly study goal
                <select id="weekly-goal" value={settings.weekly_study_goal_minutes} onChange={(event) => update('weekly_study_goal_minutes', Number(event.target.value))} className="mt-2 block w-full rounded-xl border border-border-default bg-white px-3 py-3 font-normal outline-none focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/10">
                  {GOALS.map((minutes) => <option key={minutes} value={minutes}>{minutes / 60} {minutes === 60 ? 'hour' : 'hours'} per week</option>)}
                </select>
                <span className="mt-1.5 block text-xs font-normal text-text-secondary">A personal target to guide your study routine.</span>
              </label>
            </div>
          </Card>

          <Card>
            <div className="mb-5 flex items-start gap-3">
              <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-700"><Sparkles className="h-5 w-5" /></div>
              <div><h2 className="font-bold text-text-primary">Accessibility and reminders</h2><p className="mt-1 text-sm text-text-secondary">Tune motion and notification preferences for your study sessions.</p></div>
            </div>
            <div className="divide-y divide-border-default">
              <label className="flex cursor-pointer items-center justify-between gap-4 py-4">
                <span><span className="block text-sm font-semibold text-text-primary">Reduce animations</span><span className="mt-1 block text-xs text-text-secondary">Limit decorative motion across the app.</span></span>
                <input type="checkbox" checked={settings.reduced_motion} onChange={(event) => update('reduced_motion', event.target.checked)} className="h-5 w-5 accent-brand-primary" />
              </label>
              <label className="flex cursor-pointer items-center justify-between gap-4 py-4">
                <span><span className="block text-sm font-semibold text-text-primary">Learning reminders</span><span className="mt-1 block text-xs text-text-secondary">Save your preference for future reminder notifications. Email reminders are not available yet.</span></span>
                <input type="checkbox" checked={settings.learning_reminders} onChange={(event) => update('learning_reminders', event.target.checked)} className="h-5 w-5 accent-brand-primary" />
              </label>
            </div>
            <div className="mt-4 flex items-start gap-2 rounded-xl bg-bg-secondary p-3 text-xs leading-relaxed text-text-secondary"><BookOpenCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" />Preferences are saved to your account and follow you between sessions.</div>
          </Card>
          <div className="flex justify-end"><button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-brand-primary px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#2850cf] disabled:opacity-60"><Save className="h-4 w-4" />{saving ? 'Saving…' : 'Save preferences'}</button></div>
        </form>
      )}
    </div>
  );
};
