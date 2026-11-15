import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Home } from 'lucide-react';
import { Button } from '@/components/ui';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center p-6 sm:p-12">
      <div className="w-16 h-16 rounded-3xl bg-highlight flex items-center justify-center text-brand-primary mb-6 shadow-sm">
        <Compass className="w-8 h-8" />
      </div>

      <span className="text-xs font-bold uppercase tracking-widest text-brand-primary mb-2">
        Error 404 &bull; Page Not Found
      </span>

      <h1 className="text-3xl sm:text-5xl font-black text-text-primary tracking-tight mb-4">
        Destination Not Found
      </h1>

      <p className="text-sm sm:text-base text-text-secondary max-w-md mx-auto mb-8 leading-relaxed">
        The simulation, subject, or learning route you requested does not exist or has been relocated.
      </p>

      <div className="flex flex-col sm:flex-row items-center gap-3">
        <Link to="/dashboard">
          <Button variant="primary" size="md" leftIcon={<Home className="w-4 h-4" />}>
            Back to Dashboard
          </Button>
        </Link>
        <Link to="/simulations">
          <Button variant="secondary" size="md">
            Browse Simulations
          </Button>
        </Link>
      </div>
    </div>
  );
};
