import React, { useState } from 'react';
import { QuizQuestion } from '../types';
import {
  HelpCircle,
  CheckCircle,
  XCircle,
  Award,
  RotateCcw,
  PlaySquare,
  ArrowRight,
  Filter,
} from 'lucide-react';
import { Button, Badge } from '@/components/ui';
import { Link } from 'react-router-dom';

interface QuizSystemProps {
  topicId: string;
  topicTitle: string;
  questions: QuizQuestion[];
  onQuizCompleted: (
    scorePercentage: number,
    totalQuestions: number,
    correctAnswers: number,
    difficulty: string,
    submissionId: string,
  ) => Promise<void>;
}

export const QuizSystem: React.FC<QuizSystemProps> = ({
  topicId,
  topicTitle,
  questions,
  onQuizCompleted,
}) => {
  // State: 'select-difficulty' | 'active' | 'result'
  const [quizState, setQuizState] = useState<'select-difficulty' | 'active' | 'result'>('select-difficulty');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');
  const [filteredQuestions, setFilteredQuestions] = useState<QuizQuestion[]>(questions);
  const [submissionId, setSubmissionId] = useState(() => crypto.randomUUID());
  const [isSavingResult, setIsSavingResult] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Active quiz state
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState(false);
  const [answersRecord, setAnswersRecord] = useState<
    {
      questionId: string;
      selected: number;
      correct: number;
      isCorrect: boolean;
    }[]
  >([]);

  // Start quiz with selected difficulty
  const handleStartQuiz = (difficulty: string) => {
    setSelectedDifficulty(difficulty);
    setSubmissionId(crypto.randomUUID());
    setSaveError(null);
    let subset = questions;
    if (difficulty !== 'all') {
      subset = questions.filter((q) => q.difficulty === difficulty);
      // Fallback if subset is less than 3
      if (subset.length === 0) subset = questions;
    }
    setFilteredQuestions(subset);
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsAnswerSubmitted(false);
    setAnswersRecord([]);
    setQuizState('active');
  };

  const currentQuestion = filteredQuestions[currentIndex];

  // Submit current answer
  const handleSubmitAnswer = () => {
    if (selectedOption === null) return;
    setIsAnswerSubmitted(true);
    const isCorrect = selectedOption === currentQuestion.correctAnswerIndex;

    setAnswersRecord((prev) => [
      ...prev,
      {
        questionId: currentQuestion.id,
        selected: selectedOption,
        correct: currentQuestion.correctAnswerIndex,
        isCorrect,
      },
    ]);
  };

  // Move to next question or complete
  const handleNextQuestion = async () => {
    if (currentIndex < filteredQuestions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setIsAnswerSubmitted(false);
    } else {
      // Calculate score
      const correctCount = answersRecord.filter((a) => a.isCorrect).length;
      const finalScorePct = Math.round((correctCount / filteredQuestions.length) * 100);
      setIsSavingResult(true);
      setSaveError(null);
      try {
        await onQuizCompleted(
          finalScorePct,
          filteredQuestions.length,
          correctCount,
          selectedDifficulty,
          submissionId,
        );
        setQuizState('result');
      } catch (requestError: unknown) {
        setSaveError(
          requestError instanceof Error
            ? requestError.message
            : 'Could not save quiz results. Please try again.',
        );
      } finally {
        setIsSavingResult(false);
      }
    }
  };

  // Retake quiz
  const handleRetake = () => {
    setQuizState('select-difficulty');
  };

  // 1. Difficulty Selection View
  if (quizState === 'select-difficulty') {
    const easyCount = questions.filter((q) => q.difficulty === 'easy').length;
    const medCount = questions.filter((q) => q.difficulty === 'medium').length;
    const hardCount = questions.filter((q) => q.difficulty === 'hard').length;

    return (
      <div className="bg-white rounded-2xl border border-border-default p-6 sm:p-8 shadow-xs space-y-6">
        <div className="text-center max-w-lg mx-auto space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-highlight text-brand-primary flex items-center justify-center mx-auto shadow-xs">
            <HelpCircle className="w-6 h-6" />
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-text-primary tracking-tight">
            {topicTitle} Conceptual Mastery Quiz
          </h2>
          <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
            Test your comprehension of principles, asymptotic complexities, output predictions, and edge cases. Select your desired difficulty level to begin.
          </p>
        </div>

        {/* Difficulty Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto pt-2">
          <button
            type="button"
            onClick={() => handleStartQuiz('easy')}
            className="p-5 rounded-2xl border-2 border-emerald-200 hover:border-emerald-500 bg-emerald-50/30 hover:bg-emerald-50 text-left transition-all group flex flex-col justify-between"
          >
            <div>
              <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider block mb-1">
                Beginner
              </span>
              <h4 className="text-base font-bold text-text-primary">Easy</h4>
              <p className="text-xs text-text-secondary mt-1">
                Fundamental concepts, basic definitions, and standard mechanics.
              </p>
            </div>
            <div className="mt-4 text-[11px] font-mono text-emerald-700 font-semibold">
              {easyCount} Questions &bull; 5 mins
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleStartQuiz('medium')}
            className="p-5 rounded-2xl border-2 border-blue-200 hover:border-blue-500 bg-blue-50/30 hover:bg-blue-50 text-left transition-all group flex flex-col justify-between"
          >
            <div>
              <span className="text-xs font-bold text-brand-primary uppercase tracking-wider block mb-1">
                Intermediate
              </span>
              <h4 className="text-base font-bold text-text-primary">Medium</h4>
              <p className="text-xs text-text-secondary mt-1">
                Execution dry runs, output prediction, and complexity reasoning.
              </p>
            </div>
            <div className="mt-4 text-[11px] font-mono text-blue-700 font-semibold">
              {medCount} Questions &bull; 8 mins
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleStartQuiz('hard')}
            className="p-5 rounded-2xl border-2 border-amber-200 hover:border-amber-500 bg-amber-50/30 hover:bg-amber-50 text-left transition-all group flex flex-col justify-between"
          >
            <div>
              <span className="text-xs font-bold text-status-warning uppercase tracking-wider block mb-1">
                Advanced
              </span>
              <h4 className="text-base font-bold text-text-primary">Hard</h4>
              <p className="text-xs text-text-secondary mt-1">
                Edge cases, algorithmic optimizations, and subtle pitfalls.
              </p>
            </div>
            <div className="mt-4 text-[11px] font-mono text-amber-700 font-semibold">
              {hardCount} Questions &bull; 10 mins
            </div>
          </button>
        </div>

        {/* Option to Take Comprehensive (All) Quiz */}
        <div className="text-center pt-2">
          <Button
            variant="secondary"
            size="md"
            onClick={() => handleStartQuiz('all')}
            leftIcon={<Filter className="w-4 h-4 text-brand-primary" />}
          >
            Take Comprehensive Quiz (All {questions.length} Questions)
          </Button>
        </div>
      </div>
    );
  }

  // 3. Quiz Results Page
  if (quizState === 'result') {
    const correctCount = answersRecord.filter((a) => a.isCorrect).length;
    const totalCount = filteredQuestions.length;
    const pct = Math.round((correctCount / totalCount) * 100);

    const isMastered = pct >= 80;
    const isProficient = pct >= 60;

    return (
      <div className="bg-white rounded-2xl border border-border-default p-6 sm:p-8 shadow-xs space-y-6">
        {/* Score Card Header */}
        <div className="text-center max-w-md mx-auto space-y-3">
          <div
            className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto shadow-md ${
              isMastered
                ? 'bg-emerald-100 text-status-success'
                : isProficient
                ? 'bg-blue-100 text-brand-primary'
                : 'bg-amber-100 text-status-warning'
            }`}
          >
            <Award className="w-8 h-8" />
          </div>

          <div>
            <h2 className="text-2xl font-extrabold text-text-primary tracking-tight">
              {isMastered ? 'Outstanding Mastery!' : isProficient ? 'Good Understanding!' : 'Keep Practicing!'}
            </h2>
            <p className="text-xs text-text-secondary mt-1">
              You scored {correctCount} out of {totalCount} ({pct}%) on the {selectedDifficulty.toUpperCase()} quiz.
            </p>
          </div>

          <div className="inline-block bg-bg-secondary border border-border-default px-4 py-2 rounded-xl font-mono text-sm">
            Grade: <strong className="text-brand-primary">{pct}%</strong> &bull; Status:{' '}
            <strong className={isMastered ? 'text-status-success' : 'text-text-primary'}>
              {isMastered ? 'Mastered' : isProficient ? 'Proficient' : 'Needs Review'}
            </strong>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={handleRetake}
            leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
          >
            Retake Quiz
          </Button>

          <Link to={`/simulations/${topicId}`}>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<PlaySquare className="w-3.5 h-3.5" />}
            >
              Visualize in Simulation
            </Button>
          </Link>
        </div>

        {/* Question Review Section */}
        <div className="space-y-4 pt-6 border-t border-border-default">
          <h3 className="text-sm font-bold text-text-primary">
            Detailed Answers & Explanations Breakdown
          </h3>

          <div className="space-y-3">
            {filteredQuestions.map((q, idx) => {
              const record = answersRecord.find((a) => a.questionId === q.id);
              const userOpt = record?.selected ?? -1;
              const isCorrect = record?.isCorrect ?? false;

              return (
                <div
                  key={q.id}
                  className={`p-4 rounded-xl border text-xs space-y-2 ${
                    isCorrect
                      ? 'bg-emerald-50/40 border-emerald-200'
                      : 'bg-rose-50/40 border-rose-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-bold text-text-primary">
                      Q{idx + 1}: {q.question}
                    </span>
                    {isCorrect ? (
                      <span className="flex items-center gap-1 font-bold text-status-success text-[11px] shrink-0">
                        <CheckCircle className="w-3.5 h-3.5" /> Correct
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 font-bold text-accent text-[11px] shrink-0">
                        <XCircle className="w-3.5 h-3.5" /> Incorrect
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                    <div className="p-2 rounded bg-white border border-border-default">
                      <span className="text-text-secondary block">Your Answer:</span>
                      <strong className={isCorrect ? 'text-status-success' : 'text-accent'}>
                        {userOpt >= 0 ? q.options[userOpt] : 'Not answered'}
                      </strong>
                    </div>
                    <div className="p-2 rounded bg-white border border-border-default">
                      <span className="text-text-secondary block">Correct Answer:</span>
                      <strong className="text-status-success">{q.options[q.correctAnswerIndex]}</strong>
                    </div>
                  </div>

                  <div className="text-[11px] text-text-secondary bg-white/70 p-2.5 rounded-lg border border-border-default leading-relaxed">
                    <strong>Explanation:</strong> {q.explanation}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // 2. Active Question Interface
  return (
    <div className="bg-white rounded-2xl border border-border-default p-6 sm:p-8 shadow-xs space-y-6">
      {/* Quiz Progress Header */}
      <div className="flex items-center justify-between pb-3 border-b border-border-default">
        <div className="flex items-center gap-2">
          <Badge variant="brand" size="sm">
            {currentQuestion.difficulty.toUpperCase()}
          </Badge>
          <Badge variant="neutral" size="sm">
            {currentQuestion.type.replace('_', ' ').toUpperCase()}
          </Badge>
        </div>

        <span className="font-mono text-xs font-bold text-text-secondary">
          Question {currentIndex + 1} of {filteredQuestions.length}
        </span>
      </div>

      {/* Question Prompt */}
      <div className="space-y-3">
        <h3 className="text-base sm:text-lg font-bold text-text-primary leading-snug">
          {currentQuestion.question}
        </h3>

        {currentQuestion.codeSnippet && (
          <div className="p-3 bg-slate-900 text-slate-100 rounded-xl font-mono text-xs overflow-x-auto">
            {currentQuestion.codeSnippet}
          </div>
        )}
      </div>

      {/* 4 Options Grid */}
      <div className="space-y-2.5">
        {currentQuestion.options.map((optionText, optIdx) => {
          const isSelected = selectedOption === optIdx;
          const isCorrect = optIdx === currentQuestion.correctAnswerIndex;

          let btnClass = 'border-border-default bg-white hover:border-brand-primary text-text-primary';

          if (isAnswerSubmitted) {
            if (isCorrect) {
              btnClass = 'border-status-success bg-emerald-50 text-emerald-950 font-bold';
            } else if (isSelected && !isCorrect) {
              btnClass = 'border-accent bg-rose-50 text-rose-950 font-bold';
            } else {
              btnClass = 'border-border-default bg-slate-50 text-slate-400 opacity-60';
            }
          } else if (isSelected) {
            btnClass = 'border-brand-primary bg-highlight text-brand-primary font-bold shadow-xs';
          }

          return (
            <button
              key={optIdx}
              type="button"
              disabled={isAnswerSubmitted}
              onClick={() => setSelectedOption(optIdx)}
              className={`w-full p-3.5 rounded-xl border text-left text-xs transition-all flex items-center justify-between gap-3 ${btnClass}`}
            >
              <div className="flex items-center gap-3">
                <span className="w-5 h-5 rounded-full border border-current text-[11px] font-mono font-bold flex items-center justify-center shrink-0">
                  {String.fromCharCode(65 + optIdx)}
                </span>
                <span>{optionText}</span>
              </div>

              {isAnswerSubmitted && isCorrect && (
                <CheckCircle className="w-4 h-4 text-status-success shrink-0" />
              )}
              {isAnswerSubmitted && isSelected && !isCorrect && (
                <XCircle className="w-4 h-4 text-accent shrink-0" />
              )}
            </button>
          );
        })}
      </div>

      {/* Immediate Explanation Card on Submission */}
      {isAnswerSubmitted && (
        <div
          className={`p-4 rounded-xl border text-xs leading-relaxed space-y-1.5 ${
            selectedOption === currentQuestion.correctAnswerIndex
              ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
              : 'bg-rose-50 border-rose-200 text-rose-950'
          }`}
        >
          <div className="flex items-center gap-1.5 font-bold">
            {selectedOption === currentQuestion.correctAnswerIndex ? (
              <>
                <CheckCircle className="w-4 h-4 text-status-success" />
                <span>Correct!</span>
              </>
            ) : (
              <>
                <XCircle className="w-4 h-4 text-accent" />
                <span>Incorrect!</span>
              </>
            )}
          </div>
          <p className="opacity-90">{currentQuestion.explanation}</p>
        </div>
      )}

      {/* Footer Navigation */}
      {saveError && (
        <p className="text-sm text-red-700" role="alert">
          {saveError}
        </p>
      )}
      <div className="flex items-center justify-between pt-2 border-t border-border-default">
        <span className="text-xs text-text-secondary font-mono">
          Progress: {Math.round(((currentIndex + (isAnswerSubmitted ? 1 : 0)) / filteredQuestions.length) * 100)}%
        </span>

        {!isAnswerSubmitted ? (
          <Button
            variant="primary"
            size="sm"
            disabled={selectedOption === null}
            onClick={handleSubmitAnswer}
          >
            Submit Answer
          </Button>
        ) : (
          <Button
            variant="primary"
            size="sm"
            disabled={isSavingResult}
            onClick={handleNextQuestion}
            rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
          >
            {isSavingResult
              ? 'Saving...'
              : currentIndex < filteredQuestions.length - 1
                ? 'Next Question'
                : 'View Results'}
          </Button>
        )}
      </div>
    </div>
  );
};
