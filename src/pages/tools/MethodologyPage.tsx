import React, { useState } from 'react';
import {
  Binary,
  Sparkles,
  ShieldCheck,
  AlertTriangle,
  FileCheck2,
  Users,
  BarChart2,
  FileText,
  HelpCircle,
  Scale,
} from 'lucide-react';
import { AcademicSettings, ResearchMethodologyData } from '../../types';
import { sendAcademicTool } from '../../services/api';
import { ToolHeader } from '../../components/tools/ToolHeader';
import { ToolLayout } from '../../components/tools/ToolLayout';
import { ToolActionButtons } from '../../components/tools/ToolActionButtons';
import { ToolEmptyState } from '../../components/tools/ToolEmptyState';
import { ToolLoadingState } from '../../components/tools/ToolLoadingState';
import { ToolErrorState } from '../../components/tools/ToolErrorState';

interface MethodologyPageProps {
  settings: AcademicSettings;
  onRefreshData?: () => Promise<void>;
}

export const MethodologyPage: React.FC<MethodologyPageProps> = ({ settings }) => {
  const [topic, setTopic] = useState('');
  const [researchQuestions, setResearchQuestions] = useState('');
  const [researchObjectives, setResearchObjectives] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ResearchMethodologyData | null>(null);

  const handleGenerate = async () => {
    if (!topic.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const response = await sendAcademicTool<ResearchMethodologyData>({
        tool: 'research_methodology',
        input: {
          topic: topic.trim(),
          researchQuestions: researchQuestions.trim(),
          researchObjectives: researchObjectives.trim(),
        },
        academicLevel: settings.academicLevel,
        subject: settings.subject,
        language: settings.language,
        responseStyle: settings.responseStyle,
        thinkingMode: true,
      });

      setResult(response.data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to generate methodology framework.');
    } finally {
      setLoading(false);
    }
  };

  const exportText = result
    ? `# Research Methodology: ${result.topic}
Suggested Approach: ${result.suggestedApproach}
Design: ${result.researchDesign}

## Data Collection
${result.dataCollectionMethods?.map((m) => `- ${m}`).join('\n')}

## Sampling Considerations
${result.samplingConsiderations}

## Data Analysis
${result.dataAnalysisApproaches?.map((a) => `- ${a}`).join('\n')}

## Ethical Considerations
${result.ethicalConsiderations?.map((e) => `- ${e}`).join('\n')}

## Limitations
${result.potentialLimitations?.map((l) => `- ${l}`).join('\n')}

## Academic Note
${result.supervisorNote}`
    : '';

  return (
    <ToolLayout
      header={
        <ToolHeader
          title="Methodology Designer"
          tagline="Structure qualitative, quantitative, or mixed-methods frameworks, sampling, and ethical requirements."
          icon={Binary}
          badgeText="Research Design"
          academicLevel={settings.academicLevel}
          subject={settings.subject}
        />
      }
      inputSection={
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800">
            <Binary className="w-4 h-4 text-purple-600" />
            <span>Research Context</span>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Research Topic or Title <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={3}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Investigating algorithmic fairness in credit scoring models using semi-structured interviews and simulation"
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 transition-all resize-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Primary Research Questions (Optional)
            </label>
            <textarea
              rows={2}
              value={researchQuestions}
              onChange={(e) => setResearchQuestions(e.target.value)}
              placeholder="e.g. 1. How do disparities manifest? 2. What mitigations do risk officers recommend?"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 transition-all resize-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Primary Objectives (Optional)
            </label>
            <textarea
              rows={2}
              value={researchObjectives}
              onChange={(e) => setResearchObjectives(e.target.value)}
              placeholder="e.g. To benchmark existing models and conduct stakeholder interviews."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 transition-all resize-none"
            />
          </div>

          <button
            type="button"
            disabled={loading || !topic.trim()}
            onClick={handleGenerate}
            className="w-full py-3 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white text-xs sm:text-sm font-semibold transition-all shadow-sm flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Designing Methodology...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Generate Methodology</span>
              </>
            )}
          </button>
        </div>
      }
      outputSection={
        <div className="space-y-6">
          {loading && <ToolLoadingState message="Synthesizing research design, sampling protocols, and analytical procedures..." />}
          {error && <ToolErrorState message={error} onRetry={handleGenerate} />}

          {!loading && !error && !result && (
            <ToolEmptyState
              title="Design Your Research Methodology"
              description="Enter your project title or research questions. Academic Hub AI will suggest the appropriate methodological approach, instruments, sampling strategy, analytical tools, and essential ethics checklist."
              icon={Binary}
            />
          )}

          {!loading && !error && result && (
            <div className="space-y-6">
              {/* Header Info */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 text-xs font-bold rounded-md bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300">
                      {result.suggestedApproach} Approach
                    </span>
                    <span className="text-xs text-slate-500 font-medium">
                      Design: {result.researchDesign}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-1">
                    Methodology Framework
                  </h3>
                </div>
                <ToolActionButtons textToCopy={exportText} />
              </div>

              {/* Supervisor Advisory Note */}
              <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/40 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <div className="text-xs space-y-1">
                  <span className="font-bold text-amber-900 dark:text-amber-200">
                    Supervisor Advisory Notice
                  </span>
                  <p className="text-amber-800 dark:text-amber-300 leading-relaxed">
                    {result.supervisorNote}
                  </p>
                </div>
              </div>

              {/* Data Collection & Sampling */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider">
                    <FileCheck2 className="w-4 h-4" />
                    <span>Data Collection Methods</span>
                  </div>
                  <ul className="space-y-2">
                    {result.dataCollectionMethods?.map((m, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                        <span className="w-1.5 h-1.5 rounded-full bg-purple-500 shrink-0 mt-2" />
                        <span>{m}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                    <Users className="w-4 h-4" />
                    <span>Sampling Considerations</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {result.samplingConsiderations}
                  </p>
                </div>
              </div>

              {/* Data Analysis Approaches */}
              <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
                  <BarChart2 className="w-4 h-4" />
                  <span>Data Analysis Approaches</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {result.dataAnalysisApproaches?.map((approach, i) => (
                    <div
                      key={i}
                      className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200"
                    >
                      {approach}
                    </div>
                  ))}
                </div>
              </div>

              {/* Ethical Considerations */}
              <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                  <Scale className="w-4 h-4" />
                  <span>Ethical Protocol & Safeguards</span>
                </div>
                <div className="space-y-2">
                  {result.ethicalConsiderations?.map((ethic, i) => (
                    <div key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                      <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{ethic}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Limitations */}
              {result.potentialLimitations && result.potentialLimitations.length > 0 && (
                <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                    <AlertTriangle className="w-4 h-4 text-slate-500" />
                    <span>Potential Limitations to Address</span>
                  </div>
                  <ul className="space-y-1.5 list-disc list-inside text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                    {result.potentialLimitations.map((lim, i) => (
                      <li key={i}>{lim}</li>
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
