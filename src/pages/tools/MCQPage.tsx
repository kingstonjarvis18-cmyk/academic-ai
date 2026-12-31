import React, { useState, useEffect } from 'react';
import {
  CheckSquare,
  Sparkles,
  SlidersHorizontal,
  Eye,
  EyeOff,
  PlayCircle,
  Search,
  Trash2,
  Calendar,
} from 'lucide-react';
import { AcademicSettings, MCQSet, MCQQuestion } from '../../types';
import { sendAcademicTool } from '../../services/api';
import { saveMCQSet, getAllMCQSets, deleteMCQSet } from '../../storage/mcq';
import { ToolHeader } from '../../components/tools/ToolHeader';
import { ToolLayout } from '../../components/tools/ToolLayout';
import { ToolActionButtons } from '../../components/tools/ToolActionButtons';
import { ToolEmptyState } from '../../components/tools/ToolEmptyState';
import { ToolLoadingState } from '../../components/tools/ToolLoadingState';
import { ToolErrorState } from '../../components/tools/ToolErrorState';

interface MCQPageProps {
  settings: AcademicSettings;
  onNavigateToQuiz?: (mcqSet: MCQSet) => void;
  onRefreshData?: () => Promise<void>;
}

export const MCQPage: React.FC<MCQPageProps> = ({
  settings,
  onNavigateToQuiz,
  onRefreshData,
}) => {
  const [activeTab, setActiveTab] = useState<'generator' | 'history'>('generator');
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard' | 'Mixed'>('Medium');
  const [questionCount, setQuestionCount] = useState<number>(5);
  const [includeExplanations, setIncludeExplanations] = useState(true);
  const [mixConceptualFactual, setMixConceptualFactual] = useState(true);
  const [includeCalculations, setIncludeCalculations] = useState(false);

  // Results state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentSet, setCurrentSet] = useState<MCQSet | null>(null);
  const [showAnswersMap, setShowAnswersMap] = useState<Record<string, boolean>>({});
  const [isSaved, setIsSaved] = useState(false);

  // History state
  const [savedSets, setSavedSets] = useState<MCQSet[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  const loadSavedSets = async () => {
    try {
      const sets = await getAllMCQSets();
      setSavedSets(sets);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadSavedSets();
  }, []);

  const toggleShowAnswer = (qId: string) => {
    setShowAnswersMap((prev) => ({ ...prev, [qId]: !prev[qId] }));
  };

  const toggleShowAll = () => {
    if (!currentSet) return;
    const allShown = currentSet.questions.every((q) => showAnswersMap[q.id]);
    const next: Record<string, boolean> = {};
    for (const q of currentSet.questions) {
      next[q.id] = !allShown;
    }
    setShowAnswersMap(next);
  };

  const handleGenerate = async () => {
    if (!topic.trim()) return;

    setLoading(true);
    setError(null);
    setIsSaved(false);
    setShowAnswersMap({});

    try {
      const response = await sendAcademicTool<{ title: string; questions: MCQQuestion[] }>({
        tool: 'mcq',
        input: {
          topic: topic.trim(),
          difficulty,
          questionCount,
          includeExplanations,
          mixConceptualFactual,
          includeCalculations,
        },
        academicLevel: settings.academicLevel,
        subject: settings.subject,
        language: settings.language,
        responseStyle: settings.responseStyle,
        thinkingMode: settings.highThinkingEnabled,
      });

      const data = response.data;
      const newSet: MCQSet = {
        id: `mcq_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        title: data.title || `${settings.subject} MCQ Practice: ${topic.trim()}`,
        topic: topic.trim(),
        subject: settings.subject,
        academicLevel: settings.academicLevel,
        difficulty,
        questions: data.questions || [],
        createdAt: Date.now(),
      };

      setCurrentSet(newSet);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to generate MCQs.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSet = async () => {
    if (!currentSet) return;
    try {
      await saveMCQSet(currentSet);
      setIsSaved(true);
      await loadSavedSets();
      if (onRefreshData) await onRefreshData();
    } catch {
      setError('Failed to save MCQ set locally.');
    }
  };

  const handleDeleteSaved = async (id: string) => {
    try {
      await deleteMCQSet(id);
      await loadSavedSets();
      if (currentSet?.id === id) {
        setCurrentSet(null);
      }
      if (onRefreshData) await onRefreshData();
    } catch {
      // ignore
    }
  };

  const handleCopy = () => {
    if (!currentSet) return;
    let text = `${currentSet.title}\nSubject: ${currentSet.subject} | Level: ${currentSet.academicLevel}\n\n`;
    currentSet.questions.forEach((q, idx) => {
      text += `Q${idx + 1}. ${q.question}\n`;
      q.options.forEach((opt, oIdx) => {
        text += `  ${String.fromCharCode(65 + oIdx)}) ${opt}\n`;
      });
      text += `Correct Answer: ${String.fromCharCode(65 + q.correctAnswer)}\n`;
      if (q.explanation) {
        text += `Explanation: ${q.explanation}\n`;
      }
      text += '\n';
    });
    navigator.clipboard.writeText(text);
  };

  const handleDownloadTxt = () => {
    if (!currentSet) return;
    let text = `${currentSet.title}\nSubject: ${currentSet.subject} | Level: ${currentSet.academicLevel}\nDate: ${new Date().toLocaleDateString()}\n\n`;
    currentSet.questions.forEach((q, idx) => {
      text += `Q${idx + 1}. ${q.question}\n`;
      q.options.forEach((opt, oIdx) => {
        text += `  ${String.fromCharCode(65 + oIdx)}) ${opt}\n`;
      });
      text += `Correct Answer: ${String.fromCharCode(65 + q.correctAnswer)}\n`;
      if (q.explanation) {
        text += `Explanation: ${q.explanation}\n`;
      }
      text += '\n';
    });

    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mcq-practice-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadJson = () => {
    if (!currentSet) return;
    const blob = new Blob([JSON.stringify(currentSet, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mcq-set-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredSets = savedSets.filter((s) =>
    s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.topic.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <ToolLayout
      header={
        <ToolHeader
          icon={CheckSquare}
          title="AI MCQ Generator"
          description="Create customized multiple-choice questions with 4 distinct options, unambiguous correct answers, and rich explanations."
          badge={`${settings.academicLevel} • ${settings.subject}`}
        />
      }
      activeTab={activeTab}
      onTabChange={setActiveTab}
      historyCount={savedSets.length}
      historySection={
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-6 shadow-xs">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                Saved MCQ Question Sets ({savedSets.length})
              </h2>
              <p className="text-xs text-slate-500">
                Stored locally on your device for practice anytime.
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search MCQ sets..."
                className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {filteredSets.length === 0 ? (
            <div className="py-12 text-center text-slate-500 text-sm">
              {savedSets.length === 0
                ? 'No MCQ sets saved yet. Generate your first question set in the Create New tab!'
                : 'No sets match your search.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredSets.map((set) => (
                <div
                  key={set.id}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 hover:border-indigo-300 dark:hover:border-indigo-700 transition-colors flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-950/60 px-2 py-0.5 rounded-md border border-violet-100 dark:border-violet-900">
                        {set.subject} • {set.difficulty}
                      </span>
                      <span className="text-[11px] text-slate-400 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(set.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 line-clamp-1">
                      {set.title}
                    </h4>
                    <p className="text-xs text-slate-500">
                      {set.questions.length} Questions • Topic: {set.topic}
                    </p>
                  </div>

                  <div className="pt-3 mt-3 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setCurrentSet(set);
                          setIsSaved(true);
                          setActiveTab('generator');
                        }}
                        className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                      >
                        Review
                      </button>

                      {onNavigateToQuiz && (
                        <button
                          type="button"
                          onClick={() => onNavigateToQuiz(set)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                        >
                          <PlayCircle className="w-3 h-3" />
                          <span>Start Quiz</span>
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDeleteSaved(set.id)}
                      className="p-1 text-slate-400 hover:text-rose-600 transition-colors"
                      title="Delete set"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      }
      inputSection={
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 shadow-xs">
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 block mb-1">
              Topic or Concept
            </label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Chemical Bonding, Cell Respiration, Macroeconomics, Binary Trees..."
              className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 outline-none focus:border-indigo-500"
            />
          </div>

          {/* Configuration */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-500" />
              <span>Question Parameters</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Difficulty
                </label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as any)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500"
                >
                  <option value="Easy">Easy (Recall & basic concepts)</option>
                  <option value="Medium">Medium (Application & reasoning)</option>
                  <option value="Hard">Hard (Analytical & complex)</option>
                  <option value="Mixed">Mixed Difficulty</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Number of Questions
                </label>
                <select
                  value={questionCount}
                  onChange={(e) => setQuestionCount(Number(e.target.value))}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500"
                >
                  <option value={5}>5 Questions</option>
                  <option value={10}>10 Questions</option>
                  <option value={15}>15 Questions</option>
                  <option value={20}>20 Questions</option>
                </select>
              </div>
            </div>

            {/* Checkbox Options */}
            <div className="space-y-2 pt-1 text-xs text-slate-700 dark:text-slate-300">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeExplanations}
                  onChange={(e) => setIncludeExplanations(e.target.checked)}
                  className="rounded text-indigo-600 focus:ring-indigo-500 border-slate-300"
                />
                <span>Include detailed explanations for correct answer</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={mixConceptualFactual}
                  onChange={(e) => setMixConceptualFactual(e.target.checked)}
                  className="rounded text-indigo-600 focus:ring-indigo-500 border-slate-300"
                />
                <span>Mix conceptual understanding and factual recall</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeCalculations}
                  onChange={(e) => setIncludeCalculations(e.target.checked)}
                  className="rounded text-indigo-600 focus:ring-indigo-500 border-slate-300"
                />
                <span>Include numerical or step calculation questions</span>
              </label>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={handleGenerate}
              disabled={loading || !topic.trim()}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs transition-colors disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              <span>{loading ? 'Crafting Questions...' : 'Generate Practice MCQs'}</span>
            </button>
          </div>
        </div>
      }
      outputSection={
        <div className="space-y-4">
          {error && <ToolErrorState error={error} onRetry={handleGenerate} />}

          {loading && (
            <ToolLoadingState
              toolName="AI MCQ Engine"
              stepDescription="Designing rigorous distractors, verifying single unambiguous correct answers, and composing explanations..."
              thinkingMode={settings.highThinkingEnabled}
            />
          )}

          {!loading && !error && !currentSet && (
            <ToolEmptyState
              icon={CheckSquare}
              title="Practice Questions Generator"
              description="Type any topic from your syllabus to generate exam-ready multiple-choice questions with answer keys."
              tips={[
                '4 distinct, plausible options per question',
                'Toggle answers individually or all at once for active testing',
                'Export to Interactive Quiz mode for timed practice',
              ]}
            />
          )}

          {!loading && currentSet && (
            <div className="space-y-4">
              {/* Actions Header */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    {currentSet.title}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {currentSet.questions.length} questions • Difficulty: {currentSet.difficulty}
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={toggleShowAll}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition-colors"
                  >
                    {currentSet.questions.every((q) => showAnswersMap[q.id]) ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>Hide All Answers</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        <span>Show All Answers</span>
                      </>
                    )}
                  </button>

                  {onNavigateToQuiz && (
                    <button
                      type="button"
                      onClick={() => onNavigateToQuiz(currentSet)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors shadow-xs"
                    >
                      <PlayCircle className="w-3.5 h-3.5" />
                      <span>Take as Quiz</span>
                    </button>
                  )}

                  <ToolActionButtons
                    onCopy={handleCopy}
                    onSave={handleSaveSet}
                    onDownloadTxt={handleDownloadTxt}
                    onDownloadJson={handleDownloadJson}
                    onRegenerate={handleGenerate}
                    isSaved={isSaved}
                  />
                </div>
              </div>

              {/* Questions List */}
              <div className="space-y-4">
                {currentSet.questions.map((q, qIndex) => {
                  const isShown = !!showAnswersMap[q.id];
                  return (
                    <div
                      key={q.id || qIndex}
                      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 shadow-xs"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-2.5">
                          <span className="w-6 h-6 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-900 text-indigo-600 dark:text-indigo-400 text-xs font-bold flex items-center justify-center shrink-0">
                            {qIndex + 1}
                          </span>
                          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                            {q.question}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleShowAnswer(q.id)}
                          className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 shrink-0"
                        >
                          {isShown ? (
                            <>
                              <EyeOff className="w-3.5 h-3.5" />
                              <span>Hide</span>
                            </>
                          ) : (
                            <>
                              <Eye className="w-3.5 h-3.5" />
                              <span>Show Answer</span>
                            </>
                          )}
                        </button>
                      </div>

                      {/* Options */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pl-8">
                        {q.options.map((opt, oIndex) => {
                          const isCorrect = q.correctAnswer === oIndex;
                          const letter = String.fromCharCode(65 + oIndex);

                          return (
                            <div
                              key={oIndex}
                              className={`p-3 rounded-xl border text-xs sm:text-sm flex items-start gap-2.5 transition-colors ${
                                isShown && isCorrect
                                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-100 font-semibold'
                                  : 'bg-slate-50/60 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700/80 text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              <span
                                className={`w-5 h-5 rounded-md flex items-center justify-center text-xs font-bold shrink-0 ${
                                  isShown && isCorrect
                                    ? 'bg-emerald-600 text-white'
                                    : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                                }`}
                              >
                                {letter}
                              </span>
                              <span className="leading-snug">{opt}</span>
                            </div>
                          );
                        })}
                      </div>

                      {/* Explanation if shown */}
                      {isShown && q.explanation && (
                        <div className="ml-8 p-3.5 rounded-xl bg-indigo-50/50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50 text-xs text-indigo-900 dark:text-indigo-200 space-y-1">
                          <span className="font-bold block">Pedagogical Explanation:</span>
                          <p className="leading-relaxed text-slate-700 dark:text-slate-300">
                            {q.explanation}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      }
    />
  );
};
