import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { AUTH_TOKEN_KEY, getCurrentUser } from '@/services/api';

export const RequireAuth: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const [validating, setValidating] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    let active = true;
    const token = window.localStorage.getItem(AUTH_TOKEN_KEY);
    if (!token) {
      setAuthenticated(false);
      setValidating(false);
    } else {
      getCurrentUser(token).then(() => {
        if (active) setAuthenticated(true);
      }).catch(() => {
        window.localStorage.removeItem(AUTH_TOKEN_KEY);
        if (active) setAuthenticated(false);
      }).finally(() => {
        if (active) setValidating(false);
      });
    }
    return () => { active = false; };
  }, [location.pathname]);

  if (validating) return <div className="flex min-h-screen items-center justify-center text-sm text-text-secondary">Checking your session…</div>;
  if (!authenticated) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <>{children}</>;
};
