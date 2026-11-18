import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppLayout } from '@/layouts/AppLayout';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import { ToastProvider } from '@/components/ui';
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
} from '@/pages';

export const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
          {/* Public Landing Page */}
          <Route path="/" element={<HomePage />} />

          {/* Platform Application Pages (wrapped in global AppLayout with Sidebar & TopNav) */}
          <Route element={<AppLayout />}>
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

            {/* Catch-all 404 Route */}
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  </ErrorBoundary>
  );
};

export default App;
