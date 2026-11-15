import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Terminal, Layers, ArrowUpRight } from 'lucide-react';
import { checkBackendHealth } from '@/services/api';
import { HealthResponse } from '@/types';

export const App: React.FC = () => {
  const [backendHealth, setBackendHealth] = useState<HealthResponse | null>(null);
  const [healthStatus, setHealthStatus] = useState<'idle' | 'checking' | 'connected' | 'disconnected'>('idle');

  useEffect(() => {
    let isMounted = true;
    setHealthStatus('checking');

    checkBackendHealth()
      .then((data) => {
        if (isMounted) {
          setBackendHealth(data);
          setHealthStatus('connected');
        }
      })
      .catch(() => {
        if (isMounted) {
          setHealthStatus('disconnected');
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-bg-secondary flex flex-col justify-between p-6 sm:p-12 font-sans">
      {/* Header */}
      <header className="max-w-5xl w-full mx-auto flex items-center justify-between pb-8 border-b border-border-default">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-primary flex items-center justify-center text-white shadow-sm shadow-brand-primary/20">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <span className="font-bold text-xl text-text-primary tracking-tight">SimuLab</span>
            <span className="ml-2 text-xs font-semibold px-2 py-0.5 rounded-full bg-highlight text-brand-primary">
              M1 Foundation
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-medium text-text-secondary bg-white px-3 py-1.5 rounded-lg border border-border-default shadow-sm">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-status-success opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-status-success"></span>
          </span>
          Frontend Operational
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-3xl w-full mx-auto my-auto py-12">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="bg-bg-primary rounded-2xl border border-border-default p-8 sm:p-12 shadow-sm"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-highlight text-brand-primary text-xs font-semibold mb-6">
            <Terminal className="w-3.5 h-3.5" />
            Milestone 1 — Setup Complete
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold text-text-primary tracking-tight mb-4">
            SimuLab
          </h1>
          <p className="text-lg sm:text-xl text-text-secondary font-medium mb-8 leading-relaxed">
            Interactive Computer Science Simulation Platform
          </p>

          <div className="p-4 rounded-xl bg-bg-secondary border border-border-default mb-8">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-status-success shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-text-primary">
                  Frontend foundation is operational.
                </p>
                <p className="text-xs text-text-secondary mt-1">
                  React, Vite, TypeScript, Tailwind CSS, Lucide React, Framer Motion, and design system tokens are initialized and verified.
                </p>
              </div>
            </div>
          </div>

          {/* Backend Connection Status Badge */}
          <div className="pt-6 border-t border-border-default flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
                Backend Status Link
              </span>
              <div className="mt-1 flex items-center gap-2 text-sm text-text-primary font-medium">
                {healthStatus === 'checking' && (
                  <span className="text-text-secondary">Probing http://localhost:8000/api/v1/health...</span>
                )}
                {healthStatus === 'connected' && (
                  <span className="text-status-success flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-status-success"></span>
                    API Connected: {backendHealth?.application} ({backendHealth?.status})
                  </span>
                )}
                {healthStatus === 'disconnected' && (
                  <span className="text-text-secondary flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                    Backend offline or loading (run uvicorn app.main:app)
                  </span>
                )}
              </div>
            </div>

            <a
              href="http://localhost:8000/docs"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-primary hover:underline"
            >
              API Docs (Swagger)
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="max-w-5xl w-full mx-auto pt-8 border-t border-border-default flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-text-secondary">
        <div>&copy; 2026 SimuLab. Clean • Premium • Modern • Interactive</div>
        <div className="flex items-center gap-4">
          <span>React + Vite</span>
          <span>&bull;</span>
          <span>FastAPI</span>
          <span>&bull;</span>
          <span>SQLAlchemy + SQLite</span>
        </div>
      </footer>
    </div>
  );
};

export default App;
