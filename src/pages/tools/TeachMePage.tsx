import React, { useState, useEffect } from 'react';
import {
  GraduationCap,
  Sparkles,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Lightbulb,
  ArrowRight,
  RotateCcw,
  Bookmark,
  Check,
  Award,
  Layers,
  Clock,
  Trash2,
} from 'lucide-react';
import { AcademicSettings, TeachMeLessonData, TeachSessionRecord } from '../../types';
import { sendAcademicTool } from '../../services/api';
import { saveTeachSession, getAllTeachSessions, deleteTeachSession } from '../../storage/teaching';
import { ToolHeader } from '../../components/tools/ToolHeader';
import { ToolLayout } from '../../components/tools/ToolLayout';
import { ToolActionButtons } from '../../components/tools/ToolActionButtons';
import { ToolEmptyState } from '../../components/tools/ToolEmptyState';
import { ToolLoadingState } from '../../components/tools/ToolLoadingState';
import { ToolErrorState } from '../../components/tools/ToolErrorState';

interface TeachMePageProps {
  settings: AcademicSettings;
  onRefreshData?: () => Promise<void>;
}

export const TeachMePage: React.FC<TeachMePageProps> = ({ settings }) => {
  const [topic, setTopic] = useState('');
  const [priorKnowledge, setPriorKnowledge] = useState<'Complete Beginner' | 'Some Knowledge' | 'Need Review' | 'Advanced Review'>('Complete Beginner');
  const [tutoringStyle, setTutoringStyle] = useState<'Socratic' | 'Direct & Clear' | 'Analogy-Heavy' | 'Visual & Conceptual'>('Analogy-Heavy');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lesson, setLesson] = useState<TeachMeLessonData | null>(null);

  // Active step interactive state
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [textAnswer, setTextAnswer] = useState('');
  const [hasAnswered, setHasAnswered] = useState(false);
  const [isAnswerCorrect, setIsAnswerCorrect] = useState(false);
  const [userScore, setUserScore] = useState(0);
  const [isSaved, setIsSaved] = useState(false);

  // History state
  const [activeTab, setActiveTab] = useState<'generator' | 'history'>('generator');
  const [savedSessions, setSavedSessions] = useState<TeachSessionRecord[]>([]);

  const loadSaved = async () => {
    try {
      const records = await getAllTeachSessions();
      setSavedSessions(records);
    } catch (err) {
      console.error('Failed to load teach sessions:', err);
    }
  };

  useEffect(() => {
    loadSaved();
  }, []);

  const handleStartLesson = async () => {
    if (!topic.trim()) return;

    setLoading(true);
    setError(null);
    setCurrentStepIndex(0);
    setSelectedOption(null);
    setTextAnswer('');
    setHasAnswered(false);
    setUserScore(0);
    setIsSaved(false);

    try {
      const response = await sendAcademicTool<TeachMeLessonData>({
        tool: 'teach_me',
        input: {
          topic: topic.trim(),
          priorKnowledge,
          tutoringStyle,
        },
        academicLevel: settings.academicLevel,
        subject: settings.subject,
        language: settings.language,
        responseStyle: settings.responseStyle,
        thinkingMode: true,
      });

      setLesson(response.data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to launch tutoring session.');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckAnswer = () => {
    if (!lesson?.steps?.[currentStepIndex]) return;
    const currentCheck = lesson.steps[currentStepIndex].checkQuestion;
    let correct = false;

    if (currentCheck.type === 'mcq' && typeof currentCheck.correctIndex === 'number') {
      correct = selectedOption === currentCheck.correctIndex;
    } else {
      // For short answer, verify not empty
      correct = textAnswer.trim().length > 3;
    }

    setHasAnswered(true);
    setIsAnswerCorrect(correct);
    if (correct) {
      setUserScore((prev) => prev + 1);
    }
  };

  const handleNextStep = () => {
    if (!lesson?.steps) return;
    if (currentStepIndex < lesson.steps.length) {
      setCurrentStepIndex((prev) => prev + 1);
      setSelectedOption(null);
      setTextAnswer('');
      setHasAnswered(false);
      setIsAnswerCorrect(false);
    }
  };

  const handleSaveSession = async () => {
    if (!lesson) return;
    try {
      const record: TeachSessionRecord = {
        id: `teach_${Date.now()}`,
        title: lesson.topic || topic,
        topic: topic.trim(),
        subject: settings.subject,
        lesson,
        currentStep: currentStepIndex,
        totalSteps: lesson.steps?.length || 0,
        score: userScore,
        completed: currentStepIndex >= (lesson.steps?.length || 0),
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      await saveTeachSession(record);
      setIsSaved(true);
      await loadSaved();
    } catch (err) {
      console.error('Failed to save teach session:', err);
    }
  };

  const handleDeleteSession = async (id: string) => {
    if (window.confirm('Delete this tutor session?')) {
      await deleteTeachSession(id);
      await loadSaved();
    }
  };

  const currentStep = lesson?.steps?.[currentStepIndex];
  const totalSteps = lesson?.steps?.length || 0;
  const isCompleted = lesson && currentStepIndex >= totalSteps;

  return (
    <ToolLayout
      activeTab={activeTab}
      onTabChange={setActiveTab}
      historyCount={savedSessions.length}
      header={
        <ToolHeader
          title="Teach Me (AI Tutor)"
          tagline="Step-by-step Socratic teaching with analogies, interactive knowledge checks, and guided explanations."
          icon={GraduationCap}
          badgeText="Intelligent Tutoring"
          academicLevel={settings.academicLevel}
          subject={settings.subject}
        />
      }
      historySection={
        <div className="space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Saved Tutoring Sessions</h2>
          {savedSessions.length === 0 ? (
            <div className="text-center py-12 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
              <GraduationCap className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-600 mb-2" />
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No tutoring sessions saved yet</p>
              <p className="text-xs text-slate-500 mt-1">Start an interactive tutoring lesson and save your progress locally.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {savedSessions.map((rec) => (
                <div
                  key={rec.id}
                  className="p-5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-sm transition-all"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300">
                        {rec.subject}
                      </span>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-1.5">{rec.title}</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteSession(rec.id)}
                      className="text-slate-400 hover:text-red-600 p-1 rounded-lg"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 line-clamp-2">
                    {rec.lesson?.overview}
                  </p>
                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400">
                      Score: {rec.score}/{rec.totalSteps} steps completed
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        if (rec.lesson) {
                          setLesson(rec.lesson);
                          setTopic(rec.topic);
                          setCurrentStepIndex(0);
                          setActiveTab('generator');
                        }
                      }}
                      className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      Resume Lesson →
                    </button>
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
            <GraduationCap className="w-4 h-4 text-indigo-600" />
            <span>Lesson Setup</span>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Concept or Topic to Learn <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={2}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Dynamic Programming and Memoization; Photosynthesis light-dependent reactions; Fourier Transform"
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all resize-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Your Current Knowledge Level
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {(['Complete Beginner', 'Some Knowledge', 'Need Review', 'Advanced Review'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setPriorKnowledge(lvl)}
                  className={`py-2 px-2 text-xs font-semibold rounded-xl border transition-all text-center ${
                    priorKnowledge === lvl
                      ? 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-500 text-indigo-700 dark:text-indigo-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Preferred Tutoring Pedagogy
            </label>
            <select
              value={tutoringStyle}
              onChange={(e) => setTutoringStyle(e.target.value as any)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
            >
              <option value="Analogy-Heavy">Analogy-Heavy (Relatable metaphors)</option>
              <option value="Socratic">Socratic (Guiding questions & reflection)</option>
              <option value="Direct & Clear">Direct & Clear (Academic precision)</option>
              <option value="Visual & Conceptual">Visual & Conceptual (Spatial & mental models)</option>
            </select>
          </div>

          <button
            type="button"
            disabled={loading || !topic.trim()}
            onClick={handleStartLesson}
            className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs sm:text-sm font-semibold transition-all shadow-sm flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Preparing Tutoring Session...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Begin Interactive Lesson</span>
              </>
            )}
          </button>
        </div>
      }
      outputSection={
        <div className="space-y-6">
          {loading && <ToolLoadingState message="Constructing step-by-step curriculum, intuitive analogies, and comprehension checks..." />}
          {error && <ToolErrorState message={error} onRetry={handleStartLesson} />}

          {!loading && !error && !lesson && (
            <ToolEmptyState
              title="Welcome to Intelligent Tutoring"
              description="Enter any complex topic you find challenging. Your AI Tutor will decompose it into clear micro-steps, explain using intuitive real-world analogies, and test your understanding before advancing."
              icon={GraduationCap}
            />
          )}

          {!loading && !error && lesson && (
            <div className="space-y-6">
              {/* Progress & Session Bar */}
              <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {lesson.topic}
                    </h3>
                    <p className="text-xs text-slate-500">
                      Step {isCompleted ? totalSteps : currentStepIndex + 1} of {totalSteps} • Score: {userScore} / {totalSteps}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleSaveSession}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                        isSaved
                          ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-indigo-50'
                      }`}
                    >
                      {isSaved ? <Check className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                      <span>{isSaved ? 'Session Saved' : 'Save Session'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleStartLesson}
                      className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
                      title="Restart lesson"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-600 transition-all duration-300"
                    style={{ width: `${Math.min(100, ((currentStepIndex) / totalSteps) * 100)}%` }}
                  />
                </div>
              </div>

              {/* Active Step Content */}
              {!isCompleted && currentStep && (
                <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-bold flex items-center justify-center">
                      {currentStep.stepNumber}
                    </span>
                    <h4 className="text-base font-bold text-slate-900 dark:text-white">
                      {currentStep.title}
                    </h4>
                  </div>

                  {/* Core Explanation */}
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {currentStep.explanation}
                  </p>

                  {/* Metaphor / Analogy Card */}
                  <div className="p-4 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-900/30 flex items-start gap-3">
                    <Lightbulb className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                    <div className="text-xs space-y-1">
                      <span className="font-bold text-amber-900 dark:text-amber-200 uppercase tracking-wider text-[10px]">
                        Conceptual Metaphor
                      </span>
                      <p className="text-amber-800 dark:text-amber-300 leading-relaxed">
                        {currentStep.analogy}
                      </p>
                    </div>
                  </div>

                  {/* Knowledge Check Question */}
                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                      <HelpCircle className="w-4 h-4" />
                      <span>Check Your Understanding</span>
                    </div>

                    <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                      {currentStep.checkQuestion?.question}
                    </p>

                    {/* MCQ Options */}
                    {currentStep.checkQuestion?.type === 'mcq' && currentStep.checkQuestion?.options && (
                      <div className="space-y-2">
                        {currentStep.checkQuestion.options.map((opt, optIdx) => {
                          const isSelected = selectedOption === optIdx;
                          const isCorrectOpt = optIdx === currentStep.checkQuestion?.correctIndex;

                          let btnClasses = 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800';
                          if (hasAnswered) {
                            if (isCorrectOpt) {
                              btnClasses = 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-900 dark:text-emerald-200 font-semibold';
                            } else if (isSelected) {
                              btnClasses = 'bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-900 dark:text-rose-200';
                            }
                          } else if (isSelected) {
                            btnClasses = 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-500 text-indigo-700 dark:text-indigo-300';
                          }

                          return (
                            <button
                              key={optIdx}
                              type="button"
                              disabled={hasAnswered}
                              onClick={() => setSelectedOption(optIdx)}
                              className={`w-full text-left p-3 rounded-xl border text-xs sm:text-sm transition-all flex items-center justify-between ${btnClasses}`}
                            >
                              <span>{opt}</span>
                              {hasAnswered && isCorrectOpt && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                              {hasAnswered && isSelected && !isCorrectOpt && <XCircle className="w-4 h-4 text-rose-600" />}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Short Answer Input */}
                    {currentStep.checkQuestion?.type !== 'mcq' && (
                      <div className="space-y-2">
                        <input
                          type="text"
                          disabled={hasAnswered}
                          value={textAnswer}
                          onChange={(e) => setTextAnswer(e.target.value)}
                          placeholder="Type your brief answer or prediction..."
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-xs sm:text-sm"
                        />
                      </div>
                    )}

                    {/* Feedback Banner */}
                    {hasAnswered && (
                      <div className={`p-4 rounded-xl text-xs space-y-1 ${
                        isAnswerCorrect
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800'
                          : 'bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 border border-amber-200 dark:border-amber-800'
                      }`}>
                        <span className="font-bold block">
                          {isAnswerCorrect ? '🎉 Excellent! Exactly right.' : '💡 Let’s clarify:'}
                        </span>
                        <p>{currentStep.checkQuestion?.explanation}</p>
                      </div>
                    )}

                    {/* Action button */}
                    <div className="pt-2 flex justify-end">
                      {!hasAnswered ? (
                        <button
                          type="button"
                          disabled={selectedOption === null && !textAnswer.trim()}
                          onClick={handleCheckAnswer}
                          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-semibold shadow-sm"
                        >
                          Check Answer
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleNextStep}
                          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm flex items-center gap-1.5"
                        >
                          <span>{currentStepIndex + 1 < totalSteps ? 'Next Step' : 'View Lesson Summary'}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Lesson Completed Summary */}
              {isCompleted && (
                <div className="p-6 sm:p-8 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6 text-center">
                  <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 mx-auto flex items-center justify-center">
                    <Award className="w-8 h-8" />
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                      Lesson Completed!
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-500">
                      You completed all {totalSteps} steps on "{lesson.topic}" with a score of {userScore}/{totalSteps}.
                    </p>
                  </div>

                  {/* Key Takeaways */}
                  <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 text-left space-y-3">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider block">
                      Core Concept Takeaways:
                    </span>
                    <ul className="space-y-1.5">
                      {lesson.summary?.keyTakeaways?.map((takeaway, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{takeaway}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Next Topics */}
                  {lesson.summary?.recommendedNextTopics && (
                    <div className="text-left space-y-2">
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                        Suggested Next Steps:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {lesson.summary.recommendedNextTopics.map((nt, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              setTopic(nt);
                              handleStartLesson();
                            }}
                            className="px-3 py-1 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 text-xs font-medium hover:bg-indigo-100"
                          >
                            Teach me {nt} →
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setCurrentStepIndex(0);
                      setUserScore(0);
                      setHasAnswered(false);
                    }}
                    className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Review Lesson Again
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      }
    />
  );
};
