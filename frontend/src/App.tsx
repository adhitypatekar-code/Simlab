import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppLayout } from '@/layouts/AppLayout';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import { ToastProvider } from '@/components/ui';
import { RequireAuth } from '@/components/common/RequireAuth';
import { BookmarksProvider } from '@/features/bookmarks/BookmarksContext';
import { MotionPreferenceProvider } from '@/features/settings/MotionPreferenceContext';
import {
  AdminAnalyticsPage,
  AdminContentPage,
  AdminLayout,
  AdminLoginPage,
  AdminOverviewPage,
  AdminStudentDetailPage,
  AdminStudentsPage,
  RequireAdmin,
} from '@/features/admin/AdminPages';
import {
  HomePage,
  DashboardPage,
  SubjectsPage,
  SubjectDetailPage,
  SimulationCatalogPage,
  SimulationWorkspacePage,
  LearningDashboardPage,
  TopicLearningPage,
  LearningProgressPage,
  AnalyticsDashboardPage,
  NotFoundPage,
  AuthPage,
  BookmarksPage,
  SettingsPage,
} from '@/pages';

export const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <MotionPreferenceProvider>
        <BrowserRouter>
          <Routes>
          {/* Public Landing Page */}
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<AuthPage />} />
          <Route path="/register" element={<AuthPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />

          <Route element={<RequireAdmin />}>
            <Route element={<AdminLayout />}>
              <Route path="/admin/dashboard" element={<AdminOverviewPage />} />
              <Route path="/admin/users" element={<AdminStudentsPage />} />
              <Route path="/admin/users/:userId" element={<AdminStudentDetailPage />} />
              <Route path="/admin/analytics" element={<AdminAnalyticsPage />} />
              <Route path="/admin/content" element={<AdminContentPage />} />
            </Route>
          </Route>

          {/* Platform Application Pages (wrapped in global AppLayout with Sidebar & TopNav) */}
          <Route element={<RequireAuth><BookmarksProvider><AppLayout /></BookmarksProvider></RequireAuth>}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/subjects" element={<SubjectsPage />} />
            <Route path="/subjects/:subjectId" element={<SubjectDetailPage />} />
            <Route path="/simulations" element={<SimulationCatalogPage />} />
            <Route path="/simulations/:simulationId" element={<SimulationWorkspacePage />} />
            <Route path="/workspace/:simulationId" element={<SimulationWorkspacePage />} />

            {/* Interactive Learning Module Pages (M5) */}
            <Route path="/learn" element={<LearningDashboardPage />} />
            <Route path="/learn/:topicId" element={<TopicLearningPage />} />
            <Route path="/progress" element={<LearningProgressPage />} />

            {/* Advanced Progress Tracking & Learning Analytics (M6) */}
            <Route path="/analytics" element={<AnalyticsDashboardPage />} />
            <Route path="/bookmarks" element={<BookmarksPage />} />
            <Route path="/settings" element={<SettingsPage />} />

            {/* Catch-all 404 Route */}
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
        </MotionPreferenceProvider>
    </ToastProvider>
  </ErrorBoundary>
  );
};

export default App;
