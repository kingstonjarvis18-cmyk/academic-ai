import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  RotateCcw,
  Layers,
  GraduationCap,
  Award,
  BookOpen,
  ArrowRight,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { NavView, StudyAnalyticsData } from '../../types';
import { computeStudyAnalytics } from '../../storage/analytics';
import { ToolHeader } from '../../components/tools/ToolHeader';

interface StudyAnalyticsPageProps {
  onNavigate: (view: NavView) => void;
}

export const StudyAnalyticsPage: React.FC<StudyAnalyticsPageProps> = ({ onNavigate }) => {
  const [data, setData] = useState<StudyAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  const loadStats = async () => {
    setLoading(true);
    try {
      const stats = await computeStudyAnalytics();
      setData(stats);
    } catch (err) {
      console.error('Failed to compute study analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400">
              <BarChart3 className="w-5 h-5" />
            </span>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              Study Analytics & Weak Topic Detection
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Privacy-first insights calculated 100% locally from your quiz attempts, flashcards, exams, and tutor sessions.
          </p>
        </div>

        <button
          type="button"
          onClick={loadStats}
          className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 self-start sm:self-auto transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Refresh Metrics</span>
        </button>
      </div>

      {loading && (
        <div className="py-20 text-center space-y-3">
          <div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-500 font-medium">Aggregating local performance records...</p>
        </div>
      )}

      {!loading && data && (
        <div className="space-y-8">
          {/* Top Metric Cards Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Overall Accuracy</span>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                  {data.overallAccuracyRate}%
                </span>
                <span className="text-xs text-slate-400 font-medium">across all tests</span>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Questions Answered</span>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                  {data.totalQuestionsAttempted}
                </span>
                <span className="text-xs text-slate-400 font-medium">attempts</span>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Flashcard Mastery</span>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                  {data.flashcardRetentionRate}%
                </span>
                <span className="text-xs text-slate-400 font-medium">({data.flashcardsReviewed} reviewed)</span>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Active Study Streak</span>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-extrabold text-indigo-600 dark:text-indigo-400">
                  {data.studyStreakDays}
                </span>
                <span className="text-xs text-slate-400 font-medium">days active</span>
              </div>
            </div>
          </div>

          {/* Weak Topic Detection Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-500" />
                <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                  Weak Topic Detection Engine
                </h2>
              </div>
              <span className="text-xs text-slate-400 font-medium">Threshold: &lt;60% Accuracy</span>
            </div>

            {data.weakTopics.length === 0 ? (
              <div className="p-6 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30 flex items-center gap-3">
                <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <div>
                  <h4 className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
                    No Critical Weak Areas Detected
                  </h4>
                  <p className="text-xs text-emerald-800 dark:text-emerald-300 mt-0.5">
                    Great work! All your completed topics maintain satisfactory comprehension (&gt;60%). Keep practicing quizzes and exams to continue tracking.
                  </p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {data.weakTopics.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300">
                          {item.subject}
                        </span>
                        <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white mt-1.5">
                          {item.topic}
                        </h3>
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-extrabold text-rose-600 dark:text-rose-400">
                          {item.accuracy ?? item.percentage}%
                        </span>
                        <p className="text-[10px] text-slate-400">accuracy</p>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
                      <span className="font-semibold text-slate-800 dark:text-slate-200 block mb-0.5">
                        Performance Evidence:
                      </span>
                      {item.evidence || item.evidenceMessage}
                    </div>

                    {/* Action buttons to improve */}
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onNavigate('teach-me')}
                        className="px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 text-xs font-semibold flex items-center gap-1 transition-colors"
                      >
                        <GraduationCap className="w-3.5 h-3.5" />
                        <span>Teach Me This</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigate('quiz')}
                        className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 text-xs font-semibold flex items-center gap-1 transition-colors"
                      >
                        <Zap className="w-3.5 h-3.5" />
                        <span>Focused Quiz</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigate('flashcards')}
                        className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 text-xs font-semibold flex items-center gap-1 transition-colors"
                      >
                        <Layers className="w-3.5 h-3.5" />
                        <span>Flashcards</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Strong Topics & Study Recommendations */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Strong Topics */}
            <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Strong Mastery Areas (&ge;75% Accuracy)</span>
              </div>

              {data.strongTopics.length === 0 ? (
                <p className="text-xs text-slate-400 py-4">
                  Complete more quizzes and exams to highlight your highest-scoring subjects.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {data.strongTopics.map((st, i) => {
                    const isStr = typeof st === 'string';
                    const topicTitle = isStr ? st : st.topic;
                    const subInfo = isStr ? 'Verified Performance' : `${st.subject || 'General'} • ${st.totalQuestions || 0} questions`;
                    const accValue = isStr ? '' : `${st.accuracy}%`;

                    return (
                      <div
                        key={i}
                        className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs"
                      >
                        <div>
                          <span className="font-bold text-slate-900 dark:text-white">{topicTitle}</span>
                          <p className="text-slate-400 text-[11px]">{subInfo}</p>
                        </div>
                        {accValue && (
                          <span className="px-2.5 py-1 rounded-md bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-bold">
                            {accValue}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Targeted Recommendations */}
            <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                <span>Personalized Study Guidance</span>
              </div>

              <div className="space-y-3">
                {data.recommendations.map((rec, i) => {
                  const target = (rec.targetTool || rec.targetView) as NavView;
                  return (
                    <div
                      key={i}
                      className="p-3.5 rounded-xl bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/30 space-y-1 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-indigo-900 dark:text-indigo-200">
                          {rec.title}
                        </span>
                        <span className="px-1.5 py-0.5 text-[10px] font-bold rounded bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300">
                          {rec.priority || 'High'} Priority
                        </span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                        {rec.description || rec.reason}
                      </p>
                      {target && (
                        <button
                          type="button"
                          onClick={() => onNavigate(target)}
                          className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1 pt-1"
                        >
                          {rec.actionLabel || 'Open recommended tool'} <ArrowRight className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
