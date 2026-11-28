import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { MotionConfig } from 'framer-motion';

const STORAGE_KEY = 'simulab_reduced_motion';

interface MotionPreferenceContextValue {
  reducedMotion: boolean;
  setReducedMotion: (enabled: boolean) => void;
}

const MotionPreferenceContext = createContext<MotionPreferenceContextValue | null>(null);

export const MotionPreferenceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [reducedMotion, setReducedMotionState] = useState(() => window.localStorage.getItem(STORAGE_KEY) === 'true');
  const setReducedMotion = useCallback((enabled: boolean) => {
    setReducedMotionState(enabled);
    window.localStorage.setItem(STORAGE_KEY, String(enabled));
    document.documentElement.dataset.reducedMotion = String(enabled);
  }, []);
  const value = useMemo(() => ({ reducedMotion, setReducedMotion }), [reducedMotion, setReducedMotion]);

  return (
    <MotionPreferenceContext.Provider value={value}>
      <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>{children}</MotionConfig>
    </MotionPreferenceContext.Provider>
  );
};

export function useMotionPreference(): MotionPreferenceContextValue {
  const context = useContext(MotionPreferenceContext);
  if (!context) throw new Error('useMotionPreference must be used within MotionPreferenceProvider.');
  return context;
}
