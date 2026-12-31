import React, { useState } from 'react';
import {
  BookMarked,
  Sparkles,
  Table,
  ListOrdered,
  AlertCircle,
  ArrowRight,
  Download,
  Copy,
  Layers,
  Scale,
  Search,
} from 'lucide-react';
import { AcademicSettings, LiteratureReviewData } from '../../types';
import { sendAcademicTool } from '../../services/api';
import { ToolHeader } from '../../components/tools/ToolHeader';
import { ToolLayout } from '../../components/tools/ToolLayout';
import { ToolActionButtons } from '../../components/tools/ToolActionButtons';
import { ToolEmptyState } from '../../components/tools/ToolEmptyState';
import { ToolLoadingState } from '../../components/tools/ToolLoadingState';
import { ToolErrorState } from '../../components/tools/ToolErrorState';

interface LiteratureReviewPageProps {
  settings: AcademicSettings;
  onRefreshData?: () => Promise<void>;
}

export const LiteratureReviewPage: React.FC<LiteratureReviewPageProps> = ({ settings }) => {
  const [topic, setTopic] = useState('');
  const [studiesText, setStudiesText] = useState('');
  const [themesText, setThemesText] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<LiteratureReviewData | null>(null);

  const handleGenerate = async () => {
    if (!topic.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const response = await sendAcademicTool<LiteratureReviewData>({
        tool: 'literature_review',
        input: {
          topic: topic.trim(),
          studiesText: studiesText.trim(),
          themesText: themesText.trim(),
        },
        academicLevel: settings.academicLevel,
        subject: settings.subject,
        language: settings.language,
        responseStyle: settings.responseStyle,
        thinkingMode: true,
      });

      setResult(response.data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to synthesize literature review.');
    } finally {
      setLoading(false);
    }
  };

  const exportMarkdown = result
    ? `# Literature Review: ${result.topic}

## Synthesis
${result.thematicSynthesis}

## Comparison Matrix
| Study / Source | Year | Topic | Method | Key Finding | Limitations | Relevance |
|---|---|---|---|---|---|---|
${result.matrix?.map((m) => `| ${m.study} | ${m.year} | ${m.topic} | ${m.method} | ${m.keyFinding} | ${m.limitations} | ${m.relevance} |`).join('\n')}

## Literature Gaps
${result.identifiedGaps?.map((g) => `- ${g}`).join('\n')}

## Academic Debates & Contradictions
${result.debatesInField?.map((d) => `- ${d}`).join('\n')}

## Methodological Trends
${result.methodologicalTrends?.map((t) => `- ${t}`).join('\n')}

## Recommendations
${result.futureResearchDirections?.map((r) => `- ${r}`).join('\n')}`
    : '';

  const downloadCSV = () => {
    if (!result?.matrix) return;
    const headers = ['Study', 'Year', 'Topic', 'Method', 'Key Finding', 'Limitations', 'Relevance'];
    const rows = result.matrix.map((r) => [
      `"${r.study.replace(/"/g, '""')}"`,
      `"${r.year}"`,
      `"${r.topic.replace(/"/g, '""')}"`,
      `"${r.method.replace(/"/g, '""')}"`,
      `"${r.keyFinding.replace(/"/g, '""')}"`,
      `"${r.limitations.replace(/"/g, '""')}"`,
      `"${r.relevance.replace(/"/g, '""')}"`,
    ]);
    const csvContent = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `literature_matrix_${result.topic.replace(/\s+/g, '_').toLowerCase()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <ToolLayout
      header={
        <ToolHeader
          title="Literature Review & Matrix"
          tagline="Synthesize cross-study thematic findings, generate comparison matrices, and uncover gaps in the literature."
          icon={BookMarked}
          badgeText="Synthesis & Matrix"
          academicLevel={settings.academicLevel}
          subject={settings.subject}
        />
      }
      inputSection={
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800">
            <BookMarked className="w-4 h-4 text-pink-600" />
            <span>Literature Parameters</span>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Review Topic / Scope <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={3}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Effectiveness of gamified micro-learning platforms in STEM retention"
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-600 transition-all resize-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Specific Studies or Authors to Include (Optional)
            </label>
            <textarea
              rows={2}
              value={studiesText}
              onChange={(e) => setStudiesText(e.target.value)}
              placeholder="e.g. Chen et al. (2023), Hamari et al. (2014), Sailer & Homner (2020)"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-600 transition-all resize-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Specific Themes or Debates to Probe (Optional)
            </label>
            <textarea
              rows={2}
              value={themesText}
              onChange={(e) => setThemesText(e.target.value)}
              placeholder="e.g. Extrinsic vs. intrinsic motivation; Long-term vs. short-term retention"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-600 transition-all resize-none"
            />
          </div>

          <button
            type="button"
            disabled={loading || !topic.trim()}
            onClick={handleGenerate}
            className="w-full py-3 px-4 rounded-xl bg-pink-600 hover:bg-pink-700 disabled:opacity-50 text-white text-xs sm:text-sm font-semibold transition-all shadow-sm flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Synthesizing Literature Review...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Synthesize Literature</span>
              </>
            )}
          </button>
        </div>
      }
      outputSection={
        <div className="space-y-6">
          {loading && <ToolLoadingState message="Extracting themes, cross-comparing studies, and identifying literature gaps..." />}
          {error && <ToolErrorState message={error} onRetry={handleGenerate} />}

          {!loading && !error && !result && (
            <ToolEmptyState
              title="Build Your Literature Synthesis"
              description="Enter your research topic. Academic Hub AI will summarize prominent theoretical frameworks, generate a cross-study comparison matrix, and pinpoint critical gaps in existing scholarship."
              icon={BookMarked}
            />
          )}

          {!loading && !error && result && (
            <div className="space-y-6">
              {/* Actions Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Literature Matrix & Synthesis
                  </h3>
                  <p className="text-xs text-slate-500">
                    {result.matrix?.length || 0} Studies / Pillars Analyzed
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={downloadCSV}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5 text-pink-600" />
                    <span>Export CSV</span>
                  </button>
                  <ToolActionButtons textToCopy={exportMarkdown} />
                </div>
              </div>

              {/* Thematic Synthesis */}
              <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-pink-600 dark:text-pink-400 uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Thematic Synthesis</span>
                </div>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {result.thematicSynthesis}
                </p>
              </div>

              {/* Comparison Matrix Table */}
              <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                    <Table className="w-4 h-4 text-pink-600" />
                    <span>Literature Comparison Matrix</span>
                  </div>
                </div>

                <div className="overflow-x-auto -mx-5 px-5">
                  <table className="w-full text-left text-xs border-collapse min-w-[700px]">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                        <th className="py-2.5 px-3 font-semibold">Study / Author</th>
                        <th className="py-2.5 px-3 font-semibold">Year</th>
                        <th className="py-2.5 px-3 font-semibold">Methodology</th>
                        <th className="py-2.5 px-3 font-semibold">Key Finding</th>
                        <th className="py-2.5 px-3 font-semibold">Limitations</th>
                        <th className="py-2.5 px-3 font-semibold">Relevance</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                      {result.matrix?.map((row, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                          <td className="py-3 px-3 font-bold text-slate-900 dark:text-white">
                            {row.study}
                          </td>
                          <td className="py-3 px-3 font-mono text-slate-500">{row.year}</td>
                          <td className="py-3 px-3">{row.method}</td>
                          <td className="py-3 px-3 leading-relaxed">{row.keyFinding}</td>
                          <td className="py-3 px-3 text-slate-500 leading-relaxed">{row.limitations}</td>
                          <td className="py-3 px-3 text-pink-600 dark:text-pink-400 font-medium">{row.relevance}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Literature Gaps & Debates */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                    <Search className="w-3.5 h-3.5" />
                    <span>Identified Gaps in Literature</span>
                  </div>
                  <ul className="space-y-2">
                    {result.identifiedGaps?.map((gap, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0 mt-2" />
                        <span>{gap}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider">
                    <Scale className="w-3.5 h-3.5" />
                    <span>Contradictions & Scholarly Debates</span>
                  </div>
                  <ul className="space-y-2">
                    {result.debatesInField?.map((debate, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0 mt-2" />
                        <span>{debate}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Recommendations */}
              {result.futureResearchDirections && result.futureResearchDirections.length > 0 && (
                <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
                  <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                    Recommendations for Your Research
                  </h4>
                  <ul className="space-y-1.5 list-disc list-inside text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                    {result.futureResearchDirections.map((dir, i) => (
                      <li key={i}>{dir}</li>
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
