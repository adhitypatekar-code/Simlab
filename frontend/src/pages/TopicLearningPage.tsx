import React, { useState, useEffect } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { LEARNING_CONTENT } from '@/data/learningContent';
import { QUIZ_QUESTIONS } from '@/data/quizQuestions';
import { useLearningProgress } from '@/features/learning/hooks/useLearningProgress';
import { useLearningAnalytics } from '@/features/learning/hooks/useLearningAnalytics';
import {
  TheorySection,
  DryRunVisualizer,
  PseudocodeView,
  QuizSystem,
  ActiveSessionPill,
} from '@/features/learning/components';
import { Badge, Button } from '@/components/ui';
import { BookmarkButton } from '@/features/bookmarks/BookmarkButton';
import {
  BookOpen,
  PlaySquare,
  HelpCircle,
  FileCode,
  Activity,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  Clock,
} from 'lucide-react';

export const TopicLearningPage: React.FC = () => {
  const { topicId } = useParams<{ topicId: string }>();
  const [activeTab, setActiveTab] = useState<'theory' | 'dryRun' | 'pseudocode' | 'quiz'>('theory');

  const {
    markTopicOpened,
    markLessonCompleted,
    getTopicProgress,
    refreshProgress,
    error: progressError,
  } = useLearningProgress();

  const {
    recordQuizAttempt,
    logActivity,
    refreshLearningHistory,
    error: analyticsError,
  } = useLearningAnalytics();

  const content = topicId ? LEARNING_CONTENT[topicId] : undefined;

  useEffect(() => {
    if (topicId && content) {
      markTopicOpened(topicId);
      logActivity(
        'topic_opened',
        topicId,
        `Opened ${content.title}`,
        'Navigated to lesson and theory material.'
      );
      void refreshProgress();
    }
  }, [topicId, content, markTopicOpened, logActivity, refreshProgress]);

  if (!content || !topicId) {
    return <Navigate to="/learn" replace />;
  }

  const topicProgress = getTopicProgress(topicId);
  const topicQuestions = QUIZ_QUESTIONS.filter((q) => q.topicId === topicId);

  // List of slugs for next/prev topic navigation
  const allSlugs = Object.keys(LEARNING_CONTENT);
  const currentIdx = allSlugs.indexOf(topicId);
  const prevSlug = currentIdx > 0 ? allSlugs[currentIdx - 1] : null;
  const nextSlug = currentIdx < allSlugs.length - 1 ? allSlugs[currentIdx + 1] : null;

  const handleMarkComplete = async () => {
    await Promise.all([
      markLessonCompleted(topicId, content.title),
      logActivity(
        'lesson_completed',
        topicId,
        `Completed ${content.title} Lesson`,
        'Read through working principles, pseudocode, and dry-run steps.'
      ),
    ]);
    await refreshProgress();
    await refreshLearningHistory();
  };

  return (
    <div className="space-y-6">
      {(progressError || analyticsError) && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
          {progressError || analyticsError}
        </div>
      )}
      {/* Topic Header Card */}
      <div className="bg-white rounded-2xl border border-border-default p-5 sm:p-6 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Badge variant={content.subjectId}>{content.subjectName}</Badge>
            <Badge variant="neutral" size="sm">
              {content.category}
            </Badge>
            <span className="text-[11px] text-text-secondary font-mono flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {content.estimatedReadTime}
            </span>
            <ActiveSessionPill topicId={topicId} />
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-text-primary tracking-tight">
            {content.title}
          </h1>

          <p className="text-xs sm:text-sm text-text-secondary max-w-3xl leading-relaxed">
            {content.introduction.definition}
          </p>
        </div>

        {/* Action Buttons: Visualize and Progress */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <BookmarkButton resource={{
            resource_type: 'topic',
            resource_id: topicId,
            title: content.title,
            href: `/learn/${topicId}`,
            subject: content.subjectName,
            description: content.introduction.definition,
          }} />
          <Link to={`/simulations/${content.slug}`}>
            <Button
              variant="primary"
              size="md"
              leftIcon={<PlaySquare className="w-4 h-4" />}
            >
              Visualize Simulation
            </Button>
          </Link>

          {!topicProgress.lessonCompleted ? (
            <Button
              variant="secondary"
              size="md"
              onClick={handleMarkComplete}
              leftIcon={<CheckCircle2 className="w-4 h-4 text-status-success" />}
            >
              Mark Lesson Read
            </Button>
          ) : (
            <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-status-success font-bold">
              <CheckCircle2 className="w-4 h-4" />
              <span>Lesson Completed</span>
            </div>
          )}
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-1 bg-white p-1.5 rounded-2xl border border-border-default shadow-xs text-xs font-semibold overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('theory')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${
            activeTab === 'theory'
              ? 'bg-brand-primary text-white shadow-sm'
              : 'text-text-secondary hover:text-text-primary hover:bg-bg-secondary'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Theory & Core Concepts</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('dryRun')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${
            activeTab === 'dryRun'
              ? 'bg-brand-primary text-white shadow-sm'
              : 'text-text-secondary hover:text-text-primary hover:bg-bg-secondary'
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>Step-by-Step Dry Run</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('pseudocode')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${
            activeTab === 'pseudocode'
              ? 'bg-brand-primary text-white shadow-sm'
              : 'text-text-secondary hover:text-text-primary hover:bg-bg-secondary'
          }`}
        >
          <FileCode className="w-4 h-4" />
          <span>Pseudocode</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('quiz')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${
            activeTab === 'quiz'
              ? 'bg-brand-primary text-white shadow-sm'
              : 'text-text-secondary hover:text-text-primary hover:bg-bg-secondary'
          }`}
        >
          <HelpCircle className="w-4 h-4" />
          <span>Concept Quiz ({topicQuestions.length} Qs)</span>
          {topicProgress.bestQuizScore > 0 && (
            <span className="text-[10px] bg-white/20 text-current px-1.5 py-0.2 rounded font-mono font-bold">
              {topicProgress.bestQuizScore}%
            </span>
          )}
        </button>
      </div>

      {/* Main Tab Content */}
      <div className="space-y-6">
        {activeTab === 'theory' && <TheorySection content={content} />}

        {activeTab === 'dryRun' && (
          <DryRunVisualizer
            inputDataset={content.dryRun.inputDataset}
            objective={content.dryRun.objective}
            steps={content.dryRun.steps}
            finalOutcome={content.dryRun.finalOutcome}
          />
        )}

        {activeTab === 'pseudocode' && (
          <PseudocodeView
            language={content.pseudocode.language}
            code={content.pseudocode.code}
            annotations={content.pseudocode.annotations}
          />
        )}

        {activeTab === 'quiz' && (
          <QuizSystem
            topicId={topicId}
            topicTitle={content.title}
            questions={topicQuestions}
            onQuizCompleted={async (score, total, correct, difficulty, submissionId) => {
              await recordQuizAttempt(
                topicId,
                content.title,
                difficulty,
                score,
                total,
                correct,
                submissionId,
              );
              await refreshProgress();
            }}
          />
        )}
      </div>

      {/* Footer Topic Navigation Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-5 rounded-2xl bg-white border border-border-default shadow-xs">
        <div>
          {prevSlug ? (
            <Link to={`/learn/${prevSlug}`}>
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<ArrowLeft className="w-3.5 h-3.5" />}
              >
                Previous: {LEARNING_CONTENT[prevSlug].title}
              </Button>
            </Link>
          ) : (
            <span />
          )}
        </div>

        <div className="flex items-center gap-3">
          <Link to={`/simulations/${content.slug}`}>
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<PlaySquare className="w-3.5 h-3.5 text-brand-primary" />}
            >
              Open Live Visualizer
            </Button>
          </Link>

          <Link to="/learn">
            <Button variant="secondary" size="sm">
              All Learning Modules
            </Button>
          </Link>
        </div>

        <div>
          {nextSlug ? (
            <Link to={`/learn/${nextSlug}`}>
              <Button
                variant="secondary"
                size="sm"
                rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
              >
                Next: {LEARNING_CONTENT[nextSlug].title}
              </Button>
            </Link>
          ) : (
            <span />
          )}
        </div>
      </div>
    </div>
  );
};
