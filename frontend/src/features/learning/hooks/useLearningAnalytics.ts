import { useState, useEffect, useCallback, useMemo } from 'react';
import { API_BASE_URL } from '@/services/api';
import {
  QuizHistoryItem,
  LearningActivityItem,
  LearningSessionItem,
  AnalyticsSummary,
  ActivityEventType,
} from '../types';
import { useLearningProgress } from './useLearningProgress';

const STORAGE_KEY_QUIZZES = 'simulab_quiz_history';
const STORAGE_KEY_ACTIVITIES = 'simulab_activity_history';
const STORAGE_KEY_SESSIONS = 'simulab_learning_sessions';

export function useLearningAnalytics() {
  const { topics, markTopicOpened, markLessonCompleted, getTopicProgress } = useLearningProgress();

  // Local state for quizzes, activities, and sessions
  const [quizzes, setQuizzes] = useState<QuizHistoryItem[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_QUIZZES);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const [activities, setActivities] = useState<LearningActivityItem[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_ACTIVITIES);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const [sessions, setSessions] = useState<LearningSessionItem[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_SESSIONS);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const [isSyncing, setIsSyncing] = useState(false);

  // Sync with backend on mount
  useEffect(() => {
    let isMounted = true;
    async function syncBackendAnalytics() {
      setIsSyncing(true);
      try {
        const res = await fetch(`${API_BASE_URL}/analytics/summary`);
        if (res.ok && isMounted) {
          const data: any = await res.json();
          if (data) {
            if (Array.isArray(data.recent_quizzes) && data.recent_quizzes.length > 0) {
              setQuizzes((prev) => {
                const combined = [...data.recent_quizzes.map((q: any) => ({
                  id: q.id,
                  topicId: q.topic_id,
                  topicTitle: q.topic_title,
                  difficulty: q.difficulty,
                  score: q.score,
                  totalQuestions: q.total_questions,
                  correctAnswers: q.correct_answers,
                  incorrectAnswers: q.incorrect_answers,
                  completed: q.completed,
                  createdAt: q.created_at,
                })), ...prev];
                // Deduplicate by id/timestamp
                const seen = new Set();
                return combined.filter((item) => {
                  const key = `${item.topicId}-${item.createdAt}`;
                  if (seen.has(key)) return false;
                  seen.add(key);
                  return true;
                });
              });
            }

            if (Array.isArray(data.recent_activities) && data.recent_activities.length > 0) {
              setActivities((prev) => {
                const combined = [...data.recent_activities.map((a: any) => ({
                  id: a.id,
                  eventType: a.event_type,
                  topicId: a.topic_id,
                  title: a.title,
                  description: a.description,
                  timestamp: a.timestamp,
                })), ...prev];
                const seen = new Set();
                return combined.filter((item) => {
                  const key = `${item.eventType}-${item.topicId}-${item.timestamp}`;
                  if (seen.has(key)) return false;
                  seen.add(key);
                  return true;
                });
              });
            }
          }
        }
      } catch {
        // Offline or backend unreachable: local storage remains intact
      } finally {
        if (isMounted) setIsSyncing(false);
      }
    }

    syncBackendAnalytics();
    return () => {
      isMounted = false;
    };
  }, []);

  // Save changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_QUIZZES, JSON.stringify(quizzes.slice(0, 100)));
    } catch {}
  }, [quizzes]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_ACTIVITIES, JSON.stringify(activities.slice(0, 100)));
    } catch {}
  }, [activities]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SESSIONS, JSON.stringify(sessions.slice(0, 100)));
    } catch {}
  }, [sessions]);

  // Log Learning Activity
  const logActivity = useCallback(
    (eventType: ActivityEventType, topicId?: string, title?: string, description?: string) => {
      const now = new Date();
      const defaultTitle =
        title ||
        (eventType === 'topic_opened'
          ? `Opened ${topicId || 'Topic'}`
          : eventType === 'lesson_completed'
          ? `Completed ${topicId || 'Lesson'}`
          : eventType === 'simulation_completed'
          ? `Completed ${topicId || 'Simulation'}`
          : 'Learning Activity');

      const newAct: LearningActivityItem = {
        id: `act-${Date.now()}`,
        eventType,
        topicId,
        title: defaultTitle,
        description,
        timestamp: now.toISOString(),
      };

      setActivities((prev) => {
        // Prevent duplicate within 5s
        const recent = prev[0];
        if (
          recent &&
          recent.eventType === eventType &&
          recent.topicId === topicId &&
          Date.now() - new Date(recent.timestamp).getTime() < 5000
        ) {
          return prev;
        }
        return [newAct, ...prev].slice(0, 100);
      });

      fetch(`${API_BASE_URL}/analytics/activities`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event_type: eventType,
          topic_id: topicId,
          title: defaultTitle,
          description,
        }),
      }).catch(() => {});
    },
    []
  );

  // Record Quiz Attempt
  const recordQuizAttempt = useCallback(
    (
      topicId: string,
      topicTitle: string,
      difficulty: string,
      score: number,
      totalQuestions: number,
      correctAnswers: number
    ) => {
      const incorrectAnswers = Math.max(0, totalQuestions - correctAnswers);
      const now = new Date().toISOString();

      const newAttempt: QuizHistoryItem = {
        id: `quiz-${Date.now()}`,
        topicId,
        topicTitle,
        difficulty,
        score,
        totalQuestions,
        correctAnswers,
        incorrectAnswers,
        completed: true,
        createdAt: now,
      };

      // Add to quiz history without overwriting previous attempts
      setQuizzes((prev) => [newAttempt, ...prev]);

      // Automatically log activity event
      logActivity(
        'quiz_completed',
        topicId,
        `Completed ${topicTitle} Quiz`,
        `Scored ${Math.round(score)}% (${correctAnswers}/${totalQuestions} correct) on ${difficulty} tier.`
      );

      // Async post to backend
      fetch(`${API_BASE_URL}/analytics/quizzes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic_id: topicId,
          topic_title: topicTitle,
          difficulty,
          score,
          total_questions: totalQuestions,
          correct_answers: correctAnswers,
          incorrect_answers: incorrectAnswers,
          completed: true,
        }),
      }).catch(() => {});
    },
    [logActivity]
  );

  // Compute Full Aggregated Analytics
  const summary: AnalyticsSummary = useMemo(() => {
    const totalTopics = topics.length;
    const topicsCompleted = topics.filter((t) => t.completionPercentage >= 100).length;
    const topicsInProgress = topics.filter((t) => t.completionPercentage > 0 && t.completionPercentage < 100).length;
    const topicsNotStarted = topics.filter((t) => t.completionPercentage === 0).length;

    const overallCompletionPercentage =
      totalTopics > 0
        ? Math.round(topics.reduce((acc, t) => acc + t.completionPercentage, 0) / totalTopics)
        : 0;

    const totalQuizzesAttempted = quizzes.length;
    const averageQuizScore =
      totalQuizzesAttempted > 0
        ? Math.round(quizzes.reduce((acc, q) => acc + q.score, 0) / totalQuizzesAttempted)
        : 0;
    const highestQuizScore =
      totalQuizzesAttempted > 0 ? Math.max(...quizzes.map((q) => q.score)) : 0;

    // Time calculations
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const totalLearningTimeSeconds = sessions.reduce((acc, s) => acc + s.durationSeconds, 0);
    const dailyLearningTimeSeconds = sessions
      .filter((s) => s.sessionDate === todayStr)
      .reduce((acc, s) => acc + s.durationSeconds, 0);
    const weeklyLearningTimeSeconds = sessions
      .filter((s) => new Date(s.createdAt) >= sevenDaysAgo)
      .reduce((acc, s) => acc + s.durationSeconds, 0);
    const averageSessionDurationSeconds =
      sessions.length > 0 ? Math.round(totalLearningTimeSeconds / sessions.length) : 0;

    // Topic-wise analytics
    let highestRating = -1;
    let lowestRating = 999;
    let strongestTopic: string | null = null;
    let weakestTopic: string | null = null;

    const topicAnalytics = topics.map((t) => {
      const topicQuizzes = quizzes.filter((q) => q.topicId === t.topicId);
      const attemptsCount = topicQuizzes.length;
      const avgScore =
        attemptsCount > 0
          ? Math.round(topicQuizzes.reduce((acc, q) => acc + q.score, 0) / attemptsCount)
          : 0;
      const bestScore = attemptsCount > 0 ? Math.max(...topicQuizzes.map((q) => q.score)) : t.bestQuizScore;
      const currentDifficulty = topicQuizzes.length > 0 ? topicQuizzes[0].difficulty : 'medium';
      const lastActivity = topicQuizzes.length > 0 ? topicQuizzes[0].createdAt : t.lastVisited;

      const rating = t.completionPercentage * 0.4 + bestScore * 0.6;
      if (rating > highestRating && (t.completionPercentage > 0 || attemptsCount > 0)) {
        highestRating = rating;
        strongestTopic = t.title;
      }
      if (rating < lowestRating) {
        lowestRating = rating;
        weakestTopic = t.title;
      }

      return {
        topicId: t.topicId,
        title: t.title,
        completionPercentage: t.completionPercentage,
        lessonCompleted: t.lessonCompleted,
        quizzesAttempted: attemptsCount,
        bestQuizScore: bestScore,
        averageQuizScore: avgScore,
        currentDifficulty,
        lastActivity,
      };
    });

    // Daily activity trends (past 7 days)
    const dailyActivityTrends = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(Date.now() - (6 - i) * 24 * 60 * 60 * 1000);
      const dateStr = d.toISOString().split('T')[0];
      const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });

      const daySeconds = sessions
        .filter((s) => s.sessionDate === dateStr)
        .reduce((acc, s) => acc + s.durationSeconds, 0);
      const dayActs = activities.filter((a) => a.timestamp.split('T')[0] === dateStr).length;

      return {
        date: dateStr,
        dayName,
        durationMinutes: Math.round(daySeconds / 60),
        activitiesCount: dayActs,
      };
    });

    // Recommendations Engine
    const recommendations: AnalyticsSummary['recommendations'] = [];

    topicAnalytics.forEach((ta) => {
      if (ta.quizzesAttempted > 0 && ta.bestQuizScore < 70) {
        recommendations.push({
          id: `rec-theory-${ta.topicId}`,
          topicId: ta.topicId,
          type: 'review_theory',
          title: `Review ${ta.title} Theory`,
          reason: `Best quiz score is ${ta.bestQuizScore}%. Re-reading the dry-runs and complexity breakdown will solidify key edge cases.`,
          actionLabel: 'Review Theory',
          actionPath: `/learn/${ta.topicId}`,
          priority: 'high',
        });
      } else if (ta.completionPercentage === 0) {
        recommendations.push({
          id: `rec-start-${ta.topicId}`,
          topicId: ta.topicId,
          type: 'start_topic',
          title: `Begin ${ta.title}`,
          reason: 'This topic has not been started yet. Master foundational concepts step-by-step.',
          actionLabel: 'Start Learning',
          actionPath: `/learn/${ta.topicId}`,
          priority: 'medium',
        });
      } else if (!ta.lessonCompleted) {
        recommendations.push({
          id: `rec-lesson-${ta.topicId}`,
          topicId: ta.topicId,
          type: 'start_topic',
          title: `Complete ${ta.title} Lesson`,
          reason: 'Finish reading the working principles and dry-runs to unlock full mastery.',
          actionLabel: 'Continue Lesson',
          actionPath: `/learn/${ta.topicId}`,
          priority: 'medium',
        });
      } else if (ta.quizzesAttempted === 0) {
        recommendations.push({
          id: `rec-quiz-${ta.topicId}`,
          topicId: ta.topicId,
          type: 'take_quiz',
          title: `Take ${ta.title} Quiz`,
          reason: 'You completed the lesson! Take your first quiz to test your retention.',
          actionLabel: 'Test Knowledge',
          actionPath: `/learn/${ta.topicId}`,
          priority: 'high',
        });
      } else if (ta.bestQuizScore >= 85) {
        recommendations.push({
          id: `rec-sim-${ta.topicId}`,
          topicId: ta.topicId,
          type: 'launch_simulation',
          title: `Live Simulation: ${ta.title}`,
          reason: `Mastered with score ${ta.bestQuizScore}%! Try running custom inputs in the interactive simulation engine.`,
          actionLabel: 'Open Simulator',
          actionPath: `/workspace/${ta.topicId}`,
          priority: 'low',
        });
      }
    });

    const priorityOrder = { high: 0, medium: 1, low: 2 };
    recommendations.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

    return {
      totalTopics,
      topicsCompleted,
      topicsInProgress,
      topicsNotStarted,
      totalQuizzesAttempted,
      averageQuizScore,
      highestQuizScore,
      overallCompletionPercentage,
      totalLearningTimeSeconds,
      dailyLearningTimeSeconds,
      weeklyLearningTimeSeconds,
      averageSessionDurationSeconds,
      strongestTopic,
      weakestTopic,
      topicAnalytics,
      dailyActivityTrends,
      recentActivities: activities.slice(0, 15),
      recentQuizzes: quizzes.slice(0, 15),
      recommendations: recommendations.slice(0, 6),
    };
  }, [topics, quizzes, activities, sessions]);

  const resetAllAnalytics = useCallback(() => {
    setQuizzes([]);
    setActivities([]);
    setSessions([]);
    try {
      localStorage.removeItem(STORAGE_KEY_QUIZZES);
      localStorage.removeItem(STORAGE_KEY_ACTIVITIES);
      localStorage.removeItem(STORAGE_KEY_SESSIONS);
    } catch {}
    fetch(`${API_BASE_URL}/analytics/reset`, { method: 'POST' }).catch(() => {});
  }, []);

  return {
    summary,
    quizzes,
    activities,
    sessions,
    isSyncing,
    recordQuizAttempt,
    logActivity,
    resetAllAnalytics,
    markTopicOpened,
    markLessonCompleted,
    getTopicProgress,
  };
}

