import React from 'react';
import { Link } from 'react-router-dom';
import { LearningRecommendation } from '../types';
import { Lightbulb, ArrowRight, AlertTriangle, Sparkles, BookOpen } from 'lucide-react';

interface RecommendationsSectionProps {
  recommendations: LearningRecommendation[];
  insufficientData?: boolean;
  insufficientDataMessage?: string | null;
}

export const RecommendationsSection: React.FC<RecommendationsSectionProps> = ({
  recommendations,
  insufficientData,
  insufficientDataMessage,
}) => {
  if (recommendations.length === 0) {
    if (!insufficientData) return null;
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-start gap-3">
          <Lightbulb className="w-5 h-5 text-amber-500 mt-0.5" />
          <div>
            <h3 className="font-semibold text-slate-900 text-base">Personalized Learning Recommendations</h3>
            <p className="text-xs text-slate-500 mt-1">
              {insufficientDataMessage || 'Not enough learning data yet. Start a topic and complete a few assessments to receive personalized recommendations.'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'high':
        return (
          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 flex items-center gap-1">
            <AlertTriangle className="w-3 h-3 text-rose-500" /> High Priority
          </span>
        );
      case 'medium':
        return (
          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
            Recommended
          </span>
        );
      case 'low':
      default:
        return (
          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-purple-500" /> Next Challenge
          </span>
        );
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-semibold text-slate-900 text-base flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-amber-500" />
            Personalized Learning Recommendations
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Rule-based suggestions derived from your recent quiz performance and topic progress
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {recommendations.map((rec) => (
          <div
            key={rec.id}
            className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 flex flex-col justify-between hover:border-blue-300 hover:shadow-sm transition-all"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="p-1.5 rounded-lg bg-white border border-slate-200 text-blue-600 shadow-2xs">
                  <BookOpen className="w-4 h-4" />
                </span>
                {getPriorityBadge(rec.priority)}
              </div>

              <h4 className="font-semibold text-slate-900 text-sm mb-1">{rec.title}</h4>
              <p className="text-xs text-slate-600 leading-relaxed mb-4">{rec.reason}</p>
            </div>

            <Link
              to={rec.actionPath}
              className="inline-flex items-center justify-center gap-1.5 w-full text-xs font-semibold py-2 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors"
            >
              {rec.actionLabel}
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
};

