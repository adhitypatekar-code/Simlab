export type SubjectId = 'dsa' | 'os' | 'oop' | 'cn';

export interface ComplexityAnalysis {
  timeBest: string;
  timeAverage: string;
  timeWorst: string;
  spaceComplexity: string;
  analysis: string;
}

export interface DryRunStep {
  step: number;
  description: string;
  stateRepresentation: string;
  highlightedIndices?: number[];
  variables?: Record<string, string | number>;
  explanation: string;
}

export interface RealWorldApplication {
  title: string;
  domain: string;
  description: string;
  example: string;
}

export interface CommonMistake {
  mistake: string;
  whyWrong: string;
  correction: string;
}

export interface TopicLearningContent {
  id: string; // matches simulation slug, e.g. 'bubble-sort'
  slug: string;
  title: string;
  subjectId: SubjectId;
  subjectName: string;
  category: string;
  estimatedReadTime: string;

  // A. Introduction
  introduction: {
    definition: string;
    importance: string;
    problemSolved: string;
    whereUsed: string;
  };

  // B. Core Concepts
  coreConcepts: {
    summary: string;
    bulletPoints: string[];
  };

  // C. Working Principle
  workingPrinciple: {
    overview: string;
    steps: {
      stepNumber: number;
      title: string;
      description: string;
    }[];
  };

  // D. Pseudocode
  pseudocode: {
    language: string;
    code: string;
    annotations?: { line: number; comment: string }[];
  };

  // E. Dry Run Example
  dryRun: {
    inputDataset: string;
    objective: string;
    steps: DryRunStep[];
    finalOutcome: string;
  };

  // F. Complexity Analysis
  complexity: ComplexityAnalysis;

  // G. Real-World Applications
  applications: RealWorldApplication[];

  // H. Common Mistakes
  commonMistakes: CommonMistake[];
}

export type QuizDifficulty = 'easy' | 'medium' | 'hard';
export type QuizQuestionType =
  | 'mcq'
  | 'true_false'
  | 'output_prediction'
  | 'complexity'
  | 'conceptual'
  | 'dry_run';

export interface QuizQuestion {
  id: string;
  topicId: string;
  type: QuizQuestionType;
  difficulty: QuizDifficulty;
  question: string;
  codeSnippet?: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
}

export interface QuizAttemptResult {
  topicId: string;
  difficulty: string;
  totalQuestions: number;
  score: number;
  percentage: number;
  answers: {
    questionId: string;
    selectedOption: number;
    correctOption: number;
    isCorrect: boolean;
  }[];
  timestamp: string;
}

export interface TopicProgressState {
  topicId: string;
  title: string;
  isOpened: boolean;
  lessonCompleted: boolean;
  quizzesAttempted: number;
  bestQuizScore: number;
  lastQuizScore: number;
  completionPercentage: number;
  lastVisited?: string;
}

// ===========================================================================
// M6: Advanced Progress Tracking & Learning Analytics Types
// ===========================================================================

export interface QuizHistoryItem {
  id: string | number;
  topicId: string;
  topicTitle?: string;
  difficulty: string;
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  incorrectAnswers: number;
  completed: boolean;
  createdAt: string;
}

export type ActivityEventType =
  | 'topic_opened'
  | 'simulation_opened'
  | 'lesson_completed'
  | 'simulation_completed'
  | 'quiz_started'
  | 'quiz_completed'
  | 'learning_session_completed';

export interface LearningActivityItem {
  id: string | number;
  eventType: ActivityEventType;
  topicId?: string;
  title: string;
  description?: string;
  timestamp: string;
}

export interface LearningSessionItem {
  id: string | number;
  topicId?: string;
  durationSeconds: number;
  sessionDate: string; // YYYY-MM-DD
  createdAt: string;
}

export interface TopicAnalytics {
  topicId: string;
  title: string;
  completionPercentage: number;
  lessonCompleted: boolean;
  quizzesAttempted: number;
  bestQuizScore: number;
  averageQuizScore: number;
  currentDifficulty: string;
  lastActivity?: string;
}

export interface DailyTrendItem {
  date: string;
  dayName: string;
  durationMinutes: number;
  activitiesCount: number;
}

export interface LearningRecommendation {
  id: string;
  topicId: string;
  type: 'review_theory' | 'take_quiz' | 'try_harder' | 'start_topic' | 'launch_simulation';
  title: string;
  reason: string;
  actionLabel: string;
  actionPath: string;
  priority: 'high' | 'medium' | 'low';
}

export interface AnalyticsSummary {
  totalTopics: number;
  topicsCompleted: number;
  topicsInProgress: number;
  topicsNotStarted: number;
  totalQuizzesAttempted: number;
  averageQuizScore: number;
  highestQuizScore: number;
  overallCompletionPercentage: number;
  totalLearningTimeSeconds: number;
  dailyLearningTimeSeconds: number;
  weeklyLearningTimeSeconds: number;
  averageSessionDurationSeconds: number;
  strongestTopic?: string | null;
  weakestTopic?: string | null;
  strongTopics: string[];
  focusAreas: string[];
  insufficientData: boolean;
  insufficientDataMessage?: string | null;
  topicAnalytics: TopicAnalytics[];
  dailyActivityTrends: DailyTrendItem[];
  recentActivities: LearningActivityItem[];
  recentQuizzes: QuizHistoryItem[];
  recommendations: LearningRecommendation[];
}
