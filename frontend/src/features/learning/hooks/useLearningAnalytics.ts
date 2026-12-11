import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  AUTH_TOKEN_KEY,
  getActivityHistory,
  getLearningSessions,
  getQuizHistory,
  getAnalyticsSummary,
  AnalyticsSummaryRecord,
  logLearningActivity as sendLearningActivity,
  resetLearningAnalytics,
  submitQuizResult,
} from '@/services/api';
import {
  QuizHistoryItem,
  LearningActivityItem,
  LearningSessionItem,
  AnalyticsSummary,
  ActivityEventType,
} from '../types';
import { useLearningProgress } from './useLearningProgress';

export function useLearningAnalytics() {
  const {
    topics,
    markTopicOpened,
    markLessonCompleted,
    getTopicProgress,
    refreshProgress,
    error: progressError,
  } = useLearningProgress();

  const [quizzes, setQuizzes] = useState<QuizHistoryItem[]>([]);
  const [activities, setActivities] = useState<LearningActivityItem[]>([]);
  const [sessions, setSessions] = useState<LearningSessionItem[]>([]);
  const [backendSummary, setBackendSummary] = useState<AnalyticsSummaryRecord | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const token = window.localStorage.getItem(AUTH_TOKEN_KEY);

  useEffect(() => {
    let isMounted = true;
    setQuizzes([]);
    setActivities([]);
    setSessions([]);
    setBackendSummary(null);
    setError(null);

    async function loadLearningHistory() {
      setIsSyncing(true);
      try {
        const [quizRecords, activityRecords, sessionRecords, analyticsRecord] = await Promise.all([
          getQuizHistory(),
          getActivityHistory(),
          getLearningSessions(),
          getAnalyticsSummary(),
        ]);
        if (!isMounted) return;
        setQuizzes(quizRecords.map((quiz) => ({
          id: quiz.id,
          topicId: quiz.topic_id,
          topicTitle: quiz.topic_title ?? undefined,
          difficulty: quiz.difficulty,
          score: quiz.score,
          totalQuestions: quiz.total_questions,
          correctAnswers: quiz.correct_answers,
          incorrectAnswers: quiz.incorrect_answers,
          completed: quiz.completed,
          createdAt: quiz.created_at,
        })));
        setActivities(activityRecords.map((activity) => ({
          id: activity.id,
          eventType: activity.event_type as ActivityEventType,
          topicId: activity.topic_id ?? undefined,
          title: activity.title,
          description: activity.description ?? undefined,
          timestamp: activity.timestamp,
        })));
        setSessions(sessionRecords.map((session) => ({
          id: session.id,
          topicId: session.topic_id ?? undefined,
          durationSeconds: session.duration_seconds,
          sessionDate: session.session_date,
          createdAt: session.created_at,
        })));
        setBackendSummary(analyticsRecord);
      } catch (requestError: unknown) {
        if (isMounted) {
          setError(requestError instanceof Error ? requestError.message : 'Could not load learning history.');
        }
      } finally {
        if (isMounted) setIsSyncing(false);
      }
    }

    loadLearningHistory();
    return () => {
      isMounted = false;
    };
  }, [token]);

  // Log Learning Activity
  const logActivity = useCallback(
    async (
      eventType: ActivityEventType,
      topicId?: string,
      title?: string,
      description?: string,
    ) => {
      const defaultTitle =
        title ||
        (eventType === 'topic_opened'
          ? `Opened ${topicId || 'Topic'}`
          : eventType === 'lesson_completed'
          ? `Completed ${topicId || 'Lesson'}`
          : eventType === 'simulation_completed'
          ? `Completed ${topicId || 'Simulation'}`
          : 'Learning Activity');

      try {
        const activity = await sendLearningActivity({
          event_type: eventType,
          topic_id: topicId,
          title: defaultTitle,
          description,
        });
        setActivities((previous) => [{
          id: activity.id,
          eventType: activity.event_type as ActivityEventType,
          topicId: activity.topic_id ?? undefined,
          title: activity.title,
          description: activity.description ?? undefined,
          timestamp: activity.timestamp,
        }, ...previous.filter((item) => item.id !== activity.id)].slice(0, 100));
        setError(null);
      } catch (requestError: unknown) {
        setError(requestError instanceof Error ? requestError.message : 'Could not save learning activity.');
      }
    },
    []
  );

  // Record Quiz Attempt
  const recordQuizAttempt = useCallback(
    async (
      topicId: string,
      topicTitle: string,
      difficulty: string,
      score: number,
      totalQuestions: number,
      correctAnswers: number
    ) => {
      const incorrectAnswers = Math.max(0, totalQuestions - correctAnswers);
      const submission = {
          topic_id: topicId,
          submission_id: crypto.randomUUID(),
          topic_title: topicTitle,
          difficulty,
          score,
          total_questions: totalQuestions,
          correct_answers: correctAnswers,
          incorrect_answers: incorrectAnswers,
          completed: true,
      };

      try {
        const saved = await submitQuizResult(submission);
        setQuizzes((previous) => [{
            id: saved.id,
            topicId: saved.topic_id,
            topicTitle: saved.topic_title ?? undefined,
            difficulty: saved.difficulty,
            score: saved.score,
            totalQuestions: saved.total_questions,
            correctAnswers: saved.correct_answers,
            incorrectAnswers: saved.incorrect_answers,
            completed: saved.completed,
            createdAt: saved.created_at,
        }, ...previous]);
        setActivities((previous) => [{
            id: `quiz-activity-${saved.id}`,
            eventType: 'quiz_completed',
            topicId,
            title: `Completed ${topicTitle} Quiz`,
            description: `Scored ${Math.round(score)}% (${correctAnswers}/${totalQuestions} correct) on ${difficulty} tier.`,
            timestamp: saved.created_at,
        }, ...previous]);
        setError(null);
        await refreshProgress();
      } catch (requestError: unknown) {
        setError(requestError instanceof Error ? requestError.message : 'Could not save quiz results.');
      }
    },
    [refreshProgress]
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

    if (backendSummary) {
      return {
        totalTopics: backendSummary.total_topics,
        topicsCompleted: backendSummary.topics_completed,
        topicsInProgress: backendSummary.topics_in_progress,
        topicsNotStarted: backendSummary.topics_not_started,
        totalQuizzesAttempted: backendSummary.total_quizzes_attempted,
        averageQuizScore: backendSummary.average_quiz_score,
        highestQuizScore: backendSummary.highest_quiz_score,
        overallCompletionPercentage: backendSummary.overall_completion_percentage,
        totalLearningTimeSeconds: backendSummary.total_learning_time_seconds,
        dailyLearningTimeSeconds: backendSummary.daily_learning_time_seconds,
        weeklyLearningTimeSeconds: backendSummary.weekly_learning_time_seconds,
        averageSessionDurationSeconds: backendSummary.average_session_duration_seconds,
        strongestTopic: backendSummary.strongest_topic,
        weakestTopic: backendSummary.weakest_topic,
        strongTopics: backendSummary.strong_topics,
        focusAreas: backendSummary.focus_areas,
        insufficientData: backendSummary.insufficient_data,
        insufficientDataMessage: backendSummary.insufficient_data_message,
        topicAnalytics: backendSummary.topic_analytics.map((topic) => ({
          topicId: topic.topic_id,
          title: topic.title,
          completionPercentage: topic.completion_percentage,
          lessonCompleted: topic.lesson_completed,
          quizzesAttempted: topic.quizzes_attempted,
          bestQuizScore: topic.best_quiz_score,
          averageQuizScore: topic.average_quiz_score,
          currentDifficulty: topic.current_difficulty,
          lastActivity: topic.last_activity ?? undefined,
        })),
        dailyActivityTrends: backendSummary.daily_activity_trends.map((trend) => ({
          date: trend.date,
          dayName: trend.day_name,
          durationMinutes: trend.duration_minutes,
          activitiesCount: trend.activities_count,
        })),
        recentActivities: backendSummary.recent_activities.map((activity) => ({
          id: activity.id,
          eventType: activity.event_type as ActivityEventType,
          topicId: activity.topic_id ?? undefined,
          title: activity.title,
          description: activity.description ?? undefined,
          timestamp: activity.timestamp,
        })),
        recentQuizzes: backendSummary.recent_quizzes.map((quiz) => ({
          id: quiz.id,
          topicId: quiz.topic_id,
          topicTitle: quiz.topic_title ?? undefined,
          difficulty: quiz.difficulty,
          score: quiz.score,
          totalQuestions: quiz.total_questions,
          correctAnswers: quiz.correct_answers,
          incorrectAnswers: quiz.incorrect_answers,
          completed: quiz.completed,
          createdAt: quiz.created_at,
        })),
        recommendations: backendSummary.recommendations.map((recommendation) => ({
          id: recommendation.id,
          topicId: recommendation.topic_id,
          type: recommendation.type,
          title: recommendation.title,
          reason: recommendation.reason,
          actionLabel: recommendation.action_label,
          actionPath: recommendation.action_path,
          priority: recommendation.priority,
        })),
      };
    }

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
      strongTopics: [],
      focusAreas: [],
      insufficientData: true,
      insufficientDataMessage: 'Not enough learning data yet. Start a topic and complete a few assessments to receive personalized recommendations.',
      topicAnalytics,
      dailyActivityTrends,
      recentActivities: activities.slice(0, 15),
      recentQuizzes: quizzes.slice(0, 15),
      recommendations: recommendations.slice(0, 6),
    };
  }, [topics, quizzes, activities, sessions, backendSummary]);

  const resetAllAnalytics = useCallback(async () => {
    try {
      await resetLearningAnalytics();
      setQuizzes([]);
      setActivities([]);
      setSessions([]);
      setError(null);
      await refreshProgress();
    } catch (requestError: unknown) {
      setError(requestError instanceof Error ? requestError.message : 'Could not reset learning analytics.');
    }
  }, [refreshProgress]);

  return {
    summary,
    error: error ?? progressError,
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

