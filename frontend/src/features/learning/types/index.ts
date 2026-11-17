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

