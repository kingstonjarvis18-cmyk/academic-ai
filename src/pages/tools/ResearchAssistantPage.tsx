import React, { useState, useEffect } from 'react';
import {
  Compass,
  Sparkles,
  HelpCircle,
  Target,
  Layers,
  Key,
  Tag,
  Lightbulb,
  AlertTriangle,
  Copy,
  Bookmark,
  Check,
  Trash2,
  Share2,
} from 'lucide-react';
import { AcademicSettings, ResearchTopicAnalysis, ResearchSessionRecord } from '../../types';
import { sendAcademicTool } from '../../services/api';
import { saveResearchSession, getAllResearchSessions, deleteResearchSession } from '../../storage/research';
import { ToolHeader } from '../../components/tools/ToolHeader';
import { ToolLayout } from '../../components/tools/ToolLayout';
import { ToolActionButtons } from '../../components/tools/ToolActionButtons';
import { ToolEmptyState } from '../../components/tools/ToolEmptyState';
import { ToolLoadingState } from '../../components/tools/ToolLoadingState';
import { ToolErrorState } from '../../components/tools/ToolErrorState';

interface ResearchAssistantPageProps {
  settings: AcademicSettings;
  onRefreshData?: () => Promise<void>;
}

export const ResearchAssistantPage: React.FC<ResearchAssistantPageProps> = ({ settings }) => {
  const [topic, setTopic] = useState('');
  const [researchArea, setResearchArea] = useState('');
  const [depth, setDepth] = useState<'Introductory' | 'Standard' | 'Deep Academic'>('Standard');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ResearchTopicAnalysis | null>(null);
  const [isSaved, setIsSaved] = useState(false);

  // History state
  const [historyTab, setHistoryTab] = useState<'generator' | 'history'>('generator');
  const [savedSessions, setSavedSessions] = useState<ResearchSessionRecord[]>([]);

  const loadSavedSessions = async () => {
    try {
      const records = await getAllResearchSessions();
      setSavedSessions(records);
    } catch (err) {
      console.error('Failed to load saved research sessions:', err);
    }
  };

  useEffect(() => {
    loadSavedSessions();
  }, []);

  const handleGenerate = async () => {
    if (!topic.trim()) return;

    setLoading(true);
    setError(null);
    setIsSaved(false);

    try {
      const response = await sendAcademicTool<ResearchTopicAnalysis>({
        tool: 'research_assistant',
        input: {
          topic: topic.trim(),
          researchArea: researchArea.trim(),
          depth,
        },
        academicLevel: settings.academicLevel,
        subject: settings.subject,
        language: settings.language,
        responseStyle: settings.responseStyle,
        thinkingMode: true,
      });

      setResult(response.data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to formulate research inquiry.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSession = async () => {
    if (!result) return;
    try {
      const record: ResearchSessionRecord = {
        id: `res_${Date.now()}`,
        title: result.topic || topic,
        topic: topic.trim(),
        subject: settings.subject,
        analysis: result,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      await saveResearchSession(record);
      setIsSaved(true);
      await loadSavedSessions();
    } catch (err) {
      console.error('Failed to save research session:', err);
    }
  };

  const handleDeleteSession = async (id: string) => {
    if (window.confirm('Delete this research session?')) {
      await deleteResearchSession(id);
      await loadSavedSessions();
    }
  };

  const getQuestionTypeBadge = (type: string) => {
    switch (type) {
      case 'Main':
        return 'bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800';
      case 'Comparative':
        return 'bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800';
      case 'Cause/Effect':
        return 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800';
      default:
        return 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700';
    }
  };

  const exportText = result
    ? `# Research Analysis: ${result.topic}
Level: ${settings.academicLevel} | Subject: ${settings.subject}

## Topic Interpretation
${result.topicInterpretation}

## Research Questions
${result.researchQuestions?.map((q, i) => `${i + 1}. [${q.type}] ${q.question}\n   Rationale: ${q.rationale}`).join('\n')}

## Research Objectives
${result.researchObjectives?.map((o, i) => `${i + 1}. ${o.objective} (Aligned: ${o.alignedQuestion})`).join('\n')}

## Key Variables
- Independent: ${result.keyVariables?.independent?.join(', ') || 'N/A'}
- Dependent: ${result.keyVariables?.dependent?.join(', ') || 'N/A'}
- Control: ${result.keyVariables?.control?.join(', ') || 'N/A'}

## Keywords & Related Concepts
Keywords: ${result.researchKeywords?.join(', ')}
Related Concepts: ${result.relatedConcepts?.join(', ')}

## Possible Thesis Directions
${result.possibleThesisDirections?.map((t, i) => `${i + 1}. ${t}`).join('\n')}

## Scope & Boundaries
- Inclusions: ${result.researchScope?.inclusions?.join(', ')}
- Exclusions: ${result.researchScope?.exclusions?.join(', ')}
- Boundaries: ${result.researchScope?.boundaries}`
    : '';

  return (
    <ToolLayout
      activeTab={historyTab}
      onTabChange={setHistoryTab}
      historyCount={savedSessions.length}
      header={
        <ToolHeader
          title="Research Assistant"
          tagline="Transition from an abstract topic idea into an academically structured research direction."
          icon={Compass}
          badgeText="Topic & Scope Analysis"
          academicLevel={settings.academicLevel}
          subject={settings.subject}
        />
      }
      historySection={
        <div className="space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Saved Research Sessions</h2>
          {savedSessions.length === 0 ? (
            <div className="text-center py-12 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
              <Compass className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-600 mb-2" />
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No saved sessions yet</p>
              <p className="text-xs text-slate-500 mt-1">Formulate a research topic and click "Save Session" to store it locally.</p>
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
                    {rec.analysis?.topicInterpretation}
                  </p>
                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400">
                      {new Date(rec.updatedAt || rec.createdAt).toLocaleDateString()}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        if (rec.analysis) {
                          setResult(rec.analysis);
                          setTopic(rec.topic);
                          setHistoryTab('generator');
                        }
                      }}
                      className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      Load into Editor →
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
            <Compass className="w-4 h-4 text-indigo-600" />
            <span>Research Parameters</span>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Proposed Research Topic <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={3}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. The impact of large language models on undergraduate critical thinking in computer science"
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all resize-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Specific Research Subfield / Context (Optional)
            </label>
            <input
              type="text"
              value={researchArea}
              onChange={(e) => setResearchArea(e.target.value)}
              placeholder="e.g. Higher Education Pedagogy, South Asian Universities"
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Analytical Rigor & Depth
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['Introductory', 'Standard', 'Deep Academic'] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDepth(d)}
                  className={`py-2 px-2 text-xs font-semibold rounded-xl border transition-all text-center ${
                    depth === d
                      ? 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-500 text-indigo-700 dark:text-indigo-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            disabled={loading || !topic.trim()}
            onClick={handleGenerate}
            className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs sm:text-sm font-semibold transition-all shadow-sm flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Formulating Academic Analysis...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Formulate Research Analysis</span>
              </>
            )}
          </button>
        </div>
      }
      outputSection={
        <div className="space-y-6">
          {loading && <ToolLoadingState message="Conducting academic topic analysis and variable modeling..." />}
          {error && <ToolErrorState message={error} onRetry={handleGenerate} />}

          {!loading && !error && !result && (
            <ToolEmptyState
              title="Formulate Your Research Inquiry"
              description="Enter a broad or specific research idea. Academic Hub AI will interpret the topic, suggest distinct subfields, formulate categorized research questions, specify SMART objectives, and define key variables."
              icon={Compass}
            />
          )}

          {!loading && !error && result && (
            <div className="space-y-6">
              {/* Actions Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Analysis Ready</h3>
                  <p className="text-xs text-slate-500">6 Research Question types formulated</p>
                </div>
                <div className="flex items-center gap-2">
                  <ToolActionButtons
                    textToCopy={exportText}
                    onSave={handleSaveSession}
                    isSaved={isSaved}
                    saveLabel={isSaved ? 'Saved to Library' : 'Save Session'}
                  />
                </div>
              </div>

              {/* Topic Interpretation */}
              <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                  <Lightbulb className="w-3.5 h-3.5" />
                  <span>Topic Interpretation & Significance</span>
                </div>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {result.topicInterpretation}
                </p>
                {result.possibleResearchAreas && result.possibleResearchAreas.length > 0 && (
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-semibold text-slate-500">Suggested Subfields:</span>
                    {result.possibleResearchAreas.map((area, i) => (
                      <span key={i} className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        {area}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Categorized Research Questions */}
              <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                    <HelpCircle className="w-4 h-4 text-indigo-600" />
                    <span>Categorized Research Questions</span>
                  </div>
                  <span className="text-xs text-slate-400">{result.researchQuestions?.length || 0} Questions</span>
                </div>

                <div className="space-y-3">
                  {result.researchQuestions?.map((rq, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-1.5"
                    >
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 text-[10px] font-bold rounded-md border ${getQuestionTypeBadge(rq.type)}`}>
                          {rq.type}
                        </span>
                        <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                          {rq.question}
                        </p>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 pl-1 leading-relaxed">
                        <span className="font-medium text-slate-600 dark:text-slate-300">Rationale: </span>
                        {rq.rationale}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Research Objectives */}
              {result.researchObjectives && result.researchObjectives.length > 0 && (
                <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                    <Target className="w-4 h-4 text-emerald-600" />
                    <span>SMART Research Objectives</span>
                  </div>
                  <div className="space-y-2">
                    {result.researchObjectives.map((obj, i) => (
                      <div key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                        <span className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                          {i + 1}
                        </span>
                        <div>
                          <p className="font-medium text-slate-900 dark:text-white">{obj.objective}</p>
                          <p className="text-xs text-slate-500">Aligned with: {obj.alignedQuestion}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Key Variables Grid */}
              {result.keyVariables && (
                <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                    <Layers className="w-4 h-4 text-purple-600" />
                    <span>Key Research Variables</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800">
                      <span className="text-[11px] font-bold text-purple-700 dark:text-purple-300 block mb-1">
                        Independent Variables
                      </span>
                      <ul className="text-xs text-slate-600 dark:text-slate-400 space-y-1 list-disc list-inside">
                        {result.keyVariables.independent?.map((v, i) => (
                          <li key={i}>{v}</li>
                        )) || <li>None specified</li>}
                      </ul>
                    </div>
                    <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800">
                      <span className="text-[11px] font-bold text-indigo-700 dark:text-indigo-300 block mb-1">
                        Dependent Variables
                      </span>
                      <ul className="text-xs text-slate-600 dark:text-slate-400 space-y-1 list-disc list-inside">
                        {result.keyVariables.dependent?.map((v, i) => (
                          <li key={i}>{v}</li>
                        )) || <li>None specified</li>}
                      </ul>
                    </div>
                    <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800">
                      <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">
                        Control Variables
                      </span>
                      <ul className="text-xs text-slate-600 dark:text-slate-400 space-y-1 list-disc list-inside">
                        {result.keyVariables.control?.map((v, i) => (
                          <li key={i}>{v}</li>
                        )) || <li>None specified</li>}
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              {/* Keywords & Scope */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200">
                    <Key className="w-3.5 h-3.5 text-amber-500" />
                    <span>Search Keywords for Scholar/IEEE</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {result.researchKeywords?.map((kw, i) => (
                      <span key={i} className="px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200/50 dark:border-amber-800/50 text-xs font-mono">
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200">
                    <Tag className="w-3.5 h-3.5 text-indigo-500" />
                    <span>Related Conceptual Fields</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {result.relatedConcepts?.map((rc, i) => (
                      <span key={i} className="px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200/50 dark:border-indigo-800/50 text-xs">
                        {rc}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Scope & Boundaries */}
              {result.researchScope && (
                <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                  <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                    Scope Inclusions & Exclusions
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div className="space-y-1">
                      <span className="font-semibold text-emerald-600 dark:text-emerald-400">Included Aspects:</span>
                      <ul className="list-disc list-inside text-slate-600 dark:text-slate-400 space-y-0.5">
                        {result.researchScope.inclusions?.map((inc, i) => (
                          <li key={i}>{inc}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="space-y-1">
                      <span className="font-semibold text-rose-600 dark:text-rose-400">Explicit Exclusions:</span>
                      <ul className="list-disc list-inside text-slate-600 dark:text-slate-400 space-y-0.5">
                        {result.researchScope.exclusions?.map((exc, i) => (
                          <li key={i}>{exc}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  {result.researchScope.boundaries && (
                    <p className="text-xs text-slate-500 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <span className="font-semibold text-slate-600 dark:text-slate-300">Boundaries: </span>
                      {result.researchScope.boundaries}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      }
    />
  );
};
