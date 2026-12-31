import React, { useState, useEffect } from 'react';
import {
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Sparkles,
  Award,
  BarChart2,
  Calendar,
  Layers,
  Flag,
  RotateCcw,
  Trash2,
  FileCheck2,
} from 'lucide-react';
import { AcademicSettings, ExamAttemptRecord, ExamPrepData } from '../../types';
import { sendAcademicTool } from '../../services/api';
import { saveExamAttempt, getAllExamAttempts, deleteExamAttempt } from '../../storage/exams';
import { ToolHeader } from '../../components/tools/ToolHeader';
import { ToolLayout } from '../../components/tools/ToolLayout';
import { ToolActionButtons } from '../../components/tools/ToolActionButtons';
import { ToolEmptyState } from '../../components/tools/ToolEmptyState';
import { ToolLoadingState } from '../../components/tools/ToolLoadingState';
import { ToolErrorState } from '../../components/tools/ToolErrorState';

interface ExamPrepPageProps {
  settings: AcademicSettings;
  onRefreshData?: () => Promise<void>;
}

export const ExamPrepPage: React.FC<ExamPrepPageProps> = ({ settings }) => {
  const [topic, setTopic] = useState('');
  const [questionCount, setQuestionCount] = useState('5');
  const [timeLimitMinutes, setTimeLimitMinutes] = useState('10');
  const [difficulty, setDifficulty] = useState<'Standard' | 'Challenging' | 'Comprehensive'>('Standard');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [examData, setExamData] = useState<ExamPrepData | null>(null);

  // Active Exam State
  const [isExamActive, setIsExamActive] = useState(false);
  const [isExamSubmitted, setIsExamSubmitted] = useState(false);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<number, number | string>>({});
  const [flaggedQuestions, setFlaggedQuestions] = useState<Set<number>>(new Set());
  const [secondsRemaining, setSecondsRemaining] = useState(0);
  const [scoreReport, setScoreReport] = useState<{ score: number; total: number; percentage: number } | null>(null);

  // History State
  const [activeTab, setActiveTab] = useState<'generator' | 'history'>('generator');
  const [pastAttempts, setPastAttempts] = useState<ExamAttemptRecord[]>([]);

  const loadPastAttempts = async () => {
    try {
      const records = await getAllExamAttempts();
      setPastAttempts(records);
    } catch (err) {
      console.error('Failed to load past attempts:', err);
    }
  };

  useEffect(() => {
    loadPastAttempts();
  }, []);

  // Timer tick
  useEffect(() => {
    if (!isExamActive || isExamSubmitted || secondsRemaining <= 0) return;
    const interval = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          handleSubmitExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isExamActive, isExamSubmitted, secondsRemaining]);

  const handleGenerateExam = async () => {
    if (!topic.trim()) return;

    setLoading(true);
    setError(null);
    setIsExamActive(false);
    setIsExamSubmitted(false);
    setUserAnswers({});
    setFlaggedQuestions(new Set());
    setScoreReport(null);

    const count = parseInt(questionCount, 10) || 5;
    const minutes = parseInt(timeLimitMinutes, 10) || 10;

    try {
      const response = await sendAcademicTool<ExamPrepData>({
        tool: 'exam_prep',
        input: {
          topic: topic.trim(),
          questionCount: count,
          timeLimitMinutes: minutes,
          difficulty,
        },
        academicLevel: settings.academicLevel,
        subject: settings.subject,
        language: settings.language,
        responseStyle: settings.responseStyle,
        thinkingMode: true,
      });

      setExamData(response.data);
      setSecondsRemaining(minutes * 60);
      setIsExamActive(true);
      setCurrentQIndex(0);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to generate mock exam.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAnswer = (qIndex: number, optionIndex: number) => {
    if (isExamSubmitted) return;
    setUserAnswers((prev) => ({ ...prev, [qIndex]: optionIndex }));
  };

  const toggleFlag = (qIndex: number) => {
    setFlaggedQuestions((prev) => {
      const next = new Set(prev);
      if (next.has(qIndex)) next.delete(qIndex);
      else next.add(qIndex);
      return next;
    });
  };

  const handleSubmitExam = async () => {
    if (!examData?.mockExam?.questions) return;
    setIsExamSubmitted(true);
    setIsExamActive(false);

    let correctCount = 0;
    const questions = examData.mockExam.questions;
    questions.forEach((q, idx) => {
      if (userAnswers[idx] === q.correctAnswerIndex) {
        correctCount += 1;
      }
    });

    const report = {
      score: correctCount,
      total: questions.length,
      percentage: Math.round((correctCount / questions.length) * 100),
    };
    setScoreReport(report);

    // Save attempt to IndexedDB
    try {
      const attemptRecord: ExamAttemptRecord = {
        id: `exam_${Date.now()}`,
        topic: examData.topic || topic,
        subject: settings.subject,
        score: correctCount,
        totalQuestions: questions.length,
        percentage: report.percentage,
        timeSpentSeconds: (parseInt(timeLimitMinutes, 10) || 10) * 60 - secondsRemaining,
        completedAt: Date.now(),
      };
      await saveExamAttempt(attemptRecord);
      await loadPastAttempts();
    } catch (err) {
      console.error('Failed to save exam attempt:', err);
    }
  };

  const handleDeleteAttempt = async (id: string) => {
    if (window.confirm('Delete this past exam record?')) {
      await deleteExamAttempt(id);
      await loadPastAttempts();
    }
  };

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const questions = examData?.mockExam?.questions || [];
  const currentQ = questions[currentQIndex];

  return (
    <ToolLayout
      activeTab={activeTab}
      onTabChange={setActiveTab}
      historyCount={pastAttempts.length}
      header={
        <ToolHeader
          title="Exam Preparation Hub"
          tagline="Timed mock exams with navigation palettes, question flagging, score reports, and high-yield study plans."
          icon={FileCheck2}
          badgeText="Exam Simulation"
          academicLevel={settings.academicLevel}
          subject={settings.subject}
        />
      }
      historySection={
        <div className="space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Past Exam Attempts</h2>
          {pastAttempts.length === 0 ? (
            <div className="text-center py-12 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
              <Award className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-600 mb-2" />
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No mock exam attempts logged</p>
              <p className="text-xs text-slate-500 mt-1">Generate a mock exam and complete it to track your performance timeline.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pastAttempts.map((attempt) => (
                <div
                  key={attempt.id}
                  className="p-5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300">
                        {attempt.subject}
                      </span>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-1.5">{attempt.topic}</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteAttempt(attempt.id)}
                      className="p-1 text-slate-400 hover:text-red-600 rounded-lg"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      Score: {attempt.score}/{attempt.totalQuestions} ({attempt.percentage}%)
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {new Date(attempt.completedAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      }
      inputSection={
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800">
            <Clock className="w-4 h-4 text-indigo-600" />
            <span>Exam Configuration</span>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Exam Subject or Syllabus Topic <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={2}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Organic Chemistry reaction mechanisms; Microeconomics market equilibrium; Operating Systems scheduling algorithms"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Number of Questions
              </label>
              <select
                value={questionCount}
                onChange={(e) => setQuestionCount(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
              >
                <option value="5">5 Questions (Quick)</option>
                <option value="10">10 Questions (Standard)</option>
                <option value="15">15 Questions (Thorough)</option>
                <option value="20">20 Questions (Full Mock)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Timer Limit
              </label>
              <select
                value={timeLimitMinutes}
                onChange={(e) => setTimeLimitMinutes(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
              >
                <option value="5">5 Minutes</option>
                <option value="10">10 Minutes</option>
                <option value="15">15 Minutes</option>
                <option value="30">30 Minutes</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Exam Rigor
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {(['Standard', 'Challenging', 'Comprehensive'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setDifficulty(lvl)}
                  className={`py-2 px-1 text-xs font-semibold rounded-xl border transition-all text-center ${
                    difficulty === lvl
                      ? 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-500 text-indigo-700 dark:text-indigo-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            disabled={loading || !topic.trim()}
            onClick={handleGenerateExam}
            className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs sm:text-sm font-semibold transition-all shadow-sm flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Assembling Mock Exam...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Launch Mock Exam</span>
              </>
            )}
          </button>
        </div>
      }
      outputSection={
        <div className="space-y-6">
          {loading && <ToolLoadingState message="Generating calibrated exam questions, distractors, and revision timelines..." />}
          {error && <ToolErrorState message={error} onRetry={handleGenerateExam} />}

          {!loading && !error && !examData && (
            <ToolEmptyState
              title="Ready for Exam Simulation"
              description="Configure your topic, question count, and timer limit. Academic Hub AI will generate realistic exam questions with an interactive palette, timer, and detailed score report."
              icon={FileCheck2}
            />
          )}

          {!loading && !error && examData && (
            <div className="space-y-6">
              {/* Exam Active Bar */}
              <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {examData.mockExam?.title || examData.topic}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Question {currentQIndex + 1} of {questions.length} • {Object.keys(userAnswers).length} answered
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  {!isExamSubmitted && (
                    <div className={`px-3 py-1.5 rounded-xl border text-xs font-mono font-bold flex items-center gap-1.5 ${
                      secondsRemaining < 120
                        ? 'bg-rose-50 dark:bg-rose-950/50 border-rose-400 text-rose-600 animate-pulse'
                        : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200'
                    }`}>
                      <Clock className="w-3.5 h-3.5" />
                      <span>{formatTimer(secondsRemaining)}</span>
                    </div>
                  )}

                  {!isExamSubmitted ? (
                    <button
                      type="button"
                      onClick={handleSubmitExam}
                      className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm"
                    >
                      Submit Exam
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleGenerateExam}
                      className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 flex items-center gap-1.5"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Retake
                    </button>
                  )}
                </div>
              </div>

              {/* Navigation Palette */}
              <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
                  <span>Question Palette:</span>
                  <div className="flex items-center gap-3 text-[11px]">
                    <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-indigo-600" /> Answered</span>
                    <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500" /> Flagged</span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {questions.map((_, i) => {
                    const isAns = userAnswers[i] !== undefined;
                    const isCur = currentQIndex === i;
                    const isFlag = flaggedQuestions.has(i);

                    let bg = 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300';
                    if (isExamSubmitted) {
                      const isCorrect = userAnswers[i] === questions[i].correctAnswerIndex;
                      bg = isCorrect
                        ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                        : 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300';
                    } else if (isAns) {
                      bg = 'bg-indigo-600 text-white';
                    }

                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setCurrentQIndex(i)}
                        className={`w-8 h-8 rounded-lg text-xs font-bold transition-all relative ${bg} ${
                          isCur ? 'ring-2 ring-indigo-500 ring-offset-2 dark:ring-offset-slate-900' : ''
                        }`}
                      >
                        {i + 1}
                        {isFlag && !isExamSubmitted && (
                          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-500" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Score Report Header when Submitted */}
              {isExamSubmitted && scoreReport && (
                <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm text-center space-y-3">
                  <div className="w-14 h-14 rounded-full bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 mx-auto flex items-center justify-center">
                    <Award className="w-7 h-7" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                    Score: {scoreReport.score} / {scoreReport.total} ({scoreReport.percentage}%)
                  </h3>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    {scoreReport.percentage >= 80
                      ? 'Outstanding grasp of the material! Review any flagged questions below.'
                      : scoreReport.percentage >= 60
                      ? 'Solid foundation, but consider targeted revision on weaker sub-topics.'
                      : 'More revision recommended. Review the detailed step-by-step explanations below.'}
                  </p>
                </div>
              )}

              {/* Current Question Display */}
              {currentQ && (
                <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[11px] font-bold text-slate-600 dark:text-slate-400">
                      Topic: {currentQ.topicTag || 'General'}
                    </span>
                    {!isExamSubmitted && (
                      <button
                        type="button"
                        onClick={() => toggleFlag(currentQIndex)}
                        className={`text-xs font-semibold flex items-center gap-1 ${
                          flaggedQuestions.has(currentQIndex)
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-slate-400 hover:text-slate-600'
                        }`}
                      >
                        <Flag className="w-3.5 h-3.5" />
                        <span>{flaggedQuestions.has(currentQIndex) ? 'Flagged' : 'Flag for Review'}</span>
                      </button>
                    )}
                  </div>

                  <p className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white leading-relaxed">
                    {currentQIndex + 1}. {currentQ.question}
                  </p>

                  {/* Options */}
                  <div className="space-y-2.5">
                    {currentQ.options?.map((opt, optIdx) => {
                      const isSelected = userAnswers[currentQIndex] === optIdx;
                      const isCorrect = optIdx === currentQ.correctAnswerIndex;

                      let btnStyle = 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800';
                      if (isExamSubmitted) {
                        if (isCorrect) {
                          btnStyle = 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-900 dark:text-emerald-200 font-semibold';
                        } else if (isSelected) {
                          btnStyle = 'bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-900 dark:text-rose-200';
                        }
                      } else if (isSelected) {
                        btnStyle = 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-500 text-indigo-700 dark:text-indigo-300 font-semibold';
                      }

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          disabled={isExamSubmitted}
                          onClick={() => handleSelectAnswer(currentQIndex, optIdx)}
                          className={`w-full text-left p-3.5 rounded-xl border text-xs sm:text-sm transition-all flex items-center justify-between ${btnStyle}`}
                        >
                          <div className="flex items-center gap-3">
                            <span className="w-5 h-5 rounded-full border border-current text-[10px] font-bold flex items-center justify-center shrink-0">
                              {String.fromCharCode(65 + optIdx)}
                            </span>
                            <span>{opt}</span>
                          </div>
                          {isExamSubmitted && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                          {isExamSubmitted && isSelected && !isCorrect && <XCircle className="w-4 h-4 text-rose-600" />}
                        </button>
                      );
                    })}
                  </div>

                  {/* Explanation when submitted */}
                  {isExamSubmitted && (
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-xs space-y-1">
                      <span className="font-bold text-slate-800 dark:text-slate-200 block">
                        Detailed Explanation:
                      </span>
                      <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                        {currentQ.explanation}
                      </p>
                    </div>
                  )}

                  {/* Next / Prev Controls */}
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <button
                      type="button"
                      disabled={currentQIndex === 0}
                      onClick={() => setCurrentQIndex((prev) => prev - 1)}
                      className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 disabled:opacity-40"
                    >
                      ← Previous
                    </button>
                    <button
                      type="button"
                      disabled={currentQIndex === questions.length - 1}
                      onClick={() => setCurrentQIndex((prev) => prev + 1)}
                      className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold disabled:opacity-40"
                    >
                      Next →
                    </button>
                  </div>
                </div>
              )}

              {/* Study Plan Timeline */}
              {examData.studyPlan && examData.studyPlan.length > 0 && (
                <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Recommended Countdown Revision Schedule</span>
                  </div>
                  <div className="space-y-2">
                    {examData.studyPlan.map((plan, i) => (
                      <div
                        key={i}
                        className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                      >
                        <div>
                          <span className="font-bold text-slate-900 dark:text-white">{plan.day}: {plan.topic}</span>
                          <p className="text-slate-500 mt-0.5">{plan.focus}</p>
                        </div>
                        <span className="px-2 py-0.5 rounded-md bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-semibold self-start sm:self-auto">
                          {plan.targetHours}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      }
    />
  );
};
