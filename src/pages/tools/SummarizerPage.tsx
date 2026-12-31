import React, { useState } from 'react';
import { FileText, SlidersHorizontal, Sparkles, BookOpen, AlertCircle } from 'lucide-react';
import { AcademicSettings, SummaryData, SavedItem } from '../../types';
import { sendAcademicTool } from '../../services/api';
import { saveAnswer } from '../../storage/saved';
import { ToolHeader } from '../../components/tools/ToolHeader';
import { ToolLayout } from '../../components/tools/ToolLayout';
import { ToolActionButtons } from '../../components/tools/ToolActionButtons';
import { ToolEmptyState } from '../../components/tools/ToolEmptyState';
import { ToolLoadingState } from '../../components/tools/ToolLoadingState';
import { ToolErrorState } from '../../components/tools/ToolErrorState';

interface SummarizerPageProps {
  settings: AcademicSettings;
  onRefreshData?: () => Promise<void>;
}

export const SummarizerPage: React.FC<SummarizerPageProps> = ({ settings, onRefreshData }) => {
  const [text, setText] = useState('');
  const [length, setLength] = useState<'Very Short' | 'Short' | 'Medium' | 'Detailed'>('Medium');
  const [format, setFormat] = useState<'Paragraph' | 'Bullet Points' | 'Key Points' | 'Study Notes'>('Key Points');
  const [includeTerms, setIncludeTerms] = useState(true);
  const [includeDefinitions, setIncludeDefinitions] = useState(true);
  const [includeExamPoints, setIncludeExamPoints] = useState(true);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SummaryData | null>(null);
  const [isSaved, setIsSaved] = useState(false);

  const charCount = text.length;
  const MAX_CHARS = 50000;

  const handleGenerate = async () => {
    if (!text.trim()) return;

    if (charCount > MAX_CHARS) {
      setError('Your input is too large. Please shorten it and try again.');
      return;
    }

    setLoading(true);
    setError(null);
    setIsSaved(false);

    try {
      const response = await sendAcademicTool<SummaryData>({
        tool: 'summarizer',
        input: {
          text: text.trim(),
          length,
          format,
          includeTerms,
          includeDefinitions,
          includeExamPoints,
        },
        academicLevel: settings.academicLevel,
        subject: settings.subject,
        language: settings.language,
        responseStyle: settings.responseStyle,
        thinkingMode: settings.highThinkingEnabled,
      });

      setResult(response.data);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to generate summary.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToStudy = async () => {
    if (!result) return;
    try {
      let content = `### Summary\n${result.summary}\n\n`;
      if (result.keyPoints && result.keyPoints.length > 0) {
        content += `### Key Points\n` + result.keyPoints.map((p) => `- ${p}`).join('\n') + '\n\n';
      }
      if (result.importantTerms && result.importantTerms.length > 0) {
        content += `### Important Terms\n` + result.importantTerms.map((t) => `- **${t.term}**: ${t.definition}`).join('\n') + '\n\n';
      }
      if (result.examPoints && result.examPoints.length > 0) {
        content += `### Exam Points\n` + result.examPoints.map((p) => `- 🎯 ${p}`).join('\n');
      }

      const item: SavedItem = {
        savedId: `summary_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        title: `Summary: ${text.slice(0, 35)}...`,
        content,
        createdAt: Date.now(),
        chatId: 'summarizer_tool',
        messageId: 'tool_output',
        subject: settings.subject,
        academicLevel: settings.academicLevel,
      };

      await saveAnswer(item);
      setIsSaved(true);
      if (onRefreshData) await onRefreshData();
    } catch {
      setError('Failed to save summary to local storage.');
    }
  };

  const handleCopy = () => {
    if (!result) return;
    let fullText = `Summary:\n${result.summary}\n\n`;
    if (result.keyPoints?.length) {
      fullText += `Key Points:\n` + result.keyPoints.map((p) => `• ${p}`).join('\n') + '\n\n';
    }
    if (result.importantTerms?.length) {
      fullText += `Important Terms:\n` + result.importantTerms.map((t) => `• ${t.term}: ${t.definition}`).join('\n') + '\n\n';
    }
    if (result.examPoints?.length) {
      fullText += `Exam Points:\n` + result.examPoints.map((p) => `• ${p}`).join('\n');
    }
    navigator.clipboard.writeText(fullText);
  };

  const handleDownloadTxt = () => {
    if (!result) return;
    let fullText = `Academic Hub AI - Summary\nSubject: ${settings.subject} | Level: ${settings.academicLevel}\nDate: ${new Date().toLocaleDateString()}\n\n`;
    fullText += `Summary:\n${result.summary}\n\n`;
    if (result.keyPoints?.length) {
      fullText += `Key Points:\n` + result.keyPoints.map((p) => `• ${p}`).join('\n') + '\n\n';
    }
    if (result.importantTerms?.length) {
      fullText += `Important Terms:\n` + result.importantTerms.map((t) => `• ${t.term}: ${t.definition}`).join('\n') + '\n\n';
    }
    if (result.examPoints?.length) {
      fullText += `Exam Points:\n` + result.examPoints.map((p) => `• ${p}`).join('\n');
    }

    const blob = new Blob([fullText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `summary-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClear = () => {
    setText('');
    setResult(null);
    setError(null);
    setIsSaved(false);
  };

  return (
    <ToolLayout
      header={
        <ToolHeader
          icon={FileText}
          title="AI Summarizer"
          description="Transform research papers, textbook chapters, and study materials into clear, high-yield summaries."
          badge={`${settings.academicLevel} • ${settings.subject}`}
        />
      }
      inputSection={
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 shadow-xs">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>Source Text</span>
            </label>
            <span className={`text-xs font-mono font-medium ${charCount > MAX_CHARS ? 'text-rose-600 dark:text-rose-400 font-bold' : 'text-slate-600 dark:text-slate-400'}`}>
              {charCount.toLocaleString()} / {MAX_CHARS.toLocaleString()} chars
            </span>
          </div>

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste your study material, lecture notes, or chapter here..."
            rows={10}
            className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl p-3.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-600 dark:placeholder:text-slate-400 outline-none focus:border-indigo-500 transition-colors resize-y leading-relaxed font-sans"
          />

          {/* Quick Settings */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-500" />
              <span>Summary Configuration</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Length
                </label>
                <select
                  value={length}
                  onChange={(e) => setLength(e.target.value as any)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500"
                >
                  <option value="Very Short">Very Short (Quick overview)</option>
                  <option value="Short">Short (Core essentials)</option>
                  <option value="Medium">Medium (Balanced)</option>
                  <option value="Detailed">Detailed (In-depth)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Format
                </label>
                <select
                  value={format}
                  onChange={(e) => setFormat(e.target.value as any)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500"
                >
                  <option value="Key Points">Key Points</option>
                  <option value="Bullet Points">Bullet Points</option>
                  <option value="Paragraph">Paragraph</option>
                  <option value="Study Notes">Study Notes</option>
                </select>
              </div>
            </div>

            {/* Checkboxes */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 text-xs text-slate-700 dark:text-slate-300">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeTerms}
                  onChange={(e) => setIncludeTerms(e.target.checked)}
                  className="rounded text-indigo-600 focus:ring-indigo-500 border-slate-300"
                />
                <span>Key Terms</span>
              </label>

              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeDefinitions}
                  onChange={(e) => setIncludeDefinitions(e.target.checked)}
                  className="rounded text-indigo-600 focus:ring-indigo-500 border-slate-300"
                />
                <span>Definitions</span>
              </label>

              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeExamPoints}
                  onChange={(e) => setIncludeExamPoints(e.target.checked)}
                  className="rounded text-indigo-600 focus:ring-indigo-500 border-slate-300"
                />
                <span>Exam Points</span>
              </label>
            </div>
          </div>

          <div className="flex items-center justify-between pt-3">
            <button
              type="button"
              onClick={handleClear}
              disabled={!text && !result}
              className="px-3 py-2 text-xs font-medium text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors disabled:opacity-40"
            >
              Clear Text
            </button>

            <button
              type="button"
              onClick={handleGenerate}
              disabled={loading || !text.trim() || charCount > MAX_CHARS}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white shadow-xs transition-colors disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              <span>{loading ? 'Summarizing...' : 'Generate Summary'}</span>
            </button>
          </div>
        </div>
      }
      outputSection={
        <div className="space-y-4">
          {error && <ToolErrorState error={error} onRetry={handleGenerate} />}

          {loading && (
            <ToolLoadingState
              toolName="AI Summarizer"
              stepDescription="Synthesizing paragraphs, cataloging terminology, and extracting high-yield exam takeaways..."
              thinkingMode={settings.highThinkingEnabled}
            />
          )}

          {!loading && !error && !result && (
            <ToolEmptyState
              icon={BookOpen}
              title="Ready to Summarize"
              description="Paste any reading assignment, lecture transcript, or study material to produce an organized academic summary."
              tips={[
                'Preserves formulas and equations accurately',
                'Extracts exam-tested points automatically',
                'Outputs in English, Urdu, or Roman Urdu based on settings',
              ]}
            />
          )}

          {!loading && result && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-6 shadow-xs">
              {/* Output Action Bar */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Summary Result
                </span>
                <ToolActionButtons
                  onCopy={handleCopy}
                  onSave={handleSaveToStudy}
                  onDownloadTxt={handleDownloadTxt}
                  onRegenerate={handleGenerate}
                  isSaved={isSaved}
                />
              </div>

              {/* Main Summary */}
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-2">
                  Summary
                </h3>
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-slate-800 dark:text-slate-200 text-sm leading-relaxed whitespace-pre-line border border-slate-200/60 dark:border-slate-700/60">
                  {result.summary}
                </div>
              </div>

              {/* Key Points */}
              {result.keyPoints && result.keyPoints.length > 0 && (
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-2">
                    Key Points
                  </h3>
                  <ul className="space-y-2">
                    {result.keyPoints.map((point, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-2 shrink-0" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Important Terms */}
              {result.importantTerms && result.importantTerms.length > 0 && (
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-2">
                    Important Terms & Definitions
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {result.importantTerms.map((item, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-indigo-50/50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/40 text-xs"
                      >
                        <span className="font-bold text-indigo-900 dark:text-indigo-200 block mb-0.5">
                          {item.term}
                        </span>
                        <span className="text-slate-600 dark:text-slate-400">
                          {item.definition}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Exam Points */}
              {result.examPoints && result.examPoints.length > 0 && (
                <div>
                  <h3 className="text-sm font-bold text-amber-600 dark:text-amber-400 mb-2 flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4" />
                    <span>High-Yield Exam Focus</span>
                  </h3>
                  <ul className="space-y-2">
                    {result.examPoints.map((point, idx) => (
                      <li
                        key={idx}
                        className="p-3 rounded-xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-900/40 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2"
                      >
                        <span className="shrink-0">🎯</span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      }
    />
  );
};
