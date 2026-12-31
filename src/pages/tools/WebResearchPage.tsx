import React, { useState, useEffect } from 'react';
import {
  Globe,
  Search,
  ExternalLink,
  ShieldCheck,
  Bookmark,
  Check,
  BookOpen,
  Sparkles,
  Layers,
  ArrowUpRight,
  Trash2,
  AlertCircle,
} from 'lucide-react';
import { AcademicSettings, ResearchSourceItem } from '../../types';
import { MarkdownRenderer } from '../../components/common/MarkdownRenderer';
import { sendAcademicTool } from '../../services/api';
import { saveResearchSource, getAllResearchSources, deleteResearchSource } from '../../storage/research';
import { ToolHeader } from '../../components/tools/ToolHeader';
import { ToolLayout } from '../../components/tools/ToolLayout';
import { ToolActionButtons } from '../../components/tools/ToolActionButtons';
import { ToolEmptyState } from '../../components/tools/ToolEmptyState';
import { ToolLoadingState } from '../../components/tools/ToolLoadingState';
import { ToolErrorState } from '../../components/tools/ToolErrorState';

interface WebResearchResult {
  query: string;
  topic?: string;
  answer: string;
  keyFindings: string[];
  sources: ResearchSourceItem[];
  furtherReading?: string[];
}

interface WebResearchPageProps {
  settings: AcademicSettings;
  onRefreshData?: () => Promise<void>;
}

export const WebResearchPage: React.FC<WebResearchPageProps> = ({ settings }) => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<WebResearchResult | null>(null);
  const [savedSourceIds, setSavedSourceIds] = useState<Set<string>>(new Set());

  // History / Saved Sources Tab
  const [activeTab, setActiveTab] = useState<'generator' | 'history'>('generator');
  const [allSavedSources, setAllSavedSources] = useState<ResearchSourceItem[]>([]);

  const loadSaved = async () => {
    try {
      const list = await getAllResearchSources();
      setAllSavedSources(list);
      setSavedSourceIds(new Set(list.map((s) => s.url)));
    } catch (err) {
      console.error('Failed to load saved sources:', err);
    }
  };

  useEffect(() => {
    loadSaved();
  }, []);

  const handleSearch = async (overrideQuery?: string) => {
    const q = overrideQuery || query;
    if (!q.trim()) return;

    if (overrideQuery) {
      setQuery(overrideQuery);
    }

    setLoading(true);
    setError(null);

    try {
      const response = await sendAcademicTool<WebResearchResult>({
        tool: 'web_research',
        input: { query: q.trim() },
        academicLevel: settings.academicLevel,
        subject: settings.subject,
        language: settings.language,
        responseStyle: settings.responseStyle,
      });

      setResult(response.data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Web research failed. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleSaveSource = async (source: ResearchSourceItem) => {
    try {
      if (savedSourceIds.has(source.url)) {
        // Find by URL and remove
        const item = allSavedSources.find((s) => s.url === source.url);
        if (item) {
          await deleteResearchSource(item.id);
        }
      } else {
        const toSave: ResearchSourceItem = {
          id: source.id || `src_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
          title: source.title,
          url: source.url,
          publisher: source.publisher,
          relevance: source.relevance,
          query: result?.query || query,
          sourceType: source.sourceType || 'Web',
          savedAt: Date.now(),
        };
        await saveResearchSource(toSave);
      }
      await loadSaved();
    } catch (err) {
      console.error('Failed to toggle source save:', err);
    }
  };

  const handleDeleteSavedSource = async (id: string) => {
    await deleteResearchSource(id);
    await loadSaved();
  };

  return (
    <ToolLayout
      activeTab={activeTab}
      onTabChange={setActiveTab}
      historyCount={allSavedSources.length}
      header={
        <ToolHeader
          title="Live Web Research"
          tagline="Search the live web with real Google grounding, extract verified sources, and get cited academic syntheses."
          icon={Globe}
          badgeText="Real-Time Grounding"
          academicLevel={settings.academicLevel}
          subject={settings.subject}
        />
      }
      historySection={
        <div className="space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Verified Sources Library</h2>
          {allSavedSources.length === 0 ? (
            <div className="text-center py-12 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
              <Globe className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-600 mb-2" />
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No saved sources yet</p>
              <p className="text-xs text-slate-500 mt-1">Bookmark sources from your research results to build a verified bibliography.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {allSavedSources.map((source) => (
                <div
                  key={source.id}
                  className="p-5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                        {source.publisher || 'Web Domain'}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteSavedSource(source.id)}
                        className="p-1 text-slate-400 hover:text-red-600 rounded-lg"
                        title="Remove"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-2">
                      {source.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">
                      {source.relevance}
                    </p>
                    {source.query && (
                      <p className="text-[11px] text-slate-400 mt-2">Query: "{source.query}"</p>
                    )}
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400">
                      {new Date(source.savedAt || Date.now()).toLocaleDateString()}
                    </span>
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
                    >
                      Visit Source <ExternalLink className="w-3.5 h-3.5" />
                    </a>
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
            <Search className="w-4 h-4 text-emerald-600" />
            <span>Academic Web Query</span>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Research Query <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={3}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. Recent advances in quantum key distribution and post-quantum cryptography standards"
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-all resize-none"
            />
          </div>

          <div className="p-3.5 bg-emerald-50/50 dark:bg-emerald-950/20 rounded-xl border border-emerald-100 dark:border-emerald-900/30 text-xs text-emerald-800 dark:text-emerald-300 space-y-1">
            <div className="flex items-center gap-1.5 font-bold">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Anti-Hallucination Grounding</span>
            </div>
            <p className="text-[11px] leading-relaxed">
              Academic Hub AI queries Google Search directly. Sources returned are real verified URLs, with academic/governmental domains prioritized.
            </p>
          </div>

          <button
            type="button"
            disabled={loading || !query.trim()}
            onClick={() => handleSearch()}
            className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs sm:text-sm font-semibold transition-all shadow-sm flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Searching & Grounding...</span>
              </>
            ) : (
              <>
                <Globe className="w-4 h-4" />
                <span>Search Live Web</span>
              </>
            )}
          </button>
        </div>
      }
      outputSection={
        <div className="space-y-6">
          {loading && <ToolLoadingState message="Connecting to web search, grounding sources, and verifying academic links..." />}
          {error && <ToolErrorState message={error} onRetry={() => handleSearch()} />}

          {!loading && !error && !result && (
            <ToolEmptyState
              title="Conduct Live Web Research"
              description="Enter any research question. Academic Hub AI will retrieve verified web pages, extract real authoritative sources with URLs, and compile a cited academic brief."
              icon={Globe}
            />
          )}

          {!loading && !error && result && (
            <div className="space-y-6">
              {/* Header Info */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Research Synthesis
                  </h3>
                  <p className="text-xs text-slate-500">
                    {result.sources?.length || 0} Grounded Source{result.sources?.length === 1 ? '' : 's'} Identified
                  </p>
                </div>
                <ToolActionButtons
                  textToCopy={`${result.answer}\n\nSources:\n${result.sources?.map((s, i) => `[${i + 1}] ${s.title} (${s.url})`).join('\n')}`}
                />
              </div>

              {/* Key Findings */}
              {result.keyFindings && result.keyFindings.length > 0 && (
                <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Key Empirical Findings</span>
                  </div>
                  <ul className="space-y-2">
                    {result.keyFindings.map((finding, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0 mt-2" />
                        <span>{finding}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Grounded Sources Cards */}
              <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                    <BookOpen className="w-4 h-4 text-indigo-600" />
                    <span>Retrieved Verified Sources</span>
                  </div>
                  <span className="text-xs text-slate-400">Never Fabricated</span>
                </div>

                {result.sources && result.sources.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {result.sources.map((source, index) => {
                      const isSaved = savedSourceIds.has(source.url);
                      return (
                        <div
                          key={source.id || index}
                          className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 flex flex-col justify-between space-y-3"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                                [{index + 1}] {source.publisher || 'Web'}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleToggleSaveSource(source)}
                                className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors ${
                                  isSaved
                                    ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                                }`}
                                title={isSaved ? 'Remove from Saved' : 'Save Source'}
                              >
                                {isSaved ? <Check className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                              </button>
                            </div>
                            <h4 className="text-xs font-bold text-slate-900 dark:text-white mt-2 line-clamp-2">
                              {source.title}
                            </h4>
                            <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                              {source.relevance}
                            </p>
                          </div>

                          <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between">
                            <span className="text-[10px] text-slate-400 truncate max-w-[150px]">
                              {source.url}
                            </span>
                            <a
                              href={source.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
                            >
                              Open <ArrowUpRight className="w-3.5 h-3.5" />
                            </a>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 italic">No external web links were retrieved for this query.</p>
                )}
              </div>

              {/* Synthesized Answer */}
              <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  Detailed Academic Synthesis
                </h4>
                <MarkdownRenderer content={result.answer} />
              </div>

              {/* Follow-up / Further Reading */}
              {result.furtherReading && result.furtherReading.length > 0 && (
                <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
                  <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                    Recommended Follow-Up Directions
                  </h4>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {result.furtherReading.map((fr, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSearch(fr)}
                        className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-slate-700 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-300 text-xs font-medium transition-colors border border-slate-200 dark:border-slate-700 flex items-center gap-1"
                      >
                        <span>{fr}</span>
                        <Search className="w-3 h-3 text-slate-400" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      }
    />
  );
};
