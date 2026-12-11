import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, Bell, Activity, LogOut } from 'lucide-react';
import { AUTH_TOKEN_KEY, AuthUser, checkBackendHealth, clearLegacyLearningCache, getCurrentUser } from '@/services/api';
import { HealthResponse } from '@/types';
import { SearchInput, Breadcrumb, BreadcrumbItem, useToast } from '@/components/ui';

export interface TopNavProps {
  onOpenMobileMenu: () => void;
  breadcrumbs?: BreadcrumbItem[];
}

export const TopNav: React.FC<TopNavProps> = ({ onOpenMobileMenu, breadcrumbs }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [backendHealth, setBackendHealth] = useState<HealthResponse | null>(null);
  const [backendStatus, setBackendStatus] = useState<'checking' | 'connected' | 'waking' | 'disconnected'>('checking');
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const navigate = useNavigate();
  const { showToast } = useToast();

  useEffect(() => {
    let isMounted = true;
    let retryTimer: ReturnType<typeof setTimeout> | null = null;

    const probe = async (isRetry = false) => {
      try {
        const data = await checkBackendHealth({ timeoutMs: 5000, retries: 0 });
        if (isMounted) {
          setBackendHealth(data);
          setBackendStatus('connected');
        }
      } catch {
        if (isMounted) {
          if (!isRetry) {
            // First probe failed: free tier instance might be spinning up from cold sleep
            setBackendStatus('waking');
            retryTimer = setTimeout(() => {
              probe(true);
            }, 3500);
          } else {
            // Second probe failed: mark disconnected/local-only
            setBackendStatus('disconnected');
          }
        }
      }
    };

    probe(false);

    return () => {
      isMounted = false;
      if (retryTimer) clearTimeout(retryTimer);
    };
  }, []);

  useEffect(() => {
    let active = true;
    const token = window.localStorage.getItem(AUTH_TOKEN_KEY);
    if (token) {
      getCurrentUser(token).then((user) => {
        if (active) setCurrentUser(user);
      }).catch((error) => {
        if (active) showToast(error instanceof Error ? error.message : 'Could not load your profile.', 'error');
      });
    }
    return () => { active = false; };
  }, [showToast]);

  const handleSearchSubmit = (value: string) => {
    setSearchQuery(value);
    if (value.trim()) {
      // Navigate to simulation catalog with search query
      navigate(`/simulations?q=${encodeURIComponent(value.trim())}`);
    }
  };

  const handleSignOut = () => {
    window.localStorage.removeItem(AUTH_TOKEN_KEY);
    clearLegacyLearningCache();
    navigate('/login', { replace: true });
  };

  const displayName = currentUser?.full_name?.trim() || 'Student';
  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'ST';

  return (
    <header className="sticky top-0 z-20 bg-bg-primary/95 backdrop-blur-md border-b border-border-default px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4">
      {/* Left: Mobile menu toggle & Breadcrumbs */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="p-2 text-text-secondary hover:text-text-primary rounded-xl border border-border-default md:hidden hover:bg-bg-secondary transition-colors"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {breadcrumbs && breadcrumbs.length > 0 ? (
          <Breadcrumb items={breadcrumbs} />
        ) : (
          <div className="text-sm font-semibold text-text-primary hidden sm:block">
            SimuLab Platform
          </div>
        )}
      </div>

      {/* Middle: Quick Search Input */}
      <div className="hidden md:flex items-center flex-1 max-w-md mx-4">
        <SearchInput
          value={searchQuery}
          onChange={handleSearchSubmit}
          placeholder="Search algorithms, scheduling, protocols..."
        />
      </div>

      {/* Right Controls: Health, Notifications, User Profile */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* Backend API Health Status Indicator */}
        <div
          title={
            backendStatus === 'connected'
              ? `Backend Connected: ${backendHealth?.application || 'simulab-backend'} (${backendHealth?.environment || 'online'})`
              : backendStatus === 'waking'
              ? 'Connecting to backend... Free cloud instances may take a few seconds to spin up from sleep.'
              : backendStatus === 'checking'
              ? 'Probing Backend API...'
              : 'Backend API offline or sleeping. Local progress persistence is active.'
          }
          className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border bg-bg-secondary border-border-default cursor-help select-none"
        >
          {backendStatus === 'connected' && (
            <>
              <span className="w-2 h-2 rounded-full bg-status-success animate-pulse" />
              <span className="text-status-success font-semibold">API Live</span>
            </>
          )}
          {backendStatus === 'waking' && (
            <>
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
              <span className="text-amber-600 font-semibold">Waking API...</span>
            </>
          )}
          {backendStatus === 'checking' && (
            <>
              <Activity className="w-3 h-3 text-brand-primary animate-spin" />
              <span className="text-text-secondary">Probing...</span>
            </>
          )}
          {backendStatus === 'disconnected' && (
            <>
              <span className="w-2 h-2 rounded-full bg-slate-400" />
              <span className="text-text-secondary">Local Persistence</span>
            </>
          )}
        </div>

        {/* Notification Bell */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setNotificationsOpen(!notificationsOpen)}
            className="p-2 text-text-secondary hover:text-text-primary rounded-xl border border-border-default hover:bg-bg-secondary transition-colors relative"
            aria-label="View notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-brand-primary rounded-full ring-2 ring-white" />
          </button>

          {/* Notifications Dropdown Placeholder */}
          {notificationsOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl border border-border-default shadow-lg p-4 z-50 text-xs animate-scale-in">
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-border-default">
                <span className="font-bold text-text-primary">Notifications</span>
                <span className="text-[10px] text-text-secondary">System updates</span>
              </div>
              <div className="space-y-3">
                <div className="p-2.5 rounded-xl bg-highlight/50 border border-brand-primary/10">
                  <div className="font-semibold text-brand-primary mb-0.5">Welcome to SimuLab M2!</div>
                  <p className="text-text-secondary">
                    Core platform UI, subject exploration, and simulation workspace foundations are now active.
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-bg-secondary border border-border-default">
                  <div className="font-semibold text-text-primary mb-0.5">Milestone 3 Roadmap</div>
                  <p className="text-text-secondary">
                    Interactive simulation stepping engines are being architected for the next release.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setNotificationsOpen(false)}
                className="w-full mt-3 py-1.5 text-center text-[11px] font-semibold text-text-secondary hover:text-text-primary hover:bg-bg-secondary rounded-lg transition-colors"
              >
                Close
              </button>
            </div>
          )}
        </div>

        {/* Student Avatar / Profile Placeholder */}
        <div className="flex items-center gap-2 pl-2 border-l border-border-default">
          <div className="w-8 h-8 rounded-full bg-brand-primary/10 border border-brand-primary/20 text-brand-primary flex items-center justify-center font-bold text-xs select-none">
            {initials}
          </div>
          <div className="hidden xl:flex flex-col text-left">
            <span className="text-xs font-semibold text-text-primary leading-tight">
              {displayName}
            </span>
            <span className="text-[10px] text-text-secondary">{currentUser?.course || currentUser?.year_of_study || 'CS Learner'}</span>
          </div>
        </div>
        <button type="button" onClick={handleSignOut} className="inline-flex items-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold text-text-secondary hover:bg-bg-secondary hover:text-text-primary" aria-label="Sign out">
          <LogOut className="h-4 w-4" /><span className="hidden sm:inline">Sign out</span>
        </button>
      </div>
    </header>
  );
};
