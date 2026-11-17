import React, { useState, useMemo } from 'react';
import { QuizHistoryItem } from '../types';
import { Trophy, CheckCircle, XCircle, Filter, Calendar } from 'lucide-react';

interface QuizHistoryTableProps {
  quizzes: QuizHistoryItem[];
}

export const QuizHistoryTable: React.FC<QuizHistoryTableProps> = ({ quizzes }) => {
  const [topicFilter, setTopicFilter] = useState<string>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('all');

  const filteredQuizzes = useMemo(() => {
    return quizzes.filter((q) => {
      const matchTopic = topicFilter === 'all' || q.topicId === topicFilter;
      const matchDiff = difficultyFilter === 'all' || q.difficulty === difficultyFilter;
      return matchTopic && matchDiff;
    });
  }, [quizzes, topicFilter, difficultyFilter]);

  const uniqueTopics = useMemo(() => {
    const map = new Map<string, string>();
    quizzes.forEach((q) => {
      map.set(q.topicId, q.topicTitle || q.topicId);
    });
    return Array.from(map.entries()).map(([id, title]) => ({ id, title }));
  }, [quizzes]);

  const formatDate = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return isoString;
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Header & Filter Controls */}
      <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-semibold text-slate-900 text-base flex items-center gap-2">
            <Trophy className="w-5 h-5 text-emerald-600" />
            Quiz Performance History
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Full chronological log of all completed assessments
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Filter className="w-3.5 h-3.5" />
            Filter:
          </div>

          <select
            value={topicFilter}
            onChange={(e) => setTopicFilter(e.target.value)}
            className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-slate-50 text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Topics</option>
            {uniqueTopics.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}
              </option>
            ))}
          </select>

          <select
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value)}
            className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-slate-50 text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Difficulties</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </div>
      </div>

      {/* Table Content */}
      {filteredQuizzes.length === 0 ? (
        <div className="p-12 text-center bg-slate-50">
          <Calendar className="w-10 h-10 text-slate-400 mx-auto mb-2" />
          <p className="text-sm font-medium text-slate-700">No Quiz Records Found</p>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            {quizzes.length === 0
              ? 'You have not taken any quizzes yet. Visit any learning module to take a quiz.'
              : 'No quizzes match your selected filter criteria.'}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Date & Time</th>
                <th className="py-3 px-4">Topic</th>
                <th className="py-3 px-4">Difficulty</th>
                <th className="py-3 px-4">Accuracy</th>
                <th className="py-3 px-4">Score</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredQuizzes.map((quiz) => {
                const isPassed = quiz.score >= 70;
                return (
                  <tr key={quiz.id} className="hover:bg-slate-50/75 transition-colors">
                    <td className="py-3 px-4 text-slate-500 whitespace-nowrap">
                      {formatDate(quiz.createdAt)}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-900 whitespace-nowrap">
                      {quiz.topicTitle || quiz.topicId}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[11px] font-medium capitalize ${
                          quiz.difficulty === 'easy'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : quiz.difficulty === 'hard'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : 'bg-blue-50 text-blue-700 border border-blue-200'
                        }`}
                      >
                        {quiz.difficulty}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                      {quiz.correctAnswers} / {quiz.totalQuestions} questions
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900 whitespace-nowrap">
                      {Math.round(quiz.score)}%
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      {isPassed ? (
                        <span className="inline-flex items-center gap-1 text-emerald-600 font-medium">
                          <CheckCircle className="w-3.5 h-3.5" /> Passed
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-rose-500 font-medium">
                          <XCircle className="w-3.5 h-3.5" /> Needs Review
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

