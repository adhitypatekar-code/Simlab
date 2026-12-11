import { useState, useEffect, useCallback } from 'react';
import { SIMULATIONS } from '@/data/simulations';
import {
  AUTH_TOKEN_KEY,
  completeLearningLesson,
  getProgress,
  openLearningTopic,
  resetLearningProgress,
  TopicProgressRecord,
} from '@/services/api';
import { TopicProgressState } from '../types';

const INITIAL_TOPICS: TopicProgressState[] = SIMULATIONS
  .filter((simulation) => simulation.status === 'available')
  .map((simulation) => ({
    topicId: simulation.id,
    title: simulation.title,
    isOpened: false,
    lessonCompleted: false,
    quizzesAttempted: 0,
    bestQuizScore: 0,
    lastQuizScore: 0,
    completionPercentage: 0,
  }));

function toTopicState(record: TopicProgressRecord): TopicProgressState {
  return {
    topicId: record.topic_id,
    title: record.title,
    isOpened: record.is_opened,
    lessonCompleted: record.lesson_completed,
    quizzesAttempted: record.quizzes_attempted,
    bestQuizScore: record.best_quiz_score,
    lastQuizScore: record.last_quiz_score,
    completionPercentage: record.completion_percentage,
    lastVisited: record.updated_at ?? undefined,
  };
}

export function useLearningProgress() {
  const [topics, setTopics] = useState<TopicProgressState[]>(INITIAL_TOPICS);
  const [error, setError] = useState<string | null>(null);
  const token = window.localStorage.getItem(AUTH_TOKEN_KEY);

  const refreshProgress = useCallback(async (isActive: () => boolean = () => true) => {
    try {
      const response = await getProgress();
      if (!isActive()) return;
      const remoteById = new Map(
        response.topics.map((record) => [record.topic_id, toTopicState(record)]),
      );
      setTopics(INITIAL_TOPICS.map((topic) => remoteById.get(topic.topicId) ?? topic));
      setError(null);
    } catch (requestError: unknown) {
      if (isActive()) {
        setError(requestError instanceof Error ? requestError.message : 'Could not load learning progress.');
      }
    }
  }, []);

  useEffect(() => {
    let active = true;
    setTopics(INITIAL_TOPICS);
    setError(null);

    refreshProgress(() => active)
      .then(() => {})
      .catch((requestError: unknown) => {
        if (active) {
          setError(requestError instanceof Error ? requestError.message : 'Could not load learning progress.');
        }
      });

    return () => {
      active = false;
    };
  }, [refreshProgress, token]);

  const updateFromResponse = useCallback((record: TopicProgressRecord) => {
    const updatedTopic = toTopicState(record);
    setTopics((previous) =>
      previous.map((topic) =>
        topic.topicId === updatedTopic.topicId ? updatedTopic : topic,
      ),
    );
    setError(null);
  }, []);

  const markTopicOpened = useCallback(async (topicId: string) => {
    try {
      updateFromResponse(await openLearningTopic(topicId));
    } catch (requestError: unknown) {
      setError(requestError instanceof Error ? requestError.message : 'Could not save topic access.');
    }
  }, [updateFromResponse]);

  const markLessonCompleted = useCallback(async (topicId: string, title?: string) => {
    try {
      updateFromResponse(await completeLearningLesson(topicId, title));
    } catch (requestError: unknown) {
      setError(requestError instanceof Error ? requestError.message : 'Could not save lesson progress.');
    }
  }, [updateFromResponse]);

  const resetAllProgress = useCallback(async () => {
    try {
      await resetLearningProgress();
      setTopics(INITIAL_TOPICS);
      setError(null);
    } catch (requestError: unknown) {
      setError(requestError instanceof Error ? requestError.message : 'Could not reset learning progress.');
    }
  }, []);

  const getTopicProgress = useCallback(
    (topicId: string) => topics.find((topic) => topic.topicId === topicId) ?? {
      topicId,
      title: topicId,
      isOpened: false,
      lessonCompleted: false,
      quizzesAttempted: 0,
      bestQuizScore: 0,
      lastQuizScore: 0,
      completionPercentage: 0,
    },
    [topics],
  );

  const totalTopics = topics.length;
  const topicsOpened = topics.filter((topic) => topic.isOpened).length;
  const lessonsCompleted = topics.filter((topic) => topic.lessonCompleted).length;
  const totalQuizzesAttempted = topics.reduce(
    (total, topic) => total + topic.quizzesAttempted,
    0,
  );
  const attemptedTopics = topics.filter((topic) => topic.quizzesAttempted > 0);
  const averageQuizScore = attemptedTopics.length
    ? Math.round(
        attemptedTopics.reduce((total, topic) => total + topic.bestQuizScore, 0)
        / attemptedTopics.length,
      )
    : 0;
  const overallCompletionPercentage = totalTopics
    ? Math.round(
        topics.reduce((total, topic) => total + topic.completionPercentage, 0)
        / totalTopics,
      )
    : 0;

  return {
    topics,
    error,
    refreshProgress,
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
    resetAllProgress,
    getTopicProgress,
  };
}
