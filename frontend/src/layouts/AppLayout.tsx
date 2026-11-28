import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from '@/components/navigation/Sidebar';
import { TopNav } from '@/components/navigation/TopNav';
import { BreadcrumbItem } from '@/components/ui';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';

export interface AppLayoutProps {}

export const AppLayout: React.FC<AppLayoutProps> = () => {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const location = useLocation();

  // Generate dynamic breadcrumbs based on pathname if needed
  const getBreadcrumbs = (): BreadcrumbItem[] => {
    const parts = location.pathname.split('/').filter(Boolean);
    if (parts.length === 0 || parts[0] === 'dashboard') {
      return [];
    }

    const items: BreadcrumbItem[] = [];

    if (parts[0] === 'subjects') {
      items.push({ label: 'Subjects', href: '/subjects' });
      if (parts[1]) {
        const subjectMap: Record<string, string> = {
          dsa: 'Data Structures & Algorithms',
          os: 'Operating Systems',
          oop: 'Object-Oriented Programming',
          cn: 'Computer Networks',
        };
        items.push({ label: subjectMap[parts[1]] || parts[1].toUpperCase() });
      }
    } else if (parts[0] === 'simulations' || parts[0] === 'workspace') {
      items.push({ label: 'Simulations', href: '/simulations' });
      if (parts[1]) {
        // Humanize slug
        const title = parts[1]
          .split('-')
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(' ');
        items.push({ label: title });
      }
    } else if (parts[0] === 'learn') {
      items.push({ label: 'Learning Modules', href: '/learn' });
      if (parts[1]) {
        const title = parts[1]
          .split('-')
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(' ');
        items.push({ label: title });
      }
    } else if (parts[0] === 'progress') {
      items.push({ label: 'Learning Progress', href: '/progress' });
    } else if (parts[0] === 'analytics') {
      items.push({ label: 'Learning Analytics' });
    } else if (parts[0] === 'bookmarks') {
      items.push({ label: 'Bookmarks' });
    } else if (parts[0] === 'settings') {
      items.push({ label: 'Settings' });
    }

    return items;
  };

  return (
    <div className="min-h-screen bg-bg-secondary flex flex-row font-sans text-text-primary antialiased">
      {/* Sidebar Component */}
      <Sidebar
        isMobileOpen={isMobileOpen}
        onCloseMobile={() => setIsMobileOpen(false)}
        isCollapsed={isCollapsed}
        onToggleCollapse={() => setIsCollapsed(!isCollapsed)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        <TopNav
          onOpenMobileMenu={() => setIsMobileOpen(true)}
          breadcrumbs={getBreadcrumbs()}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <ErrorBoundary>
            <Outlet />
          </ErrorBoundary>
        </main>

        {/* Global Dashboard Footer */}
        <footer className="border-t border-border-default py-6 px-4 sm:px-8 text-xs text-text-secondary bg-bg-primary mt-auto">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
            <div>
              &copy; 2026 <strong>SimuLab</strong> &bull; Interactive Computer Science Platform
            </div>
            <div className="flex items-center gap-4 text-[11px]">
              <span className="text-status-success font-medium flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-status-success" />
                SimuLab Platform v0.7.0 (M1–M7 Verified)
              </span>
              <span>&bull;</span>
              <span>React 18</span>
              <span>&bull;</span>
              <span>Vite + TypeScript</span>
              <span>&bull;</span>
              <span>Tailwind CSS</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};
