import React, { useState, useEffect } from 'react';
import {
  Calculator,
  Sparkles,
  SlidersHorizontal,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Search,
  Trash2,
  Calendar,
} from 'lucide-react';
import { AcademicSettings, MathSolutionRecord, MathSolutionStep } from '../../types';
import { sendAcademicTool } from '../../services/api';
import {
  saveMathSolution,
  getAllMathSolutions,
  deleteMathSolution,
} from '../../storage/math';
import { ToolHeader } from '../../components/tools/ToolHeader';
import { ToolLayout } from '../../components/tools/ToolLayout';
import { ToolActionButtons } from '../../components/tools/ToolActionButtons';
import { ToolEmptyState } from '../../components/tools/ToolEmptyState';
import { ToolLoadingState } from '../../components/tools/ToolLoadingState';
import { ToolErrorState } from '../../components/tools/ToolErrorState';

interface MathSolverPageProps {
  settings: AcademicSettings;
  onRefreshData?: () => Promise<void>;
}

interface MathResponseData {
  problem: string;
  given: string[];
  formulaOrMethod: string;
  steps: MathSolutionStep[];
  finalAnswer: string;
  verification?: string;
  keyTakeaway?: string;
}

export const MathSolverPage: React.FC<MathSolverPageProps> = ({
  settings,
  onRefreshData,
}) => {
  const [activeTab, setActiveTab] = useState<'generator' | 'history'>('generator');
  const [problem, setProblem] = useState('');
  const [category, setCategory] = useState<string>('Algebra');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [solution, setSolution] = useState<MathSolutionRecord | null>(null);
  const [isSaved, setIsSaved] = useState(false);

  // Saved Solutions
  const [savedSolutions, setSavedSolutions] = useState<MathSolutionRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  const loadSaved = async () => {
    try {
      const list = await getAllMathSolutions();
      setSavedSolutions(list);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadSaved();
  }, []);

  const handleSolve = async () => {
    if (!problem.trim()) return;

    setLoading(true);
    setError(null);
    setIsSaved(false);

    try {
      const response = await sendAcademicTool<MathResponseData>({
        tool: 'math',
        input: {
          problem: problem.trim(),
          category,
        },
        academicLevel: settings.academicLevel,
        subject: settings.subject || 'Mathematics',
        language: settings.language,
        responseStyle: settings.responseStyle,
        thinkingMode: true, // Always prioritize high thinking for mathematical rigor
      });

      const data = response.data;
      const newRecord: MathSolutionRecord = {
        id: `math_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        problem: data.problem || problem.trim(),
        category,
        academicLevel: settings.academicLevel,
        given: data.given || [],
        formulaOrMethod: data.formulaOrMethod || '',
        steps: data.steps || [],
        finalAnswer: data.finalAnswer || '',
        verification: data.verification,
        keyTakeaway: data.keyTakeaway,
        createdAt: Date.now(),
      };

      setSolution(newRecord);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to solve math problem.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!solution) return;
    try {
      await saveMathSolution(solution);
      setIsSaved(true);
      await loadSaved();
      if (onRefreshData) await onRefreshData();
    } catch {
      setError('Failed to save solution to local storage.');
    }
  };

  const handleDeleteSaved = async (id: string) => {
    try {
      await deleteMathSolution(id);
      await loadSaved();
      if (solution?.id === id) {
        setSolution(null);
      }
      if (onRefreshData) await onRefreshData();
    } catch {
      // ignore
    }
  };

  const handleCopy = () => {
    if (!solution) return;
    let txt = `Math Problem:\n${solution.problem}\n\n`;
    if (solution.formulaOrMethod) txt += `Method/Formula: ${solution.formulaOrMethod}\n\n`;
    txt += `Steps:\n`;
    solution.steps.forEach((s) => {
      txt += `Step ${s.stepNumber}: ${s.title}\n${s.explanation}\n${s.mathExpression ? `Expression: ${s.mathExpression}\n` : ''}\n`;
    });
    txt += `\nFinal Answer: ${solution.finalAnswer}\n`;
    if (solution.verification) txt += `Verification: ${solution.verification}\n`;
    navigator.clipboard.writeText(txt);
  };

  const handleDownloadTxt = () => {
    if (!solution) return;
    let txt = `Academic Hub AI - Math Solution\nCategory: ${solution.category} | Level: ${solution.academicLevel}\nDate: ${new Date().toLocaleDateString()}\n\n`;
    txt += `Problem:\n${solution.problem}\n\n`;
    if (solution.given?.length) txt += `Given: ${solution.given.join(', ')}\n`;
    if (solution.formulaOrMethod) txt += `Formula/Theorem: ${solution.formulaOrMethod}\n\n`;
    txt += `Step-by-step Resolution:\n`;
    solution.steps.forEach((s) => {
      txt += `[Step ${s.stepNumber}] ${s.title}\n${s.explanation}\n${s.mathExpression ? `${s.mathExpression}\n` : ''}\n`;
    });
    txt += `Final Answer:\n${solution.finalAnswer}\n\n`;
    if (solution.verification) txt += `Verification:\n${solution.verification}\n\n`;
    if (solution.keyTakeaway) txt += `Key Concept:\n${solution.keyTakeaway}\n`;

    const blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `math-solution-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredSolutions = savedSolutions.filter((s) =>
    s.problem.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.finalAnswer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <ToolLayout
      header={
        <ToolHeader
          icon={Calculator}
          title="Step-by-Step Math Solver"
          description="Resolve complex mathematical and scientific equations with explicit algebraic steps, formulas, and verification."
          badge={`${settings.academicLevel} • ${settings.subject || 'STEM'}`}
        />
      }
      activeTab={activeTab}
      onTabChange={setActiveTab}
      historyCount={savedSolutions.length}
      historySection={
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-6 shadow-xs">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                Saved Solutions ({savedSolutions.length})
              </h2>
              <p className="text-xs text-slate-500">
                Mathematical work saved locally on your device.
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search solutions..."
                className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {filteredSolutions.length === 0 ? (
            <div className="py-12 text-center text-slate-500 text-sm">
              {savedSolutions.length === 0
                ? 'No math solutions saved yet. Solve your first problem in the Create New tab!'
                : 'No solutions match your search.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredSolutions.map((sol) => (
                <div
                  key={sol.id}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 hover:border-indigo-300 dark:hover:border-indigo-700 transition-colors flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 bg-cyan-50 dark:bg-cyan-950/60 px-2 py-0.5 rounded-md border border-cyan-100 dark:border-cyan-900">
                        {sol.category}
                      </span>
                      <span className="text-[11px] text-slate-400 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(sol.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 line-clamp-2">
                      {sol.problem}
                    </h4>
                    <p className="text-xs text-emerald-600 dark:text-emerald-400 font-mono font-medium">
                      Answer: {sol.finalAnswer}
                    </p>
                  </div>

                  <div className="pt-3 mt-3 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => {
                        setSolution(sol);
                        setIsSaved(true);
                        setActiveTab('generator');
                      }}
                      className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      Review Steps
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteSaved(sol.id)}
                      className="p-1 text-slate-400 hover:text-rose-600 transition-colors"
                      title="Delete solution"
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
              Math Problem or Equation
            </label>
            <textarea
              value={problem}
              onChange={(e) => setProblem(e.target.value)}
              placeholder="e.g. Find the roots of 3x^2 + 5x - 2 = 0 or calculate the derivative of f(x) = x^3 * e^(2x)..."
              rows={6}
              className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl p-3.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 outline-none focus:border-indigo-500 font-mono"
            />
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-500" />
              <span>Category</span>
            </div>

            <div>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-2 text-xs text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500"
              >
                <option value="Basic Math">Basic Math & Arithmetic</option>
                <option value="Algebra">Algebra & Polynomials</option>
                <option value="Calculus">Calculus (Derivatives & Integrals)</option>
                <option value="Trigonometry">Trigonometry</option>
                <option value="Statistics & Probability">Statistics & Probability</option>
                <option value="Linear Algebra & Matrices">Linear Algebra & Matrices</option>
                <option value="Physics / Engineering Math">Physics / Applied Math</option>
              </select>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={handleSolve}
              disabled={loading || !problem.trim()}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs transition-colors disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              <span>{loading ? 'Solving Step-by-Step...' : 'Solve Math Problem'}</span>
            </button>
          </div>
        </div>
      }
      outputSection={
        <div className="space-y-4">
          {error && <ToolErrorState error={error} onRetry={handleSolve} />}

          {loading && (
            <ToolLoadingState
              toolName="Math Solver"
              stepDescription="Identifying variables, executing symbolic manipulation, verifying algebra, and formulating verification steps..."
              thinkingMode={true}
            />
          )}

          {!loading && !error && !solution && (
            <ToolEmptyState
              icon={Calculator}
              title="Mathematical Solver Ready"
              description="Type or paste any algebraic expression, word problem, or calculus question to generate a rigorous pedagogical solution."
              tips={[
                'Breaks down steps clearly with formulas and justifications',
                'Performs algebraic verification to check for errors',
                'Preserves exact symbolic forms (fractions, roots) where applicable',
              ]}
            />
          )}

          {!loading && solution && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-6 shadow-xs">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                <span className="text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                  {solution.category} Solution
                </span>

                <ToolActionButtons
                  onCopy={handleCopy}
                  onSave={handleSave}
                  onDownloadTxt={handleDownloadTxt}
                  onRegenerate={handleSolve}
                  isSaved={isSaved}
                />
              </div>

              {/* Given & Formula */}
              {(solution.given?.length > 0 || solution.formulaOrMethod) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {solution.given?.length > 0 && (
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 text-xs">
                      <span className="font-bold text-slate-900 dark:text-slate-100 block mb-1">
                        Given & Variables
                      </span>
                      <ul className="space-y-1 text-slate-600 dark:text-slate-300">
                        {solution.given.map((g, i) => (
                          <li key={i}>• {g}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {solution.formulaOrMethod && (
                    <div className="p-3.5 rounded-xl bg-indigo-50/50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/40 text-xs">
                      <span className="font-bold text-indigo-900 dark:text-indigo-200 block mb-1">
                        Formula / Mathematical Method
                      </span>
                      <p className="font-mono text-indigo-800 dark:text-indigo-300">
                        {solution.formulaOrMethod}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Steps */}
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Step-by-Step Resolution
                </h3>

                <div className="space-y-3">
                  {solution.steps.map((step) => (
                    <div
                      key={step.stepNumber}
                      className="p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-800/30 space-y-2"
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-md bg-indigo-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                          {step.stepNumber}
                        </span>
                        <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100">
                          {step.title}
                        </h4>
                      </div>

                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed pl-7">
                        {step.explanation}
                      </p>

                      {step.mathExpression && (
                        <div className="ml-7 p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-mono text-xs sm:text-sm text-indigo-600 dark:text-indigo-400 overflow-x-auto">
                          {step.mathExpression}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Final Answer Banner */}
              <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-emerald-950 dark:text-emerald-100 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider block text-emerald-800 dark:text-emerald-300">
                    Final Answer
                  </span>
                  <p className="text-base font-extrabold font-mono mt-0.5">
                    {solution.finalAnswer}
                  </p>
                </div>
              </div>

              {/* Verification & Key Takeaway */}
              {solution.verification && (
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 space-y-1">
                  <span className="font-bold block text-slate-900 dark:text-slate-100">
                    Verification Check:
                  </span>
                  <p>{solution.verification}</p>
                </div>
              )}

              {solution.keyTakeaway && (
                <div className="p-3.5 rounded-xl bg-indigo-50/50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/40 text-xs text-indigo-900 dark:text-indigo-200">
                  <span className="font-bold block mb-0.5">Key Concept:</span>
                  <p>{solution.keyTakeaway}</p>
                </div>
              )}

              {/* Educational Disclaimer */}
              <div className="pt-2 text-[11px] text-slate-500 flex items-center gap-1.5 border-t border-slate-100 dark:border-slate-800">
                <AlertCircle className="w-3.5 h-3.5 text-slate-400" />
                <span>
                  Academic note: Always review symbolic steps and confirm algebraic calculations prior to submitting coursework.
                </span>
              </div>
            </div>
          )}
        </div>
      }
    />
  );
};
