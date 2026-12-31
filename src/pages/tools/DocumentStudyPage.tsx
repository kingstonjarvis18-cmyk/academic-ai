import React, { useState, useEffect } from 'react';
import {
  FileText,
  UploadCloud,
  FileCheck,
  Sparkles,
  HelpCircle,
  BookOpen,
  Layers,
  Send,
  Trash2,
  Bookmark,
  Check,
  Clock,
  ExternalLink,
} from 'lucide-react';
import { AcademicSettings, DocumentRecord, DocumentStudyResult } from '../../types';
import { sendAcademicTool } from '../../services/api';
import { saveDocument, getAllDocuments, deleteDocument } from '../../storage/documents';
import { ToolHeader } from '../../components/tools/ToolHeader';
import { ToolLayout } from '../../components/tools/ToolLayout';
import { ToolActionButtons } from '../../components/tools/ToolActionButtons';
import { ToolEmptyState } from '../../components/tools/ToolEmptyState';
import { ToolLoadingState } from '../../components/tools/ToolLoadingState';
import { ToolErrorState } from '../../components/tools/ToolErrorState';

interface DocumentStudyPageProps {
  settings: AcademicSettings;
  onRefreshData?: () => Promise<void>;
}

export const DocumentStudyPage: React.FC<DocumentStudyPageProps> = ({ settings }) => {
  const [docTitle, setDocTitle] = useState('');
  const [docContent, setDocContent] = useState('');
  const [activeSubMode, setActiveSubMode] = useState<'overview' | 'qa' | 'notes'>('overview');
  const [qaQuestion, setQaQuestion] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<DocumentStudyResult | null>(null);

  // Q&A chat history for the document
  const [qaHistory, setQaHistory] = useState<Array<{ q: string; a: string; quotes?: string[] }>>([]);
  const [qaLoading, setQaLoading] = useState(false);

  // History State
  const [activeTab, setActiveTab] = useState<'generator' | 'history'>('generator');
  const [savedDocs, setSavedDocs] = useState<DocumentRecord[]>([]);

  const loadSavedDocs = async () => {
    try {
      const records = await getAllDocuments();
      setSavedDocs(records);
    } catch (err) {
      console.error('Failed to load saved docs:', err);
    }
  };

  useEffect(() => {
    loadSavedDocs();
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setDocTitle(file.name.replace(/\.[^/.]+$/, ''));

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setDocContent(content);
    };
    reader.onerror = () => {
      setError('Failed to read document file.');
    };
    reader.readAsText(file);
  };

  const handleAnalyzeDocument = async () => {
    if (!docContent.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const response = await sendAcademicTool<DocumentStudyResult>({
        tool: 'document_study',
        input: {
          docTitle: docTitle.trim() || 'Uploaded Document',
          docContent: docContent.trim(),
          mode: 'overview',
        },
        academicLevel: settings.academicLevel,
        subject: settings.subject,
        language: settings.language,
        responseStyle: settings.responseStyle,
        thinkingMode: true,
      });

      setAnalysisResult(response.data);

      // Auto-save document record
      const docRecord: DocumentRecord = {
        id: `doc_${Date.now()}`,
        title: docTitle.trim() || 'Uploaded Document',
        fileName: docTitle.trim(),
        fileType: 'text/plain',
        charCount: docContent.length,
        summary: response.data.executiveSummary,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      await saveDocument(docRecord);
      await loadSavedDocs();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to analyze document.');
    } finally {
      setLoading(false);
    }
  };

  const handleAskQuestion = async () => {
    if (!qaQuestion.trim() || !docContent.trim() || qaLoading) return;

    const currentQ = qaQuestion.trim();
    setQaLoading(true);
    setQaQuestion('');

    try {
      const response = await sendAcademicTool<DocumentStudyResult>({
        tool: 'document_study',
        input: {
          docTitle: docTitle.trim() || 'Uploaded Document',
          docContent: docContent.trim(),
          mode: 'qa',
          question: currentQ,
        },
        academicLevel: settings.academicLevel,
        subject: settings.subject,
        language: settings.language,
        responseStyle: settings.responseStyle,
      });

      if (response.data?.answer) {
        setQaHistory((prev) => [
          ...prev,
          {
            q: currentQ,
            a: response.data.answer!,
            quotes: response.data.directQuotes,
          },
        ]);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to answer question.');
    } finally {
      setQaLoading(false);
    }
  };

  const handleDeleteDoc = async (id: string) => {
    if (window.confirm('Delete this saved document analysis?')) {
      await deleteDocument(id);
      await loadSavedDocs();
    }
  };

  return (
    <ToolLayout
      activeTab={activeTab}
      onTabChange={setActiveTab}
      historyCount={savedDocs.length}
      header={
        <ToolHeader
          title="Document / PDF Study"
          tagline="Extract executive summaries, ask grounded Q&A, and create study notes directly from your files."
          icon={FileText}
          badgeText="Document Intelligence"
          academicLevel={settings.academicLevel}
          subject={settings.subject}
        />
      }
      historySection={
        <div className="space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Saved Documents</h2>
          {savedDocs.length === 0 ? (
            <div className="text-center py-12 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
              <FileText className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-600 mb-2" />
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No documents saved yet</p>
              <p className="text-xs text-slate-500 mt-1">Upload a document to parse and save its key findings locally.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {savedDocs.map((doc) => (
                <div
                  key={doc.id}
                  className="p-5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300">
                        {doc.charCount} characters
                      </span>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-1.5">{doc.title}</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteDoc(doc.id)}
                      className="p-1 text-slate-400 hover:text-red-600 rounded-lg"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  {doc.summary && (
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 line-clamp-2">
                      {doc.summary}
                    </p>
                  )}
                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400">
                      {new Date(doc.createdAt).toLocaleDateString()}
                    </span>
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
            <UploadCloud className="w-4 h-4 text-indigo-600" />
            <span>Document Input</span>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Upload Document File (TXT, Markdown, CSV, Code)
            </label>
            <label className="border-2 border-dashed border-slate-200 dark:border-slate-700 hover:border-indigo-400 rounded-xl p-4 flex flex-col items-center justify-center gap-2 cursor-pointer transition-colors bg-slate-50 dark:bg-slate-800/40">
              <UploadCloud className="w-6 h-6 text-slate-400" />
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Click or drag & drop text/markdown file
              </span>
              <input
                type="file"
                accept=".txt,.md,.markdown,.csv,.json,.rtf"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Document Title
            </label>
            <input
              type="text"
              value={docTitle}
              onChange={(e) => setDocTitle(e.target.value)}
              placeholder="e.g. Chapter 4 - Thermodynamics Lecture Notes"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-xs sm:text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Document Text / Reading Material <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={6}
              value={docContent}
              onChange={(e) => setDocContent(e.target.value)}
              placeholder="Or paste text, article paragraphs, or lecture transcripts directly here..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-xs sm:text-sm font-mono transition-all resize-none"
            />
            <p className="text-[11px] text-slate-400 text-right">
              {docContent.length} characters
            </p>
          </div>

          <button
            type="button"
            disabled={loading || !docContent.trim()}
            onClick={handleAnalyzeDocument}
            className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs sm:text-sm font-semibold transition-all shadow-sm flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Reading & Synthesizing Document...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Analyze Document</span>
              </>
            )}
          </button>
        </div>
      }
      outputSection={
        <div className="space-y-6">
          {loading && <ToolLoadingState message="Extracting executive takeaways, topic breakdown, and reading stats..." />}
          {error && <ToolErrorState message={error} onRetry={handleAnalyzeDocument} />}

          {!loading && !error && !analysisResult && (
            <ToolEmptyState
              title="Upload & Study Any Document"
              description="Upload a paper, lecture transcript, or chapter text. Academic Hub AI will summarize it, answer targeted questions with cited quotes, and generate study notes."
              icon={FileText}
            />
          )}

          {!loading && !error && analysisResult && (
            <div className="space-y-6">
              {/* Submode Switcher */}
              <div className="flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
                <button
                  type="button"
                  onClick={() => setActiveSubMode('overview')}
                  className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                    activeSubMode === 'overview'
                      ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  Overview & Summary
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSubMode('qa')}
                  className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                    activeSubMode === 'qa'
                      ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  Grounded Q&A ({qaHistory.length})
                </button>
              </div>

              {/* View 1: Overview */}
              {activeSubMode === 'overview' && (
                <div className="space-y-5">
                  <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        {analysisResult.docTitle}
                      </h3>
                      <p className="text-xs text-slate-500">
                        Estimated Reading Time: {analysisResult.estimatedReadingTime}
                      </p>
                    </div>
                    <ToolActionButtons textToCopy={analysisResult.executiveSummary} />
                  </div>

                  {/* Executive Summary */}
                  <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Executive Summary</span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {analysisResult.executiveSummary}
                    </p>
                  </div>

                  {/* Key Takeaways */}
                  {analysisResult.keyTakeaways && analysisResult.keyTakeaways.length > 0 && (
                    <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider block">
                        Core Takeaways:
                      </span>
                      <ul className="space-y-2">
                        {analysisResult.keyTakeaways.map((point, i) => (
                          <li key={i} className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0 mt-2" />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Topics Covered */}
                  {analysisResult.topicsCovered && (
                    <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                        Key Themes Identified:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {analysisResult.topicsCovered.map((topic, i) => (
                          <span key={i} className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                            {topic}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* View 2: Q&A */}
              {activeSubMode === 'qa' && (
                <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                    <HelpCircle className="w-4 h-4 text-indigo-600" />
                    <span>Ask Questions About This Document</span>
                  </div>

                  {/* Input Box */}
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={qaQuestion}
                      onChange={(e) => setQaQuestion(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleAskQuestion()}
                      placeholder="e.g. What is the author's primary argument in section 2?"
                      className="flex-1 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                    />
                    <button
                      type="button"
                      disabled={qaLoading || !qaQuestion.trim()}
                      onClick={handleAskQuestion}
                      className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-semibold flex items-center gap-1.5"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Ask</span>
                    </button>
                  </div>

                  {/* Q&A List */}
                  <div className="space-y-4 pt-2">
                    {qaHistory.length === 0 ? (
                      <p className="text-xs text-slate-400 text-center py-6">
                        No questions asked yet. Inquire about any claim or formula in the text.
                      </p>
                    ) : (
                      qaHistory.map((item, idx) => (
                        <div
                          key={idx}
                          className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 space-y-2"
                        >
                          <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            <span className="text-indigo-600">Q:</span>
                            <span>{item.q}</span>
                          </p>
                          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed pl-5">
                            {item.a}
                          </p>
                          {item.quotes && item.quotes.length > 0 && (
                            <div className="pl-5 pt-1 space-y-1">
                              <span className="text-[10px] font-bold text-slate-400 uppercase">
                                Document Quotes:
                              </span>
                              {item.quotes.map((q, i) => (
                                <blockquote key={i} className="text-[11px] text-slate-500 border-l-2 border-indigo-400 pl-2 italic">
                                  "{q}"
                                </blockquote>
                              ))}
                            </div>
                          )}
                        </div>
                      ))
                    )}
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
