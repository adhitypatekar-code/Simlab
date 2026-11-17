import React from 'react';
import { TopicLearningContent } from '../types';
import {
  BookOpen,
  Lightbulb,
  Cpu,
  Clock,
  Briefcase,
  AlertOctagon,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { Badge } from '@/components/ui';

interface TheorySectionProps {
  content: TopicLearningContent;
}

export const TheorySection: React.FC<TheorySectionProps> = ({ content }) => {
  return (
    <div className="space-y-8">
      {/* A. Introduction */}
      <section className="bg-white rounded-2xl border border-border-default p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-border-default">
          <BookOpen className="w-5 h-5 text-brand-primary" />
          <h2 className="text-lg font-bold text-text-primary tracking-tight">
            1. Introduction & Overview
          </h2>
        </div>

        <p className="text-sm text-text-primary leading-relaxed font-medium">
          {content.introduction.definition}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          <div className="p-4 rounded-xl bg-highlight/60 border border-brand-primary/20 space-y-1.5">
            <span className="text-xs font-bold text-brand-primary uppercase tracking-wider block">
              Why It Is Important
            </span>
            <p className="text-xs text-text-secondary leading-relaxed">
              {content.introduction.importance}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-teal-50/60 border border-teal-200 space-y-1.5">
            <span className="text-xs font-bold text-teal-800 uppercase tracking-wider block">
              Problem It Solves
            </span>
            <p className="text-xs text-text-secondary leading-relaxed">
              {content.introduction.problemSolved}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-purple-50/60 border border-purple-200 space-y-1.5">
            <span className="text-xs font-bold text-purple-800 uppercase tracking-wider block">
              Where It Is Used
            </span>
            <p className="text-xs text-text-secondary leading-relaxed">
              {content.introduction.whereUsed}
            </p>
          </div>
        </div>
      </section>

      {/* B. Core Concepts */}
      <section className="bg-white rounded-2xl border border-border-default p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-border-default">
          <Lightbulb className="w-5 h-5 text-status-warning" />
          <h2 className="text-lg font-bold text-text-primary tracking-tight">
            2. Core Concepts
          </h2>
        </div>

        <p className="text-sm text-text-secondary leading-relaxed">
          {content.coreConcepts.summary}
        </p>

        <div className="space-y-2.5 pt-1">
          {content.coreConcepts.bulletPoints.map((point, idx) => (
            <div key={idx} className="flex items-start gap-2.5 text-xs text-text-primary leading-relaxed">
              <CheckCircle2 className="w-4 h-4 text-status-success shrink-0 mt-0.5" />
              <span>{point}</span>
            </div>
          ))}
        </div>
      </section>

      {/* C. Working Principle */}
      <section className="bg-white rounded-2xl border border-border-default p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-border-default">
          <Cpu className="w-5 h-5 text-brand-secondary" />
          <h2 className="text-lg font-bold text-text-primary tracking-tight">
            3. Working Principle (Step-by-Step)
          </h2>
        </div>

        <p className="text-sm text-text-secondary leading-relaxed">
          {content.workingPrinciple.overview}
        </p>

        <div className="space-y-3 pt-2">
          {content.workingPrinciple.steps.map((step) => (
            <div
              key={step.stepNumber}
              className="flex items-start gap-3 p-3.5 rounded-xl bg-bg-secondary border border-border-default"
            >
              <div className="w-6 h-6 rounded-full bg-brand-primary text-white font-mono font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                {step.stepNumber}
              </div>
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-text-primary">{step.title}</h4>
                <p className="text-xs text-text-secondary leading-relaxed">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* F. Complexity Analysis */}
      <section className="bg-white rounded-2xl border border-border-default p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-border-default">
          <Clock className="w-5 h-5 text-brand-primary" />
          <h2 className="text-lg font-bold text-text-primary tracking-tight">
            4. Asymptotic Complexity Analysis
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3 bg-bg-secondary rounded-xl border border-border-default text-center">
            <span className="text-[10px] text-text-secondary uppercase font-semibold block">
              Best Case Time
            </span>
            <span className="text-sm sm:text-base font-extrabold font-mono text-status-success">
              {content.complexity.timeBest}
            </span>
          </div>

          <div className="p-3 bg-bg-secondary rounded-xl border border-border-default text-center">
            <span className="text-[10px] text-text-secondary uppercase font-semibold block">
              Average Case Time
            </span>
            <span className="text-sm sm:text-base font-extrabold font-mono text-brand-primary">
              {content.complexity.timeAverage}
            </span>
          </div>

          <div className="p-3 bg-bg-secondary rounded-xl border border-border-default text-center">
            <span className="text-[10px] text-text-secondary uppercase font-semibold block">
              Worst Case Time
            </span>
            <span className="text-sm sm:text-base font-extrabold font-mono text-accent">
              {content.complexity.timeWorst}
            </span>
          </div>

          <div className="p-3 bg-bg-secondary rounded-xl border border-border-default text-center">
            <span className="text-[10px] text-text-secondary uppercase font-semibold block">
              Space Complexity
            </span>
            <span className="text-sm sm:text-base font-extrabold font-mono text-text-primary">
              {content.complexity.spaceComplexity}
            </span>
          </div>
        </div>

        <p className="text-xs text-text-secondary leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-border-default">
          {content.complexity.analysis}
        </p>
      </section>

      {/* G. Real-World Applications */}
      <section className="bg-white rounded-2xl border border-border-default p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-border-default">
          <Briefcase className="w-5 h-5 text-purple-600" />
          <h2 className="text-lg font-bold text-text-primary tracking-tight">
            5. Real-World Engineering Applications
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {content.applications.map((app, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl border border-border-default hover:border-purple-200 hover:shadow-xs transition-all space-y-2 bg-gradient-to-b from-white to-slate-50/50"
            >
              <div className="flex items-center justify-between">
                <Badge variant="neutral" size="sm">
                  {app.domain}
                </Badge>
                <Sparkles className="w-3.5 h-3.5 text-purple-500" />
              </div>
              <h4 className="text-xs font-bold text-text-primary">{app.title}</h4>
              <p className="text-[11px] text-text-secondary leading-relaxed">{app.description}</p>
              <div className="text-[11px] font-mono bg-white p-2 rounded-lg border border-border-default text-purple-950">
                <strong className="text-purple-700">Example:</strong> {app.example}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* H. Common Mistakes */}
      <section className="bg-white rounded-2xl border border-border-default p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-border-default">
          <AlertOctagon className="w-5 h-5 text-accent" />
          <h2 className="text-lg font-bold text-text-primary tracking-tight">
            6. Common Implementation Mistakes & Student Pitfalls
          </h2>
        </div>

        <div className="space-y-3">
          {content.commonMistakes.map((item, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl bg-rose-50/40 border border-rose-200/80 space-y-2 text-xs"
            >
              <div className="flex items-center gap-2 font-bold text-rose-900">
                <span className="w-5 h-5 rounded-full bg-rose-100 text-rose-700 font-mono text-[10px] flex items-center justify-center shrink-0">
                  !
                </span>
                <span>Mistake: {item.mistake}</span>
              </div>
              <p className="text-rose-800 leading-relaxed pl-7">
                <strong>Why it fails:</strong> {item.whyWrong}
              </p>
              <div className="pl-7 text-emerald-800 font-medium">
                <strong>Correct approach:</strong> {item.correction}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

