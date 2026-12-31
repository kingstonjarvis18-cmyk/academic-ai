import React, { useState } from 'react';
import {
  Quote,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  Copy,
  Check,
  Layers,
  BookOpen,
  Info,
  FileText,
} from 'lucide-react';
import { AcademicSettings, CitationResultData } from '../../types';
import { sendAcademicTool } from '../../services/api';
import { ToolHeader } from '../../components/tools/ToolHeader';
import { ToolLayout } from '../../components/tools/ToolLayout';
import { ToolActionButtons } from '../../components/tools/ToolActionButtons';
import { ToolEmptyState } from '../../components/tools/ToolEmptyState';
import { ToolLoadingState } from '../../components/tools/ToolLoadingState';
import { ToolErrorState } from '../../components/tools/ToolErrorState';

interface CitationAssistantPageProps {
  settings: AcademicSettings;
  onRefreshData?: () => Promise<void>;
}

export const CitationAssistantPage: React.FC<CitationAssistantPageProps> = ({ settings }) => {
  const [sourceInfo, setSourceInfo] = useState('');
  const [style, setStyle] = useState<'APA' | 'MLA' | 'Chicago' | 'Harvard' | 'IEEE'>('APA');
  const [sourceType, setSourceType] = useState<'Journal Article' | 'Book' | 'Website' | 'Conference' | 'Preprint'>('Journal Article');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CitationResultData | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleGenerate = async () => {
    if (!sourceInfo.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const response = await sendAcademicTool<CitationResultData>({
        tool: 'citation_assistant',
        input: {
          sourceInfo: sourceInfo.trim(),
          style,
          sourceType,
        },
        academicLevel: settings.academicLevel,
        subject: settings.subject,
        language: settings.language,
        responseStyle: settings.responseStyle,
      });

      setResult(response.data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to format citations.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyText = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const exportAllText = result
    ? `# Formatted Reference List (${result.style} Style)

${result.citations?.map((c) => `${c.fullBibliography}\nIn-Text: ${c.inTextParenthetical || c.inTextNarrative || ''}`).join('\n\n')}`
    : '';

  return (
    <ToolLayout
      header={
        <ToolHeader
          title="Citation Assistant"
          tagline="Format verified references in APA, MLA, Chicago, Harvard, and IEEE styles with validation alerts."
          icon={Quote}
          badgeText="Academic Referencing"
          academicLevel={settings.academicLevel}
          subject={settings.subject}
        />
      }
      inputSection={
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800">
            <Quote className="w-4 h-4 text-cyan-600" />
            <span>Citation Parameters</span>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Citation Style Standard
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
              {(['APA', 'MLA', 'Chicago', 'Harvard', 'IEEE'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStyle(s)}
                  className={`py-2 px-1 text-xs font-semibold rounded-xl border transition-all text-center ${
                    style === s
                      ? 'bg-cyan-50 dark:bg-cyan-950/40 border-cyan-500 text-cyan-700 dark:text-cyan-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Source Medium
            </label>
            <select
              value={sourceType}
              onChange={(e) => setSourceType(e.target.value as any)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-600"
            >
              <option value="Journal Article">Academic Journal Article</option>
              <option value="Book">Book or Book Chapter</option>
              <option value="Website">Official Website / Report</option>
              <option value="Conference">Conference Proceedings</option>
              <option value="Preprint">arXiv / SSRN Preprint</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Source Details, URL, DOI, or Messy Citation <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={4}
              value={sourceInfo}
              onChange={(e) => setSourceInfo(e.target.value)}
              placeholder="Paste author names, year, article title, journal, volume, DOI, or URL (e.g. Vaswani et al., 2017, Attention Is All You Need, NeurIPS, https://arxiv.org/abs/1706.03762)"
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-600 transition-all resize-none"
            />
          </div>

          <div className="p-3 bg-cyan-50/50 dark:bg-cyan-950/20 rounded-xl border border-cyan-100 dark:border-cyan-900/30 text-[11px] text-cyan-800 dark:text-cyan-300 flex items-start gap-2">
            <Info className="w-4 h-4 text-cyan-600 shrink-0 mt-0.5" />
            <p>
              Supports batch citations! Paste multiple entries separated by newlines to format an entire alphabetical reference list.
            </p>
          </div>

          <button
            type="button"
            disabled={loading || !sourceInfo.trim()}
            onClick={handleGenerate}
            className="w-full py-3 px-4 rounded-xl bg-cyan-600 hover:bg-cyan-700 disabled:opacity-50 text-white text-xs sm:text-sm font-semibold transition-all shadow-sm flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Formatting & Validating...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Generate Verified Citation</span>
              </>
            )}
          </button>
        </div>
      }
      outputSection={
        <div className="space-y-6">
          {loading && <ToolLoadingState message="Checking citation manual rules, in-text requirements, and missing fields..." />}
          {error && <ToolErrorState message={error} onRetry={handleGenerate} />}

          {!loading && !error && !result && (
            <ToolEmptyState
              title="Generate Precise Academic Citations"
              description="Paste raw source text, a title, DOI, or author names. Academic Hub AI will apply strict manual rules for APA 7, MLA 9, Chicago, Harvard, or IEEE with in-text and bibliography entries."
              icon={Quote}
            />
          )}

          {!loading && !error && result && (
            <div className="space-y-6">
              {/* Header Info */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div>
                  <span className="px-2.5 py-0.5 text-xs font-bold rounded-md bg-cyan-100 dark:bg-cyan-950/60 text-cyan-700 dark:text-cyan-300">
                    {result.style} Format Standard
                  </span>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-1">
                    {result.citations?.length || 0} Citation{result.citations?.length === 1 ? '' : 's'} Formatted
                  </h3>
                </div>
                <ToolActionButtons textToCopy={exportAllText} />
              </div>

              {/* Citations List */}
              <div className="space-y-4">
                {result.citations?.map((cit, idx) => (
                  <div
                    key={idx}
                    className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4"
                  >
                    {/* Full Bibliography Entry */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                          Full Bibliography Entry
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopyText(cit.fullBibliography, idx * 10 + 1)}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-cyan-50 dark:hover:bg-cyan-950/40 text-slate-600 dark:text-slate-300 text-xs font-medium transition-colors flex items-center gap-1"
                        >
                          {copiedIndex === idx * 10 + 1 ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                              <span className="text-emerald-600">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy Entry</span>
                            </>
                          )}
                        </button>
                      </div>
                      <p className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white font-serif leading-relaxed select-all">
                        {cit.fullBibliography}
                      </p>
                    </div>

                    {/* In-Text Citations */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                      <div className="p-3 rounded-xl bg-slate-50/60 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 space-y-1">
                        <span className="text-[10px] font-bold text-slate-500 uppercase">
                          Parenthetical In-Text
                        </span>
                        <p className="text-xs font-mono font-medium text-cyan-700 dark:text-cyan-300">
                          {cit.inTextParenthetical || 'N/A'}
                        </p>
                      </div>

                      <div className="p-3 rounded-xl bg-slate-50/60 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 space-y-1">
                        <span className="text-[10px] font-bold text-slate-500 uppercase">
                          Narrative In-Text
                        </span>
                        <p className="text-xs font-mono font-medium text-indigo-700 dark:text-indigo-300">
                          {cit.inTextNarrative || 'N/A'}
                        </p>
                      </div>
                    </div>

                    {/* Rules Applied */}
                    {cit.rulesApplied && (
                      <p className="text-[11px] text-slate-500 leading-relaxed">
                        <span className="font-semibold text-slate-600 dark:text-slate-400">Rule applied: </span>
                        {cit.rulesApplied}
                      </p>
                    )}

                    {/* Missing Fields / Warnings */}
                    {cit.missingFields && cit.missingFields.length > 0 && (
                      <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/30 flex items-start gap-2 text-xs">
                        <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold text-amber-900 dark:text-amber-200">
                            Missing Information Checklist:
                          </span>
                          <p className="text-amber-800 dark:text-amber-300 mt-0.5">
                            Could not verify: {cit.missingFields.join(', ')}. Please confirm these elements before submitting.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      }
    />
  );
};
