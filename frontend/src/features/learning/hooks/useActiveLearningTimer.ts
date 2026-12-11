import { useState, useEffect, useRef, useCallback } from 'react';
import { saveLearningSession } from '@/services/api';

const IDLE_TIMEOUT_MS = 60 * 1000; // 60 seconds of inactivity pauses timer
const FLUSH_INTERVAL_SECONDS = 30; // Flush active session every 30s

export function useActiveLearningTimer(topicId?: string) {
  const [activeSeconds, setActiveSeconds] = useState(0);
  const [isActivelyTracking, setIsActivelyTracking] = useState(true);
  const [isIdle, setIsIdle] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const accumulatedSecondsRef = useRef(0);
  const lastActivityTimeRef = useRef(Date.now());
  const isDocumentVisibleRef = useRef(
    typeof document !== 'undefined' ? document.visibilityState === 'visible' : true
  );

  // Send completed/accumulated active seconds to the authenticated backend.
  const persistSession = useCallback((secondsToPersist: number) => {
    if (secondsToPersist <= 0) return;

    const todayStr = new Date().toISOString().split('T')[0];
    void saveLearningSession({
        topic_id: topicId,
        duration_seconds: secondsToPersist,
        session_date: todayStr,
      })
      .then(() => setError(null))
      .catch((requestError: unknown) => {
        setError(requestError instanceof Error ? requestError.message : 'Could not save learning session.');
      });
  }, [topicId]);

  // Flush buffer
  const flushSession = useCallback(() => {
    if (accumulatedSecondsRef.current > 0) {
      persistSession(accumulatedSecondsRef.current);
      accumulatedSecondsRef.current = 0;
    }
  }, [persistSession]);

  // User activity listeners
  useEffect(() => {
    const handleUserActivity = () => {
      lastActivityTimeRef.current = Date.now();
      setIsIdle(false);
    };

    const handleVisibilityChange = () => {
      isDocumentVisibleRef.current = document.visibilityState === 'visible';
      if (!isDocumentVisibleRef.current) {
        setIsActivelyTracking(false);
        flushSession();
      } else {
        lastActivityTimeRef.current = Date.now();
        setIsActivelyTracking(true);
        setIsIdle(false);
      }
    };

    const handleBlur = () => {
      setIsActivelyTracking(false);
      flushSession();
    };

    const handleFocus = () => {
      lastActivityTimeRef.current = Date.now();
      setIsActivelyTracking(true);
      setIsIdle(false);
    };

    window.addEventListener('mousemove', handleUserActivity, { passive: true });
    window.addEventListener('keydown', handleUserActivity, { passive: true });
    window.addEventListener('scroll', handleUserActivity, { passive: true });
    window.addEventListener('touchstart', handleUserActivity, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleBlur);
    window.addEventListener('focus', handleFocus);

    return () => {
      window.removeEventListener('mousemove', handleUserActivity);
      window.removeEventListener('keydown', handleUserActivity);
      window.removeEventListener('scroll', handleUserActivity);
      window.removeEventListener('touchstart', handleUserActivity);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('focus', handleFocus);
    };
  }, [flushSession]);

  // Active seconds ticker
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      const timeSinceLastActivity = now - lastActivityTimeRef.current;

      const idle = timeSinceLastActivity > IDLE_TIMEOUT_MS;
      setIsIdle(idle);

      const canTrack =
        isDocumentVisibleRef.current &&
        !idle &&
        (typeof document !== 'undefined' ? document.hasFocus() : true);

      setIsActivelyTracking(canTrack);

      if (canTrack) {
        setActiveSeconds((prev) => prev + 1);
        accumulatedSecondsRef.current += 1;

        // Periodic flush every 30s
        if (accumulatedSecondsRef.current >= FLUSH_INTERVAL_SECONDS) {
          persistSession(accumulatedSecondsRef.current);
          accumulatedSecondsRef.current = 0;
        }
      }
    }, 1000);

    return () => {
      clearInterval(interval);
      flushSession();
    };
  }, [persistSession, flushSession]);

  return {
    activeSeconds,
    isActivelyTracking,
    isIdle,
    error,
    flushSession,
  };
}

