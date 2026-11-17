import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppLayout } from '@/layouts/AppLayout';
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
  NotFoundPage,
} from '@/pages';

export const App: React.FC = () => {
  return (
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

          {/* Interactive Learning Module Pages (M5) */}
          <Route path="/learn" element={<LearningDashboardPage />} />
          <Route path="/learn/:topicId" element={<TopicLearningPage />} />
          <Route path="/progress" element={<LearningProgressPage />} />

          {/* Catch-all 404 Route */}
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default App;
