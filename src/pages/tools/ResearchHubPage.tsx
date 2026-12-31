import React, { useState, useEffect } from 'react';
import {
  Compass,
  Globe,
  Binary,
  FileSpreadsheet,
  BookMarked,
  Quote,
  Sparkles,
  ArrowRight,
  FolderKanban,
  Clock,
  Trash2,
  ExternalLink,
  ShieldCheck,
  Search,
} from 'lucide-react';
import { NavView, ResearchSessionRecord, ResearchSourceItem } from '../../types';
import { getAllResearchSessions, getAllResearchSources, deleteResearchSession, deleteResearchSource } from '../../storage/research';

interface ResearchHubPageProps {
  onNavigate: (view: NavView) => void;
}

export const ResearchHubPage: React.FC<ResearchHubPageProps> = ({ onNavigate }) => {
  const [recentSessions, setRecentSessions] = useState<ResearchSessionRecord[]>([]);
  const [savedSources, setSavedSources] = useState<ResearchSourceItem[]>([]);
  const [activeTab, setActiveTab] = useState<'tools' | 'sessions' | 'sources'>('tools');
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const [sessions, sources] = await Promise.all([
        getAllResearchSessions(),
        getAllResearchSources(),
      ]);
      setRecentSessions(sessions);
      setSavedSources(sources);
    } catch (err) {
      console.error('Failed to load research records:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDeleteSession = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('Delete this research session?')) {
      await deleteResearchSession(id);
      loadData();
    }
  };

  const handleDeleteSource = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('Remove this saved source?')) {
      await deleteResearchSource(id);
      loadData();
    }
  };

  const researchTools = [
    {
      id: 'research-assistant' as NavView,
      title: 'Research Assistant',
      description: 'Formulate research questions, SMART objectives, variables, academic boundaries, and scope.',
      icon: Compass,
      badge: 'Core Tool',
      color: 'from-blue-600 to-indigo-600',
      iconBg: 'bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400',
    },
    {
      id: 'web-research' as NavView,
      title: 'Live Web Research',
      description: 'Search the web with Google Search grounding, extract real sources, and get cited academic answers.',
      icon: Globe,
      badge: 'Real-Time Web',
      color: 'from-emerald-600 to-teal-600',
      iconBg: 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400',
    },
    {
      id: 'research-methodology' as NavView,
      title: 'Methodology Designer',
      description: 'Structure qualitative, quantitative, or mixed research designs, sampling, analysis, and ethics.',
      icon: Binary,
      badge: 'Design',
      color: 'from-purple-600 to-violet-600',
      iconBg: 'bg-purple-100 dark:bg-purple-900/40 text-purple-600 dark:text-purple-400',
    },
    {
      id: 'research-paper' as NavView,
      title: 'Paper Structuring & Abstract',
      description: 'Build discipline-specific section outlines and refine 5-mode academic abstracts.',
      icon: FileSpreadsheet,
      badge: 'Writing Support',
      color: 'from-amber-600 to-orange-600',
      iconBg: 'bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400',
    },
    {
      id: 'literature-review' as NavView,
      title: 'Literature Review & Matrix',
      description: 'Thematic synthesis across studies, structured comparison matrices, and gap detection.',
      icon: BookMarked,
      badge: 'Synthesis',
      color: 'from-pink-600 to-rose-600',
      iconBg: 'bg-pink-100 dark:bg-pink-900/40 text-pink-600 dark:text-pink-400',
    },
    {
      id: 'citations' as NavView,
      title: 'Citation Assistant',
      description: 'Generate verified APA, MLA, Chicago, Harvard, and IEEE citations with missing field validation.',
      icon: Quote,
      badge: 'Referencing',
      color: 'from-cyan-600 to-sky-600',
      iconBg: 'bg-cyan-100 dark:bg-cyan-900/40 text-cyan-600 dark:text-cyan-400',
    },
  ];

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
      {/* Header Banner */}
      <div className="rounded-2xl bg-gradient-to-br from-indigo-900 via-slate-900 to-slate-950 text-white p-6 sm:p-8 border border-indigo-800/40 shadow-xl relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-400/20">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Academic Research Intelligence Hub</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Academic Research Suite
          </h1>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            Formulate rigorous research questions, discover verified online literature with live search grounding, design methodologies, synthesize literature matrices, and generate verified citations.
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-4 text-xs text-slate-400">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Strict Anti-Hallucination Safeguards
            </span>
            <span className="flex items-center gap-1.5">
              <Globe className="w-4 h-4 text-cyan-400" />
              Live Google Search Grounding
            </span>
            <span className="flex items-center gap-1.5">
              <FolderKanban className="w-4 h-4 text-indigo-400" />
              100% Local IndexedDB Persistence
            </span>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
        <button
          type="button"
          onClick={() => setActiveTab('tools')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
            activeTab === 'tools'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Research Tools & Assistants
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('sessions')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-1.5 ${
            activeTab === 'sessions'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <span>Saved Research Sessions</span>
          {recentSessions.length > 0 && (
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
              activeTab === 'sessions' ? 'bg-indigo-700 text-indigo-100' : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
            }`}>
              {recentSessions.length}
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('sources')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-1.5 ${
            activeTab === 'sources'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <span>Verified Sources Library</span>
          {savedSources.length > 0 && (
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
              activeTab === 'sources' ? 'bg-indigo-700 text-indigo-100' : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
            }`}>
              {savedSources.length}
            </span>
          )}
        </button>
      </div>

      {/* Tab 1: Tools Grid */}
      {activeTab === 'tools' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {researchTools.map((tool) => {
            const Icon = tool.icon;
            return (
              <div
                key={tool.id}
                onClick={() => onNavigate(tool.id)}
                className="group relative flex flex-col justify-between p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500 hover:shadow-lg transition-all cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className={`p-3 rounded-xl ${tool.iconBg}`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="px-2.5 py-1 text-[11px] font-semibold rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {tool.badge}
                    </span>
                  </div>
                  <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {tool.title}
                  </h2>
                  <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400 line-clamp-3 leading-relaxed">
                    {tool.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  <span>Open Tool</span>
                  <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Tab 2: Saved Research Sessions */}
      {activeTab === 'sessions' && (
        <div className="space-y-4">
          {recentSessions.length === 0 ? (
            <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
              <Compass className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">No Research Sessions Saved Yet</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
                Use the Research Assistant or Literature Review tools to formulate topics and save complete research sessions locally.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('research-assistant')}
                className="mt-4 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center gap-2"
              >
                <Compass className="w-4 h-4" />
                Start New Research
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {recentSessions.map((session) => (
                <div
                  key={session.id}
                  className="p-5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-sm transition-all"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300">
                        {session.subject || 'General'}
                      </span>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white mt-2">
                        {session.title}
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">Topic: {session.topic}</p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => handleDeleteSession(session.id, e)}
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition-colors"
                      title="Delete session"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {session.analysis?.topicInterpretation && (
                    <p className="mt-3 text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                      {session.analysis.topicInterpretation}
                    </p>
                  )}

                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {new Date(session.updatedAt || session.createdAt).toLocaleDateString()}
                    </span>
                    <button
                      type="button"
                      onClick={() => onNavigate('research-assistant')}
                      className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      View in Tool →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Verified Sources Library */}
      {activeTab === 'sources' && (
        <div className="space-y-4">
          {savedSources.length === 0 ? (
            <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
              <Globe className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">No Web Sources Saved Yet</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
                Conduct live web research to discover verified web sources and save them to your personal reference library.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('web-research')}
                className="mt-4 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-2"
              >
                <Search className="w-4 h-4" />
                Conduct Live Web Research
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {savedSources.map((source) => (
                <div
                  key={source.id}
                  className="p-5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300">
                        {source.publisher || 'Web Source'}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => handleDeleteSource(source.id, e)}
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition-colors"
                        title="Remove source"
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
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                    <span className="text-slate-400 truncate max-w-[200px]">
                      {source.url}
                    </span>
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                    >
                      Visit Link <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
