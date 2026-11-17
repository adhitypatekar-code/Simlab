import React, { useState } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import {
  Layers,
  LayoutDashboard,
  BookOpen,
  PlaySquare,
  BarChart2,
  BarChart3,
  Bookmark,
  Settings,
  ChevronLeft,
  ChevronRight,
  X,
  ExternalLink,
  Sparkles,
  GraduationCap,
} from 'lucide-react';
import { classNames } from '@/utils';

export interface SidebarProps {
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  isImplemented: boolean;
  badge?: string;
}

const NAV_ITEMS: NavItem[] = [
  {
    name: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
    isImplemented: true,
  },
  {
    name: 'Explore Subjects',
    href: '/subjects',
    icon: BookOpen,
    isImplemented: true,
  },
  {
    name: 'Simulations',
    href: '/simulations',
    icon: PlaySquare,
    isImplemented: true,
  },
  {
    name: 'Learning Modules',
    href: '/learn',
    icon: GraduationCap,
    isImplemented: true,
    badge: 'M5',
  },
  {
    name: 'Learning Progress',
    href: '/progress',
    icon: BarChart2,
    isImplemented: true,
  },
  {
    name: 'Learning Analytics',
    href: '/analytics',
    icon: BarChart3,
    isImplemented: true,
    badge: 'M6',
  },
  {
    name: 'Bookmarks',
    href: '#bookmarks-modal',
    icon: Bookmark,
    isImplemented: false,
    badge: 'Soon',
  },
  {
    name: 'Settings',
    href: '#settings-modal',
    icon: Settings,
    isImplemented: false,
    badge: 'Soon',
  },
];

export const Sidebar: React.FC<SidebarProps> = ({
  isMobileOpen,
  onCloseMobile,
  isCollapsed,
  onToggleCollapse,
}) => {
  const location = useLocation();
  const [comingSoonModal, setComingSoonModal] = useState<string | null>(null);

  const handleNavClick = (item: NavItem, e: React.MouseEvent) => {
    if (!item.isImplemented) {
      e.preventDefault();
      setComingSoonModal(item.name);
    } else {
      onCloseMobile();
    }
  };

  const sidebarContent = (
    <div className="flex flex-col h-full justify-between bg-bg-primary select-none">
      {/* Top Branding Section */}
      <div>
        <div className="flex items-center justify-between p-5 border-b border-border-default">
          <Link
            to="/dashboard"
            onClick={onCloseMobile}
            className="flex items-center gap-3 group focus:outline-none"
          >
            <div className="w-10 h-10 rounded-xl bg-brand-primary flex items-center justify-center text-white shadow-sm shadow-brand-primary/20 shrink-0 group-hover:scale-105 transition-transform">
              <Layers className="w-5 h-5" />
            </div>
            {(!isCollapsed || isMobileOpen) && (
              <div className="flex flex-col">
                <span className="font-extrabold text-lg text-text-primary tracking-tight">
                  SimuLab
                </span>
                <span className="text-[10px] uppercase font-bold tracking-wider text-brand-primary -mt-1">
                  Interactive CS
                </span>
              </div>
            )}
          </Link>

          {/* Mobile close button */}
          {isMobileOpen && (
            <button
              onClick={onCloseMobile}
              className="p-1.5 text-text-secondary hover:text-text-primary rounded-lg border border-border-default md:hidden"
              aria-label="Close navigation"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <div className="p-3 space-y-1">
          <div className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-text-secondary">
            {(!isCollapsed || isMobileOpen) ? 'Learning Navigation' : '•'}
          </div>

          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.isImplemented &&
              (location.pathname === item.href ||
                (item.href !== '/dashboard' && location.pathname.startsWith(item.href)));

            return (
              <NavLink
                key={item.name}
                to={item.href}
                onClick={(e) => handleNavClick(item, e)}
                title={isCollapsed && !isMobileOpen ? item.name : undefined}
                className={classNames(
                  'flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all group',
                  isActive
                    ? 'bg-highlight text-brand-primary font-semibold shadow-xs'
                    : 'text-text-secondary hover:text-text-primary hover:bg-bg-secondary',
                )}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={classNames(
                      'w-5 h-5 shrink-0 transition-colors',
                      isActive ? 'text-brand-primary' : 'text-slate-400 group-hover:text-text-primary',
                    )}
                  />
                  {(!isCollapsed || isMobileOpen) && (
                    <span className="truncate">{item.name}</span>
                  )}
                </div>

                {(!isCollapsed || isMobileOpen) && item.badge && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-500 group-hover:bg-amber-50 group-hover:text-amber-700 transition-colors">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </div>
      </div>

      {/* Bottom Section */}
      <div className="p-3 border-t border-border-default">
        {/* Desktop Collapse Toggle */}
        <div className="hidden md:flex justify-end mb-2">
          <button
            type="button"
            onClick={onToggleCollapse}
            className="p-1.5 text-text-secondary hover:text-text-primary rounded-lg border border-border-default hover:bg-bg-secondary transition-colors"
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Home / Landing link */}
        {(!isCollapsed || isMobileOpen) ? (
          <div className="p-3 bg-bg-secondary rounded-xl border border-border-default text-xs">
            <div className="font-semibold text-text-primary mb-1">SimuLab Portal</div>
            <p className="text-text-secondary text-[11px] mb-2">
              Explore landing page & technical architecture.
            </p>
            <Link
              to="/"
              onClick={onCloseMobile}
              className="inline-flex items-center gap-1.5 font-semibold text-brand-primary hover:underline text-xs"
            >
              <span>View Landing Page</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        ) : (
          <Link
            to="/"
            title="Landing Page"
            className="flex items-center justify-center p-2 rounded-xl text-text-secondary hover:text-brand-primary hover:bg-bg-secondary transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
          </Link>
        )}
      </div>

      {/* Feature Coming Soon Modal */}
      {comingSoonModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-xs p-4"
          onClick={() => setComingSoonModal(null)}
        >
          <div
            className="bg-white rounded-2xl border border-border-default p-6 max-w-sm w-full shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-3">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-text-primary mb-1">
              {comingSoonModal} — Roadmap Notice
            </h3>
            <p className="text-xs text-text-secondary leading-relaxed mb-5">
              The <strong>{comingSoonModal}</strong> module is currently scheduled for subsequent milestone releases as interactive engines and user persistence are integrated.
            </p>
            <button
              onClick={() => setComingSoonModal(null)}
              className="w-full py-2 bg-brand-primary text-white rounded-xl text-xs font-semibold hover:bg-[#2850cf] transition-colors"
            >
              Understood
            </button>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={classNames(
          'hidden md:block shrink-0 h-screen sticky top-0 border-r border-border-default transition-all duration-300 z-30',
          isCollapsed ? 'w-20' : 'w-64',
        )}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-xs z-40 md:hidden animate-fade-in"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      {/* Mobile Drawer */}
      <aside
        className={classNames(
          'fixed inset-y-0 left-0 w-72 max-w-[80vw] bg-white z-50 md:hidden border-r border-border-default transform transition-transform duration-300 ease-in-out shadow-xl',
          isMobileOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        {sidebarContent}
      </aside>
    </>
  );
};
