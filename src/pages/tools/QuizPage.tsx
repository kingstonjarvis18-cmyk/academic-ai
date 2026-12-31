import React, { useState, useEffect } from 'react';
import {
  Award,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Clock,
  Check,
  AlertCircle,
  Calendar,
  Layers,
} from 'lucide-react';
import { AcademicSettings, MCQSet, QuizAttempt, MCQQuestion } from '../../types';
import { sendAcademicTool } from '../../services/api';
import { saveQuizAttempt, getAllQuizAttempts } from '../../storage/quiz';
import { ToolHeader } from '../../components/tools/ToolHeader';
import { ToolEmptyState } from '../../components/tools/ToolEmptyState';
import { ToolLoadingState } from '../../components/tools/ToolLoadingState';
import { ToolErrorState } from '../../components/tools/ToolErrorState';

interface QuizPageProps {
  settings: AcademicSettings;
  initialSet?: MCQSet | null;
  onRefreshData?: () => Promise<void>;
}

export const QuizPage: React.FC<QuizPageProps> = ({
  settings,
  initialSet,
  onRefreshData,
}) => {
  // Setup state
  const [topic, setTopic] = useState('');
  const [questionCount, setQuestionCount] = useState<number>(5);
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard' | 'Mixed'>('Medium');
  const [timerEnabled, setTimerEnabled] = useState(true);

  // Active quiz state
  const [quizSet, setQuizSet] = useState<MCQSet | null>(initialSet || null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<number, number>>({});
  const [isCompleted, setIsCompleted] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);

  // Loading & history
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pastAttempts, setPastAttempts] = useState<QuizAttempt[]>([]);
  const [viewTab, setViewTab] = useState<'quiz' | 'attempts'>('quiz');

  // Sync initialSet if passed from MCQ page
  useEffect(() => {
    if (initialSet) {
      setQuizSet(initialSet);
      setUserAnswers({});
      setIsCompleted(false);
      setCurrentIdx(0);
      setElapsedSeconds(0);
      setTimerRunning(true);
    }
  }, [initialSet]);

  const loadAttempts = async () => {
    try {
      const list = await getAllQuizAttempts();
      setPastAttempts(list);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadAttempts();
  }, []);

  // Timer effect
  useEffect(() => {
    let interval: any = null;
    if (timerRunning && !isCompleted) {
      interval = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timerRunning, isCompleted]);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleStartNewQuiz = async () => {
    if (!topic.trim()) return;

    setLoading(true);
    setError(null);
    setUserAnswers({});
    setIsCompleted(false);
    setCurrentIdx(0);
    setElapsedSeconds(0);

    try {
      const response = await sendAcademicTool<{ title: string; questions: MCQQuestion[] }>({
        tool: 'quiz',
        input: {
          topic: topic.trim(),
          difficulty,
          questionCount,
        },
        academicLevel: settings.academicLevel,
        subject: settings.subject,
        language: settings.language,
        responseStyle: settings.responseStyle,
        thinkingMode: settings.highThinkingEnabled,
      });

      const newSet: MCQSet = {
        id: `quiz_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        title: response.data.title || `${settings.subject} Interactive Quiz: ${topic.trim()}`,
        topic: topic.trim(),
        subject: settings.subject,
        academicLevel: settings.academicLevel,
        difficulty,
        questions: response.data.questions || [],
        createdAt: Date.now(),
      };

      setQuizSet(newSet);
      setTimerRunning(true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to generate quiz.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectOption = (optionIndex: number) => {
    if (isCompleted) return;
    setUserAnswers((prev) => ({
      ...prev,
      [currentIdx]: optionIndex,
    }));
  };

  const handleSubmitQuiz = async () => {
    if (!quizSet) return;

    const answeredCount = Object.keys(userAnswers).length;
    const total = quizSet.questions.length;

    if (answeredCount < total) {
      const proceed = window.confirm(
        `You have only answered ${answeredCount} of ${total} questions. Are you sure you want to submit?`
      );
      if (!proceed) return;
    }

    setTimerRunning(false);
    setIsCompleted(true);

    // Calculate score
    let score = 0;
    quizSet.questions.forEach((q, idx) => {
      if (userAnswers[idx] === q.correctAnswer) {
        score++;
      }
    });

    const attempt: QuizAttempt = {
      id: `attempt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      quizId: quizSet.id,
      quizTitle: quizSet.title,
      subject: quizSet.subject,
      academicLevel: quizSet.academicLevel,
      score,
      totalQuestions: total,
      timeSpentSeconds: elapsedSeconds,
      userAnswers,
      createdAt: Date.now(),
    };

    try {
      await saveQuizAttempt(attempt);
      await loadAttempts();
      if (onRefreshData) await onRefreshData();
    } catch {
      // ignore
    }
  };

  const handleRetake = () => {
    setUserAnswers({});
    setIsCompleted(false);
    setCurrentIdx(0);
    setElapsedSeconds(0);
    setTimerRunning(true);
  };

  const calculateFinalScore = () => {
    if (!quizSet) return { score: 0, total: 0, percentage: 0 };
    let score = 0;
    quizSet.questions.forEach((q, idx) => {
      if (userAnswers[idx] === q.correctAnswer) {
        score++;
      }
    });
    const total = quizSet.questions.length;
    const percentage = Math.round((score / total) * 100);
    return { score, total, percentage };
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-6">
      <ToolHeader
        icon={Award}
        title="Interactive Exam Quiz"
        description="Step-by-step active recall testing with instant grading, timing analysis, and detailed answer explanations."
        badge={`${settings.academicLevel} • ${settings.subject}`}
      >
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setViewTab('quiz')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              viewTab === 'quiz'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            Active Test
          </button>
          <button
            type="button"
            onClick={() => {
              setViewTab('attempts');
              loadAttempts();
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              viewTab === 'attempts'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            Past Attempts ({pastAttempts.length})
          </button>
        </div>
      </ToolHeader>

      {viewTab === 'attempts' ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5 shadow-xs">
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Quiz History & Performance
          </h3>
          {pastAttempts.length === 0 ? (
            <div className="py-12 text-center text-slate-500 text-sm">
              No quiz attempts recorded yet. Start a quiz to track your progress!
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pastAttempts.map((att) => {
                const pct = Math.round((att.score / att.totalQuestions) * 100);
                return (
                  <div
                    key={att.id}
                    className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded-md border border-indigo-100 dark:border-indigo-900">
                        {att.subject}
                      </span>
                      <span className="text-xs text-slate-400 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(att.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {att.quizTitle}
                    </h4>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 dark:border-slate-700/60">
                      <div className="flex items-center gap-3">
                        <span className={`text-lg font-bold ${pct >= 70 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
                          {pct}%
                        </span>
                        <span className="text-xs text-slate-500">
                          ({att.score}/{att.totalQuestions} correct)
                        </span>
                      </div>
                      <span className="text-xs text-slate-500 flex items-center gap-1 font-mono">
                        <Clock className="w-3.5 h-3.5" />
                        {formatTime(att.timeSpentSeconds)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <>
          {error && <ToolErrorState error={error} onRetry={handleStartNewQuiz} />}

          {loading && (
            <ToolLoadingState
              toolName="AI Quiz Engine"
              stepDescription="Generating examination questions, checking options validity, and setting up interactive exam room..."
              thinkingMode={settings.highThinkingEnabled}
            />
          )}

          {/* Quiz Setup if not active */}
          {!loading && !quizSet && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 max-w-2xl mx-auto space-y-6 shadow-xs">
              <div className="space-y-1.5">
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  Configure Your Quiz
                </h3>
                <p className="text-xs sm:text-sm text-slate-500">
                  Choose your test topic and parameters to begin a timed interactive practice session.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 block mb-1.5">
                    Test Topic
                  </label>
                  <input
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="e.g. Mendelian Genetics, Kinematics, World History 1914-1945, Organic Reactions..."
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                      Difficulty
                    </label>
                    <select
                      value={difficulty}
                      onChange={(e) => setDifficulty(e.target.value as any)}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500"
                    >
                      <option value="Easy">Easy</option>
                      <option value="Medium">Medium</option>
                      <option value="Hard">Hard</option>
                      <option value="Mixed">Mixed</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                      Questions Count
                    </label>
                    <select
                      value={questionCount}
                      onChange={(e) => setQuestionCount(Number(e.target.value))}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500"
                    >
                      <option value={5}>5 Questions</option>
                      <option value={10}>10 Questions</option>
                      <option value={15}>15 Questions</option>
                    </select>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleStartNewQuiz}
                    disabled={loading || !topic.trim()}
                    className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs transition-colors disabled:opacity-50"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Begin Interactive Quiz</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Active Quiz In Progress */}
          {!loading && quizSet && !isCompleted && (
            <div className="space-y-6">
              {/* Quiz Header Bar */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 flex items-center justify-between shadow-xs">
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                    {quizSet.title}
                  </h3>
                  <span className="text-xs text-slate-500">
                    Question {currentIdx + 1} of {quizSet.questions.length}
                  </span>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-mono font-semibold">
                    <Clock className="w-3.5 h-3.5 text-indigo-500" />
                    <span>{formatTime(elapsedSeconds)}</span>
                  </div>

                  <button
                    type="button"
                    onClick={handleSubmitQuiz}
                    className="px-4 py-1.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs transition-colors"
                  >
                    Submit Quiz
                  </button>
                </div>
              </div>

              {/* Question Pills Navigation */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {quizSet.questions.map((q, idx) => {
                  const isAnswered = userAnswers[idx] !== undefined;
                  const isCurrent = idx === currentIdx;

                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setCurrentIdx(idx)}
                      className={`w-9 h-9 rounded-xl text-xs font-bold shrink-0 transition-all border ${
                        isCurrent
                          ? 'border-indigo-600 bg-indigo-600 text-white shadow-xs'
                          : isAnswered
                          ? 'border-indigo-300 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 hover:border-slate-300'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              {/* Active Question Box */}
              {quizSet.questions[currentIdx] && (
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xs">
                  <div className="flex items-start gap-3">
                    <span className="w-7 h-7 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-900 text-indigo-600 dark:text-indigo-400 text-sm font-bold flex items-center justify-center shrink-0">
                      {currentIdx + 1}
                    </span>
                    <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 leading-snug">
                      {quizSet.questions[currentIdx].question}
                    </h2>
                  </div>

                  {/* Options */}
                  <div className="space-y-3 pt-2">
                    {quizSet.questions[currentIdx].options.map((option, optIdx) => {
                      const isSelected = userAnswers[currentIdx] === optIdx;
                      const letter = String.fromCharCode(65 + optIdx);

                      return (
                        <div
                          key={optIdx}
                          onClick={() => handleSelectOption(optIdx)}
                          className={`p-4 rounded-xl border text-sm flex items-start gap-3 cursor-pointer transition-all ${
                            isSelected
                              ? 'bg-indigo-50/80 dark:bg-indigo-950/50 border-indigo-500 text-indigo-950 dark:text-indigo-100 font-medium shadow-xs'
                              : 'bg-slate-50/50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:border-indigo-300 dark:hover:border-indigo-700'
                          }`}
                        >
                          <span
                            className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 transition-colors ${
                              isSelected
                                ? 'bg-indigo-600 text-white'
                                : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            {letter}
                          </span>
                          <span className="mt-0.5 leading-relaxed">{option}</span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Footer Navigation Buttons */}
                  <div className="flex items-center justify-between pt-6 border-t border-slate-100 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => setCurrentIdx((prev) => Math.max(0, prev - 1))}
                      disabled={currentIdx === 0}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition-colors disabled:opacity-40"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Previous</span>
                    </button>

                    {currentIdx < quizSet.questions.length - 1 ? (
                      <button
                        type="button"
                        onClick={() => setCurrentIdx((prev) => prev + 1)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs transition-colors"
                      >
                        <span>Next Question</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleSubmitQuiz}
                        className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors"
                      >
                        <Check className="w-4 h-4" />
                        <span>Submit Final Test</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Quiz Results Screen */}
          {!loading && quizSet && isCompleted && (
            <div className="space-y-6">
              {/* Score Summary Card */}
              {(() => {
                const { score, total, percentage } = calculateFinalScore();
                const passed = percentage >= 65;

                return (
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 text-center space-y-4 shadow-xs">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-900 text-indigo-600 dark:text-indigo-400">
                      <Award className="w-8 h-8" />
                    </div>

                    <div>
                      <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                        Quiz Completed!
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-500 mt-1">
                        {quizSet.title}
                      </p>
                    </div>

                    <div className="flex items-center justify-center gap-6 py-4">
                      <div>
                        <span className={`text-4xl font-extrabold ${passed ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
                          {percentage}%
                        </span>
                        <span className="block text-xs text-slate-500 mt-0.5">
                          Score Percentage
                        </span>
                      </div>

                      <div className="h-10 w-px bg-slate-200 dark:bg-slate-800" />

                      <div>
                        <span className="text-4xl font-extrabold text-slate-900 dark:text-slate-100">
                          {score}/{total}
                        </span>
                        <span className="block text-xs text-slate-500 mt-0.5">
                          Correct Answers
                        </span>
                      </div>

                      <div className="h-10 w-px bg-slate-200 dark:bg-slate-800" />

                      <div>
                        <span className="text-4xl font-extrabold text-slate-900 dark:text-slate-100 font-mono">
                          {formatTime(elapsedSeconds)}
                        </span>
                        <span className="block text-xs text-slate-500 mt-0.5">
                          Time Spent
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={handleRetake}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs transition-colors"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Retake Quiz</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setQuizSet(null);
                          setTopic('');
                        }}
                        className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition-colors"
                      >
                        Create New Quiz
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* Review All Questions */}
              <div className="space-y-4">
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  Detailed Answer Review
                </h3>

                {quizSet.questions.map((q, idx) => {
                  const userAns = userAnswers[idx];
                  const isCorrect = userAns === q.correctAnswer;

                  return (
                    <div
                      key={q.id || idx}
                      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 shadow-xs"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-2.5">
                          <span className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold flex items-center justify-center shrink-0">
                            {idx + 1}
                          </span>
                          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                            {q.question}
                          </p>
                        </div>

                        <div className="shrink-0 flex items-center gap-1 text-xs font-semibold">
                          {isCorrect ? (
                            <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                              <CheckCircle2 className="w-4 h-4" /> Correct
                            </span>
                          ) : (
                            <span className="text-rose-600 dark:text-rose-400 flex items-center gap-1">
                              <XCircle className="w-4 h-4" /> Incorrect
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pl-8">
                        {q.options.map((opt, oIdx) => {
                          const isOptionCorrect = oIdx === q.correctAnswer;
                          const isOptionUser = oIdx === userAns;

                          let style = 'bg-slate-50/50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300';
                          if (isOptionCorrect) {
                            style = 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-100 font-semibold';
                          } else if (isOptionUser && !isCorrect) {
                            style = 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-100 font-semibold';
                          }

                          return (
                            <div
                              key={oIdx}
                              className={`p-3 rounded-xl border text-xs flex items-start gap-2.5 ${style}`}
                            >
                              <span className="w-5 h-5 rounded-md bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 flex items-center justify-center text-xs font-bold shrink-0">
                                {String.fromCharCode(65 + oIdx)}
                              </span>
                              <span>{opt}</span>
                            </div>
                          );
                        })}
                      </div>

                      {q.explanation && (
                        <div className="ml-8 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300">
                          <span className="font-bold block text-slate-900 dark:text-slate-100 mb-0.5">
                            Explanation:
                          </span>
                          <p>{q.explanation}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
