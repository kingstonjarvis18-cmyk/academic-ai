import React, { useState } from 'react';
import {
  FileSpreadsheet,
  Sparkles,
  Layers,
  AlertCircle,
  CheckCircle2,
  ListOrdered,
  FileText,
  SlidersHorizontal,
  Lightbulb,
  Copy,
  Info,
} from 'lucide-react';
import { AcademicSettings, ResearchPaperStructureData } from '../../types';
import { sendAcademicTool } from '../../services/api';
import { ToolHeader } from '../../components/tools/ToolHeader';
import { ToolLayout } from '../../components/tools/ToolLayout';
import { ToolActionButtons } from '../../components/tools/ToolActionButtons';
import { ToolEmptyState } from '../../components/tools/ToolEmptyState';
import { ToolLoadingState } from '../../components/tools/ToolLoadingState';
import { ToolErrorState } from '../../components/tools/ToolErrorState';

interface ResearchPaperPageProps {
  settings: AcademicSettings;
  onRefreshData?: () => Promise<void>;
}

export const ResearchPaperPage: React.FC<ResearchPaperPageProps> = ({ settings }) => {
  const [activeTab, setActiveTab] = useState<'outline' | 'abstract'>('outline');

  // Input states
  const [topic, setTopic] = useState('');
  const [paperType, setPaperType] = useState<'IMRaD' | 'Humanities Essay' | 'Engineering/CS Report' | 'Case Study' | 'Review Article'>('IMRaD');
  const [targetWordCount, setTargetWordCount] = useState('3000');

  // Abstract Assistant states
  const [abstractMode, setAbstractMode] = useState<'Generate' | 'Improve' | 'Simplify' | 'Make Academic' | 'Shorten'>('Generate');
  const [existingAbstract, setExistingAbstract] = useState('');
  const [findingsNotes, setFindingsNotes] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ResearchPaperStructureData | null>(null);

  const handleGenerate = async () => {
    if (!topic.trim() && !existingAbstract.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const response = await sendAcademicTool<ResearchPaperStructureData>({
        tool: 'research_paper',
        input: {
          topic: topic.trim() || 'Academic Study',
          paperType,
          targetWordCount: parseInt(targetWordCount, 10) || 3000,
          abstractMode,
          existingAbstract: existingAbstract.trim(),
          findingsNotes: findingsNotes.trim(),
        },
        academicLevel: settings.academicLevel,
        subject: settings.subject,
        language: settings.language,
        responseStyle: settings.responseStyle,
        thinkingMode: true,
      });

      setResult(response.data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to generate paper outline or abstract.');
    } finally {
      setLoading(false);
    }
  };

  const exportText = result
    ? `# Academic Paper Structure: ${result.topic}
Type: ${result.paperType} | Estimated Words: ${result.totalEstimatedWords}

${result.abstract ? `## Abstract (${result.abstract.wordCount} words)\n${result.abstract.text}\n` : ''}

## Section Outline
${result.sections?.map((s) => `### ${s.title} (${s.recommendedWordCount} words / ${s.percentage}% of paper)
Purpose: ${s.purpose}

Content Checklist:
${s.contentChecklist?.map((c) => `- [ ] ${c}`).join('\n')}

Common Pitfalls to Avoid:
${s.commonPitfalls?.map((p) => `- ${p}`).join('\n')}

Academic Transition Phrasing:
${s.academicPhrases?.map((ph) => `"${ph}"`).join(', ')}
`).join('\n')}`
    : '';

  return (
    <ToolLayout
      header={
        <ToolHeader
          title="Paper Structuring & Abstract"
          tagline="Design discipline-specific academic outlines and generate or refine rigorous abstracts."
          icon={FileSpreadsheet}
          badgeText="Structure & Writing"
          academicLevel={settings.academicLevel}
          subject={settings.subject}
        />
      }
      inputSection={
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
          {/* Sub-mode Toggle */}
          <div className="flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
            <button
              type="button"
              onClick={() => setActiveTab('outline')}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                activeTab === 'outline'
                  ? 'bg-white dark:bg-slate-900 text-amber-600 dark:text-amber-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Paper Section Outliner
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('abstract')}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                activeTab === 'abstract'
                  ? 'bg-white dark:bg-slate-900 text-amber-600 dark:text-amber-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Abstract Assistant (5 Modes)
            </button>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Paper Topic or Working Title <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={2}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Comparative performance of transformer attention mechanisms in edge computing environments"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600 transition-all resize-none"
            />
          </div>

          {activeTab === 'outline' && (
            <>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Target Paper Architecture
                </label>
                <select
                  value={paperType}
                  onChange={(e) => setPaperType(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600"
                >
                  <option value="IMRaD">IMRaD (Intro, Methods, Results, and Discussion - Science/Med)</option>
                  <option value="Humanities Essay">Humanities Thematic / Argumentative Essay</option>
                  <option value="Engineering/CS Report">Engineering / Computer Science System Report</option>
                  <option value="Case Study">Qualitative Case Study Format</option>
                  <option value="Review Article">Literature Review / Synthesis Article</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Target Total Word Count
                </label>
                <input
                  type="number"
                  value={targetWordCount}
                  onChange={(e) => setTargetWordCount(e.target.value)}
                  placeholder="3000"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600"
                />
              </div>
            </>
          )}

          {activeTab === 'abstract' && (
            <>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Abstract Enhancement Mode
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  {(['Generate', 'Improve', 'Simplify', 'Make Academic', 'Shorten'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setAbstractMode(m)}
                      className={`py-1.5 px-2 text-xs font-medium rounded-lg border transition-all text-center ${
                        abstractMode === m
                          ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-500 text-amber-700 dark:text-amber-300 font-semibold'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              {abstractMode !== 'Generate' && (
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Existing Abstract Draft
                  </label>
                  <textarea
                    rows={3}
                    value={existingAbstract}
                    onChange={(e) => setExistingAbstract(e.target.value)}
                    placeholder="Paste your current draft here to refine..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600"
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Key Findings / Empirical Results (Student Provided)
                </label>
                <textarea
                  rows={2}
                  value={findingsNotes}
                  onChange={(e) => setFindingsNotes(e.target.value)}
                  placeholder="e.g. Model showed 14% latency reduction with 0.8% accuracy trade-off on edge TPU"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600"
                />
              </div>

              <div className="p-3 bg-amber-50/50 dark:bg-amber-950/20 rounded-xl border border-amber-100 dark:border-amber-900/30 text-[11px] text-amber-800 dark:text-amber-300 flex items-start gap-2">
                <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <p>
                  Academic Hub AI structures your abstract without fabricating metrics. Any data or percentages you provide will be integrated directly.
                </p>
              </div>
            </>
          )}

          <button
            type="button"
            disabled={loading || (!topic.trim() && !existingAbstract.trim())}
            onClick={handleGenerate}
            className="w-full py-3 px-4 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white text-xs sm:text-sm font-semibold transition-all shadow-sm flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Processing Paper Structure...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>{activeTab === 'outline' ? 'Generate Section Outline' : 'Process Abstract'}</span>
              </>
            )}
          </button>
        </div>
      }
      outputSection={
        <div className="space-y-6">
          {loading && <ToolLoadingState message="Formatting academic sections, word allocations, and abstract refinements..." />}
          {error && <ToolErrorState message={error} onRetry={handleGenerate} />}

          {!loading && !error && !result && (
            <ToolEmptyState
              title="Design Your Paper Blueprint"
              description="Select your discipline architecture and word count. Academic Hub AI will provide exact section targets, checklists, common pitfalls, transition phrases, and abstract drafting."
              icon={FileSpreadsheet}
            />
          )}

          {!loading && !error && result && (
            <div className="space-y-6">
              {/* Header Info */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 text-xs font-bold rounded-md bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300">
                      {result.paperType}
                    </span>
                    <span className="text-xs text-slate-500 font-medium">
                      Target: ~{result.totalEstimatedWords} words
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-1">
                    {result.topic}
                  </h3>
                </div>
                <ToolActionButtons textToCopy={exportText} />
              </div>

              {/* Abstract Card */}
              {result.abstract && (
                <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Synthesized Academic Abstract</span>
                    </div>
                    <span className="text-xs text-slate-400 font-medium">
                      {result.abstract.wordCount} words
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed font-serif">
                    {result.abstract.text}
                  </p>
                </div>
              )}

              {/* Sections List */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  Detailed Section Blueprint
                </h4>
                {result.sections?.map((section, idx) => (
                  <div
                    key={idx}
                    className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-lg bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 text-xs font-bold flex items-center justify-center">
                          {idx + 1}
                        </span>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                          {section.title}
                        </h4>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-medium">
                          ~{section.recommendedWordCount} words
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-bold">
                          {section.percentage}%
                        </span>
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {section.purpose}
                    </p>

                    {/* Checklist & Pitfalls Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                      <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 text-xs space-y-1.5">
                        <span className="font-bold text-emerald-700 dark:text-emerald-400 block">
                          Essential Inclusions:
                        </span>
                        <ul className="space-y-1">
                          {section.contentChecklist?.map((item, i) => (
                            <li key={i} className="flex items-start gap-1.5 text-slate-600 dark:text-slate-400">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 text-xs space-y-1.5">
                        <span className="font-bold text-rose-700 dark:text-rose-400 block">
                          Pitfalls to Avoid:
                        </span>
                        <ul className="space-y-1">
                          {section.commonPitfalls?.map((item, i) => (
                            <li key={i} className="flex items-start gap-1.5 text-slate-600 dark:text-slate-400">
                              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0 mt-1.5" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Academic Phrasing */}
                    {section.academicPhrases && section.academicPhrases.length > 0 && (
                      <div className="pt-2">
                        <span className="text-[11px] font-semibold text-slate-500 block mb-1">
                          Recommended Academic Transition Phrases:
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {section.academicPhrases.map((phrase, i) => (
                            <span
                              key={i}
                              className="px-2 py-0.5 rounded-md bg-amber-50/60 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 border border-amber-200/50 dark:border-amber-900/30 text-[11px] italic"
                            >
                              "{phrase}"
                            </span>
                          ))}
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
