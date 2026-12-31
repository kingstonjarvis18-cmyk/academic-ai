import React, { useState, useEffect } from 'react';
import {
  Code2,
  Sparkles,
  SlidersHorizontal,
  Copy,
  Check,
  AlertTriangle,
  Lightbulb,
  Search,
  Trash2,
  Calendar,
  Terminal,
} from 'lucide-react';
import { AcademicSettings, CodingResultRecord } from '../../types';
import { sendAcademicTool } from '../../services/api';
import {
  saveCodingResult,
  getAllCodingResults,
  deleteCodingResult,
} from '../../storage/coding';
import { ToolHeader } from '../../components/tools/ToolHeader';
import { ToolLayout } from '../../components/tools/ToolLayout';
import { ToolActionButtons } from '../../components/tools/ToolActionButtons';
import { ToolEmptyState } from '../../components/tools/ToolEmptyState';
import { ToolLoadingState } from '../../components/tools/ToolLoadingState';
import { ToolErrorState } from '../../components/tools/ToolErrorState';

interface CodingAssistantPageProps {
  settings: AcademicSettings;
  onRefreshData?: () => Promise<void>;
}

interface CodingResponseData {
  analysis: string;
  problem?: string;
  fixedCode: string;
  codeLanguage?: string;
  explanation: string;
  improvements?: string[];
  exampleUsage?: string;
  staticAnalysisDisclaimer?: string;
}

const SUPPORTED_LANGUAGES = [
  'Python',
  'JavaScript',
  'TypeScript',
  'C++',
  'C',
  'Java',
  'HTML / CSS',
  'SQL',
  'Rust',
  'PHP',
  'Go',
];

const CODING_TASKS = [
  'Debug Code',
  'Explain Code',
  'Fix Code',
  'Optimize Code',
  'Generate Code',
  'Convert Language',
  'Add Comments',
  'Explain Error Message',
];

export const CodingAssistantPage: React.FC<CodingAssistantPageProps> = ({
  settings,
  onRefreshData,
}) => {
  const [activeTab, setActiveTab] = useState<'generator' | 'history'>('generator');
  const [language, setLanguage] = useState('Python');
  const [task, setTask] = useState('Debug Code');
  const [code, setCode] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [targetLanguage, setTargetLanguage] = useState('JavaScript');
  const [notes, setNotes] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CodingResultRecord | null>(null);
  const [codeCopied, setCodeCopied] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  // Saved Results
  const [savedResults, setSavedResults] = useState<CodingResultRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  const loadSaved = async () => {
    try {
      const list = await getAllCodingResults();
      setSavedResults(list);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadSaved();
  }, []);

  const handleProcessCode = async () => {
    if (!code.trim() && task !== 'Generate Code') return;

    setLoading(true);
    setError(null);
    setIsSaved(false);

    try {
      const response = await sendAcademicTool<CodingResponseData>({
        tool: 'coding',
        input: {
          language,
          task,
          code: code.trim(),
          errorMessage: errorMessage.trim(),
          targetLanguage: task === 'Convert Language' ? targetLanguage : undefined,
          additionalInstructions: notes.trim(),
        },
        academicLevel: settings.academicLevel,
        subject: settings.subject || 'Computer Science',
        language: settings.language,
        responseStyle: settings.responseStyle,
        thinkingMode: true,
      });

      const data = response.data;
      const newRecord: CodingResultRecord = {
        id: `code_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        language,
        task,
        code: data.fixedCode || code,
        analysis: data.analysis || '',
        explanation: data.explanation || '',
        improvements: data.improvements,
        exampleUsage: data.exampleUsage,
        createdAt: Date.now(),
      };

      setResult(newRecord);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to analyze code.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!result) return;
    try {
      await saveCodingResult(result);
      setIsSaved(true);
      await loadSaved();
      if (onRefreshData) await onRefreshData();
    } catch {
      setError('Failed to save coding result to local storage.');
    }
  };

  const handleDeleteSaved = async (id: string) => {
    try {
      await deleteCodingResult(id);
      await loadSaved();
      if (result?.id === id) {
        setResult(null);
      }
      if (onRefreshData) await onRefreshData();
    } catch {
      // ignore
    }
  };

  const handleCopyCodeOnly = () => {
    if (!result?.code) return;
    navigator.clipboard.writeText(result.code);
    setCodeCopied(true);
    setTimeout(() => setCodeCopied(false), 2000);
  };

  const handleCopyAll = () => {
    if (!result) return;
    let full = `Academic Hub AI - Coding Assistant\nLanguage: ${result.language} | Task: ${result.task}\n\n`;
    full += `Analysis:\n${result.analysis}\n\n`;
    full += `Code:\n${result.code}\n\n`;
    full += `Explanation:\n${result.explanation}\n\n`;
    if (result.exampleUsage) full += `Example Usage:\n${result.exampleUsage}\n\n`;
    navigator.clipboard.writeText(full);
  };

  const handleDownloadTxt = () => {
    if (!result) return;
    const blob = new Blob([result.code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `solution-${result.language.toLowerCase().replace(/[^a-z]/g, '')}-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getAnalysisString = (analysis: string | any): string => {
    return typeof analysis === 'string' ? analysis : analysis?.analysis || '';
  };

  const filteredResults = savedResults.filter((r) =>
    r.language.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.task.toLowerCase().includes(searchQuery.toLowerCase()) ||
    getAnalysisString(r.analysis).toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <ToolLayout
      header={
        <ToolHeader
          icon={Code2}
          title="Educational Coding Assistant"
          description="Debug, optimize, explain, and convert code across major programming languages with comprehensive pedagogical breakdowns."
          badge={`${settings.academicLevel} • ${settings.subject || 'Computer Science'}`}
        />
      }
      activeTab={activeTab}
      onTabChange={setActiveTab}
      historyCount={savedResults.length}
      historySection={
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-6 shadow-xs">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                Saved Code Snippets ({savedResults.length})
              </h2>
              <p className="text-xs text-slate-500">
                Programming solutions saved locally on your device.
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search snippets..."
                className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {filteredResults.length === 0 ? (
            <div className="py-12 text-center text-slate-500 text-sm">
              {savedResults.length === 0
                ? 'No code snippets saved yet. Analyze or debug your first code snippet in the Create New tab!'
                : 'No snippets match your search.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredResults.map((r) => (
                <div
                  key={r.id}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 hover:border-indigo-300 dark:hover:border-indigo-700 transition-colors flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded-md border border-indigo-100 dark:border-indigo-900">
                        {r.language} • {r.task}
                      </span>
                      <span className="text-[11px] text-slate-400 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(r.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                      {getAnalysisString(r.analysis)}
                    </p>

                    <div className="p-2.5 rounded-lg bg-slate-900 text-slate-200 font-mono text-[11px] line-clamp-3 overflow-hidden">
                      {r.code}
                    </div>
                  </div>

                  <div className="pt-3 mt-3 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => {
                        setResult(r);
                        setIsSaved(true);
                        setActiveTab('generator');
                      }}
                      className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      Open Snippet
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteSaved(r.id)}
                      className="p-1 text-slate-400 hover:text-rose-600 transition-colors"
                      title="Delete code"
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
          {/* Language & Task */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 block mb-1">
                Language
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-2 text-xs text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500"
              >
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 block mb-1">
                Task
              </label>
              <select
                value={task}
                onChange={(e) => setTask(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-2 text-xs text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500"
              >
                {CODING_TASKS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* If Converting, target language */}
          {task === 'Convert Language' && (
            <div>
              <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400 block mb-1">
                Target Language
              </label>
              <select
                value={targetLanguage}
                onChange={(e) => setTargetLanguage(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-2 text-xs text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500"
              >
                {SUPPORTED_LANGUAGES.filter((l) => l !== language).map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Code Input */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 block mb-1">
              {task === 'Generate Code' ? 'Code Requirements / Description' : 'Code Input'}
            </label>
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder={
                task === 'Generate Code'
                  ? 'Describe what you want the code to do, including inputs, outputs, and any algorithmic constraints...'
                  : 'Paste your code here...'
              }
              rows={8}
              className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl p-3.5 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-500 outline-none focus:border-indigo-500 font-mono resize-y"
            />
          </div>

          {/* Optional Error Message */}
          {(task === 'Debug Code' || task === 'Fix Code' || task === 'Explain Error Message') && (
            <div>
              <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400 block mb-1">
                Compiler / Runtime Error Message (Optional)
              </label>
              <input
                type="text"
                value={errorMessage}
                onChange={(e) => setErrorMessage(e.target.value)}
                placeholder="e.g. IndexError: list index out of range, or Segmentation fault..."
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500 font-mono"
              />
            </div>
          )}

          <div className="pt-2">
            <button
              type="button"
              onClick={handleProcessCode}
              disabled={loading || (!code.trim() && task !== 'Generate Code')}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs transition-colors disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              <span>{loading ? 'Analyzing Code...' : `${task}`}</span>
            </button>
          </div>
        </div>
      }
      outputSection={
        <div className="space-y-4">
          {error && <ToolErrorState error={error} onRetry={handleProcessCode} />}

          {loading && (
            <ToolLoadingState
              toolName="Coding Assistant"
              stepDescription="Performing static syntax and logic evaluation, checking edge cases, and drafting clean code..."
              thinkingMode={true}
            />
          )}

          {!loading && !error && !result && (
            <ToolEmptyState
              icon={Code2}
              title="Coding Assistant Ready"
              description="Paste code to debug errors, generate functions, or understand complex algorithms."
              tips={[
                'Static code analysis with educational error explanations',
                'Supplies clean, commented, and idiomatic code',
                'Explanations respect your selected study language',
              ]}
            />
          )}

          {!loading && result && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-6 shadow-xs">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  {result.language} • {result.task} Result
                </span>

                <ToolActionButtons
                  onCopy={handleCopyAll}
                  onSave={handleSave}
                  onDownloadTxt={handleDownloadTxt}
                  onRegenerate={handleProcessCode}
                  isSaved={isSaved}
                />
              </div>

              {/* Analysis */}
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-1.5">
                  Code Analysis
                </h3>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {getAnalysisString(result.analysis)}
                </p>
              </div>

              {/* Code Snippet Box */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <Terminal className="w-3.5 h-3.5" />
                    <span>{result.language} Solution</span>
                  </span>

                  <button
                    type="button"
                    onClick={handleCopyCodeOnly}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 border border-slate-200 dark:border-slate-700 transition-colors"
                  >
                    {codeCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                        <span className="text-emerald-500 font-semibold">Code Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Code</span>
                      </>
                    )}
                  </button>
                </div>

                <pre className="p-4 rounded-xl bg-slate-950 text-slate-100 font-mono text-xs overflow-x-auto leading-relaxed border border-slate-800 shadow-inner">
                  <code>{result.code}</code>
                </pre>
              </div>

              {/* Detailed Explanation */}
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-1.5">
                  How It Works
                </h3>
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line border border-slate-200/60 dark:border-slate-700/60">
                  {result.explanation}
                </div>
              </div>

              {/* Pro Improvements & Tips */}
              {result.improvements && result.improvements.length > 0 && (
                <div>
                  <h3 className="text-sm font-bold text-amber-600 dark:text-amber-400 mb-2 flex items-center gap-1.5">
                    <Lightbulb className="w-4 h-4" />
                    <span>Best Practices & Potential Enhancements</span>
                  </h3>
                  <ul className="space-y-2">
                    {result.improvements.map((tip, idx) => (
                      <li
                        key={idx}
                        className="p-3 rounded-xl bg-amber-50/40 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-900/40 text-xs text-amber-950 dark:text-amber-200 flex items-start gap-2"
                      >
                        <span className="shrink-0 font-bold">•</span>
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Example Usage */}
              {result.exampleUsage && (
                <div>
                  <h3 className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    Example Usage / Testing
                  </h3>
                  <pre className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-mono text-xs overflow-x-auto border border-slate-200 dark:border-slate-700">
                    <code>{result.exampleUsage}</code>
                  </pre>
                </div>
              )}

              {/* Static Analysis Disclaimer */}
              <div className="pt-2 text-[11px] text-slate-500 flex items-center gap-1.5 border-t border-slate-100 dark:border-slate-800">
                <AlertTriangle className="w-3.5 h-3.5 text-slate-400" />
                <span>
                  Static analysis performed. Code was not remotely executed. Always test in your local IDE or terminal.
                </span>
              </div>
            </div>
          )}
        </div>
      }
    />
  );
};
