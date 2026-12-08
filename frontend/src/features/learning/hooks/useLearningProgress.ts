import { useState, useEffect, useCallback } from 'react';
import { TopicProgressState } from '../types';
import { API_BASE_URL } from '@/services/api';

const STORAGE_KEY = 'simulab_learning_progress';

const INITIAL_TOPICS: TopicProgressState[] = [
  {
    topicId: 'bubble-sort',
    title: 'Bubble Sort',
    isOpened: false,
    lessonCompleted: false,
    quizzesAttempted: 0,
    bestQuizScore: 0,
    lastQuizScore: 0,
    completionPercentage: 0,
  },
  {
    topicId: 'selection-sort',
    title: 'Selection Sort',
    isOpened: false,
    lessonCompleted: false,
    quizzesAttempted: 0,
    bestQuizScore: 0,
    lastQuizScore: 0,
    completionPercentage: 0,
  },
  {
    topicId: 'binary-search',
    title: 'Binary Search',
    isOpened: false,
    lessonCompleted: false,
    quizzesAttempted: 0,
    bestQuizScore: 0,
    lastQuizScore: 0,
    completionPercentage: 0,
  },
  {
    topicId: 'stack-operations',
    title: 'Stack (LIFO)',
    isOpened: false,
    lessonCompleted: false,
    quizzesAttempted: 0,
    bestQuizScore: 0,
    lastQuizScore: 0,
    completionPercentage: 0,
  },
  {
    topicId: 'queue-operations',
    title: 'Queue (FIFO)',
    isOpened: false,
    lessonCompleted: false,
    quizzesAttempted: 0,
    bestQuizScore: 0,
    lastQuizScore: 0,
    completionPercentage: 0,
  },
  {
    topicId: 'fcfs-scheduling',
    title: 'FCFS CPU Scheduling',
    isOpened: false,
    lessonCompleted: false,
    quizzesAttempted: 0,
    bestQuizScore: 0,
    lastQuizScore: 0,
    completionPercentage: 0,
  },
  {
    topicId: 'merge-sort',
    title: 'Merge Sort',
    isOpened: false,
    lessonCompleted: false,
    quizzesAttempted: 0,
    bestQuizScore: 0,
    lastQuizScore: 0,
    completionPercentage: 0,
  },
  {
    topicId: 'round-robin-scheduling',
    title: 'Round Robin CPU Scheduling',
    isOpened: false,
    lessonCompleted: false,
    quizzesAttempted: 0,
    bestQuizScore: 0,
    lastQuizScore: 0,
    completionPercentage: 0,
  },
  {
    topicId: 'vtable-dispatch',
    title: 'Virtual Method Table Dispatch',
    isOpened: false,
    lessonCompleted: false,
    quizzesAttempted: 0,
    bestQuizScore: 0,
    lastQuizScore: 0,
    completionPercentage: 0,
  },
  {
    topicId: 'tcp-handshake-sim',
    title: 'TCP 3-Way Handshake',
    isOpened: false,
    lessonCompleted: false,
    quizzesAttempted: 0,
    bestQuizScore: 0,
    lastQuizScore: 0,
    completionPercentage: 0,
  },
];

export function useLearningProgress() {
  const [topics, setTopics] = useState<TopicProgressState[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        // Ensure all 6 initial topics are present in case of newly added topics
        return INITIAL_TOPICS.map((init) => {
          const match = parsed.find((p: TopicProgressState) => p.topicId === init.topicId);
          return match ? { ...init, ...match } : init;
        });
      }
    } catch {
      // Fallback if localStorage corrupted
    }
    return INITIAL_TOPICS;
  });

  // Save to localStorage whenever topics state updates
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(topics));
    } catch {
      // Ignore localStorage write error
    }
  }, [topics]);

  // Sync with backend API if running
  useEffect(() => {
    let isMounted = true;
    async function syncWithBackend() {
      try {
        const res = await fetch(`${API_BASE_URL}/progress`, {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
        });
        if (res.ok && isMounted) {
          const data = await res.json();
          if (data && Array.isArray(data.topics)) {
            setTopics((prev) =>
              prev.map((t) => {
                const remote = data.topics.find((r: any) => r.topic_id === t.topicId);
                if (remote) {
                  return {
                    ...t,
                    isOpened: t.isOpened || remote.is_opened,
                    lessonCompleted: t.lessonCompleted || remote.lesson_completed,
                    quizzesAttempted: Math.max(t.quizzesAttempted, remote.quizzes_attempted),
                    bestQuizScore: Math.max(t.bestQuizScore, remote.best_quiz_score),
                    completionPercentage: Math.max(t.completionPercentage, remote.completion_percentage),
                  };
                }
                return t;
              })
            );
          }
        }
      } catch {
        // Backend offline or unreachable: localStorage remains source of truth
      }
    }
    syncWithBackend();
    return () => {
      isMounted = false;
    };
  }, []);

  const markTopicOpened = useCallback((topicId: string) => {
    setTopics((prev) =>
      prev.map((t) => {
        if (t.topicId === topicId) {
          const isOpened = true;
          const completionPercentage = t.completionPercentage === 0 ? 20 : t.completionPercentage;
          return {
            ...t,
            isOpened,
            completionPercentage,
            lastVisited: new Date().toISOString(),
          };
        }
        return t;
      })
    );

    // Async backend post
    fetch(`${API_BASE_URL}/progress/topic/${topicId}/open`, {
      method: 'POST',
    }).catch(() => {});
  }, []);

  const markLessonCompleted = useCallback((topicId: string, title?: string) => {
    setTopics((prev) =>
      prev.map((t) => {
        if (t.topicId === topicId) {
          const lessonCompleted = true;
          const quizContrib = t.bestQuizScore >= 70 ? 50 : Math.round(t.bestQuizScore * 0.5);
          const completionPercentage = Math.min(100, 50 + quizContrib);
          return {
            ...t,
            isOpened: true,
            lessonCompleted,
            completionPercentage,
            lastVisited: new Date().toISOString(),
          };
        }
        return t;
      })
    );

    fetch(`${API_BASE_URL}/progress/lesson`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic_id: topicId, title }),
    }).catch(() => {});
  }, []);

  const recordQuizScore = useCallback(
    (topicId: string, score: number, totalQuestions: number, correctAnswers: number, difficulty: string) => {
      setTopics((prev) =>
        prev.map((t) => {
          if (t.topicId === topicId) {
            const quizzesAttempted = t.quizzesAttempted + 1;
            const lastQuizScore = score;
            const bestQuizScore = Math.max(t.bestQuizScore, score);
            const lessonContrib = t.lessonCompleted ? 50 : 20;
            const quizContrib = bestQuizScore >= 70 ? 50 : Math.round(bestQuizScore * 0.5);
            const completionPercentage = Math.min(100, lessonContrib + quizContrib);

            return {
              ...t,
              isOpened: true,
              quizzesAttempted,
              lastQuizScore,
              bestQuizScore,
              completionPercentage,
              lastVisited: new Date().toISOString(),
            };
          }
          return t;
        })
      );

      fetch(`${API_BASE_URL}/progress/quiz`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic_id: topicId,
          score,
          total_questions: totalQuestions,
          correct_answers: correctAnswers,
          difficulty,
        }),
      }).catch(() => {});
    },
    []
  );

  const resetAllProgress = useCallback(() => {
    setTopics(INITIAL_TOPICS);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
    fetch(`${API_BASE_URL}/progress/reset`, { method: 'POST' }).catch(() => {});
  }, []);

  const getTopicProgress = useCallback(
    (topicId: string) => {
      return topics.find((t) => t.topicId === topicId) || {
        topicId,
        title: topicId,
        isOpened: false,
        lessonCompleted: false,
        quizzesAttempted: 0,
        bestQuizScore: 0,
        lastQuizScore: 0,
        completionPercentage: 0,
      };
    },
    [topics]
  );

  // Aggregated Overall Stats
  const totalTopics = topics.length;
  const topicsOpened = topics.filter((t) => t.isOpened).length;
  const lessonsCompleted = topics.filter((t) => t.lessonCompleted).length;
  const totalQuizzesAttempted = topics.reduce((acc, t) => acc + t.quizzesAttempted, 0);
  const attemptedQuizzes = topics.filter((t) => t.quizzesAttempted > 0);
  const averageQuizScore =
    attemptedQuizzes.length > 0
      ? Math.round(
          attemptedQuizzes.reduce((acc, t) => acc + t.bestQuizScore, 0) / attemptedQuizzes.length
        )
      : 0;
  const overallCompletionPercentage =
    totalTopics > 0
      ? Math.round(
          topics.reduce((acc, t) => acc + t.completionPercentage, 0) / totalTopics
        )
      : 0;

  return {
    topics,
    overallStats: {
      totalTopics,
      topicsOpened,
      lessonsCompleted,
      totalQuizzesAttempted,
      averageQuizScore,
      overallCompletionPercentage,
    },
    markTopicOpened,
    markLessonCompleted,
    recordQuizScore,
    resetAllProgress,
    getTopicProgress,
  };
}

