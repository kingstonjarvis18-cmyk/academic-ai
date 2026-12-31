import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Sparkles,
  SlidersHorizontal,
  Search,
  Trash2,
  Edit3,
  Check,
  Calendar,
} from 'lucide-react';
import { AcademicSettings, NoteItem } from '../../types';
import { sendAcademicTool } from '../../services/api';
import { saveNote, getAllNotes, deleteNote } from '../../storage/notes';
import { ToolHeader } from '../../components/tools/ToolHeader';
import { ToolLayout } from '../../components/tools/ToolLayout';
import { ToolActionButtons } from '../../components/tools/ToolActionButtons';
import { ToolEmptyState } from '../../components/tools/ToolEmptyState';
import { ToolLoadingState } from '../../components/tools/ToolLoadingState';
import { ToolErrorState } from '../../components/tools/ToolErrorState';
import { MarkdownRenderer } from '../../components/common/MarkdownRenderer';

interface NotesPageProps {
  settings: AcademicSettings;
  onRefreshData?: () => Promise<void>;
}

export const NotesPage: React.FC<NotesPageProps> = ({ settings, onRefreshData }) => {
  const [activeTab, setActiveTab] = useState<'generator' | 'history'>('generator');
  const [mode, setMode] = useState<'topic' | 'text'>('topic');
  const [inputSource, setInputSource] = useState('');
  const [detail, setDetail] = useState<'Quick Revision' | 'Standard' | 'Detailed'>('Standard');

  // Selected sections
  const [sections, setSections] = useState<string[]>([
    'Overview',
    'Key Concepts',
    'Definitions',
    'Detailed Explanation',
    'Examples',
    'Formulas',
    'Exam Points',
    'Quick Revision',
    'Common Mistakes',
  ]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentNote, setCurrentNote] = useState<NoteItem | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editableContent, setEditableContent] = useState('');
  const [isSaved, setIsSaved] = useState(false);

  // Saved Notes list
  const [savedNotes, setSavedNotes] = useState<NoteItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  const loadSavedNotes = async () => {
    try {
      const notes = await getAllNotes();
      setSavedNotes(notes);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadSavedNotes();
  }, []);

  const toggleSection = (sec: string) => {
    if (sections.includes(sec)) {
      setSections(sections.filter((s) => s !== sec));
    } else {
      setSections([...sections, sec]);
    }
  };

  const handleGenerate = async () => {
    if (!inputSource.trim()) return;

    setLoading(true);
    setError(null);
    setIsSaved(false);
    setIsEditing(false);

    try {
      const response = await sendAcademicTool<Record<string, any>>({
        tool: 'notes',
        input: {
          mode,
          source: inputSource.trim(),
          detail,
          sections,
        },
        academicLevel: settings.academicLevel,
        subject: settings.subject,
        language: settings.language,
        responseStyle: settings.responseStyle,
        thinkingMode: settings.highThinkingEnabled,
      });

      const data = response.data;
      const title = data.title || (mode === 'topic' ? inputSource.trim() : `Notes on ${settings.subject}`);

      // Format markdown content
      let md = `# ${title}\n\n`;
      if (data.overview) md += `## Overview\n${data.overview}\n\n`;
      if (data.keyConcepts?.length) {
        md += `## Key Concepts\n` + data.keyConcepts.map((c: string) => `- **${c}**`).join('\n') + '\n\n';
      }
      if (data.definitions?.length) {
        md += `## Important Definitions\n` + data.definitions.map((d: any) => `- **${d.term}**: ${d.meaning}`).join('\n') + '\n\n';
      }
      if (data.detailedExplanation) {
        md += `## Detailed Explanation\n${data.detailedExplanation}\n\n`;
      }
      if (data.examples?.length) {
        md += `## Examples\n` + data.examples.map((e: string) => `### Example\n${e}`).join('\n\n') + '\n\n';
      }
      if (data.formulas?.length && data.formulas.length > 0) {
        md += `## Formulas & Theorems\n` + data.formulas.map((f: string) => `- \`${f}\``).join('\n') + '\n\n';
      }
      if (data.examPoints?.length) {
        md += `## Exam Points & High-Yield Takeaways\n` + data.examPoints.map((ep: string) => `🎯 ${ep}`).join('\n\n') + '\n\n';
      }
      if (data.quickRevision?.length) {
        md += `## Quick Revision\n` + data.quickRevision.map((qr: string) => `⚡ ${qr}`).join('\n') + '\n\n';
      }
      if (data.commonMistakes?.length) {
        md += `## Common Mistakes & Pitfalls\n` + data.commonMistakes.map((cm: string) => `⚠️ ${cm}`).join('\n') + '\n\n';
      }

      const newNote: NoteItem = {
        id: `note_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        title,
        content: md,
        subject: settings.subject,
        academicLevel: settings.academicLevel,
        sourceType: mode,
        sections: data,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      setCurrentNote(newNote);
      setEditableContent(md);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to generate academic notes.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveNote = async () => {
    if (!currentNote) return;
    try {
      const noteToSave: NoteItem = {
        ...currentNote,
        content: editableContent,
        updatedAt: Date.now(),
      };
      await saveNote(noteToSave);
      setIsSaved(true);
      await loadSavedNotes();
      if (onRefreshData) await onRefreshData();
    } catch {
      setError('Failed to save note to local IndexedDB.');
    }
  };

  const handleDeleteSavedNote = async (id: string) => {
    try {
      await deleteNote(id);
      await loadSavedNotes();
      if (currentNote?.id === id) {
        setCurrentNote(null);
      }
      if (onRefreshData) await onRefreshData();
    } catch {
      // ignore
    }
  };

  const handleCopy = () => {
    if (!editableContent) return;
    navigator.clipboard.writeText(editableContent);
  };

  const handleDownloadTxt = () => {
    if (!editableContent || !currentNote) return;
    const blob = new Blob([editableContent], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${currentNote.title.toLowerCase().replace(/[^a-z0-9]/g, '-')}-notes.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredNotes = savedNotes.filter((n) =>
    n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    n.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
    n.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <ToolLayout
      header={
        <ToolHeader
          icon={BookOpen}
          title="AI Notes Generator"
          description="Transform any academic topic or raw text into organized, structured study notes with definitions, formulas, and revision points."
          badge={`${settings.academicLevel} • ${settings.subject}`}
        />
      }
      activeTab={activeTab}
      onTabChange={setActiveTab}
      historyCount={savedNotes.length}
      historySection={
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-6 shadow-xs">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                My Saved Notes ({savedNotes.length})
              </h2>
              <p className="text-xs text-slate-500">
                All notes are stored securely on your browser device.
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search saved notes..."
                className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {filteredNotes.length === 0 ? (
            <div className="py-12 text-center text-slate-500 text-sm">
              {savedNotes.length === 0
                ? 'No notes saved yet. Generate your first note using the Create New tab!'
                : 'No notes match your search criteria.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredNotes.map((note) => (
                <div
                  key={note.id}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 hover:border-indigo-300 dark:hover:border-indigo-700 transition-colors flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded-md border border-indigo-100 dark:border-indigo-900">
                        {note.subject}
                      </span>
                      <span className="text-[11px] text-slate-400 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(note.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 line-clamp-1">
                      {note.title}
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                      {note.content.replace(/[#*`_]/g, '')}
                    </p>
                  </div>

                  <div className="pt-3 mt-3 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => {
                        setCurrentNote(note);
                        setEditableContent(note.content);
                        setIsSaved(true);
                        setActiveTab('generator');
                      }}
                      className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      Open & Study
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteSavedNote(note.id)}
                      className="p-1 text-slate-400 hover:text-rose-600 transition-colors"
                      title="Delete note"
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
          {/* Mode Selector */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 block mb-2">
              Input Mode
            </label>
            <div className="grid grid-cols-2 gap-2 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setMode('topic')}
                className={`py-2 rounded-lg text-xs font-bold transition-all ${
                  mode === 'topic'
                    ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                Generate from Topic
              </button>
              <button
                type="button"
                onClick={() => setMode('text')}
                className={`py-2 rounded-lg text-xs font-bold transition-all ${
                  mode === 'text'
                    ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                Generate from Text
              </button>
            </div>
          </div>

          {/* Input field */}
          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
              {mode === 'topic' ? 'Academic Topic / Syllabus Item' : 'Source Material / Rough Notes'}
            </label>
            {mode === 'topic' ? (
              <input
                type="text"
                value={inputSource}
                onChange={(e) => setInputSource(e.target.value)}
                placeholder="e.g. Thermodynamics, Mitosis, Supply & Demand, Dijkstra's Algorithm..."
                className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 outline-none focus:border-indigo-500"
              />
            ) : (
              <textarea
                value={inputSource}
                onChange={(e) => setInputSource(e.target.value)}
                placeholder="Paste book text, lecture transcript, or bullet points here..."
                rows={7}
                className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 outline-none focus:border-indigo-500 resize-y"
              />
            )}
          </div>

          {/* Settings */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-500" />
              <span>Note Specifications</span>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                Detail Level
              </label>
              <select
                value={detail}
                onChange={(e) => setDetail(e.target.value as any)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500"
              >
                <option value="Quick Revision">Quick Revision (Concise essentials)</option>
                <option value="Standard">Standard (Balanced student notes)</option>
                <option value="Detailed">Detailed (Exhaustive academic breakdown)</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Included Sections
              </label>
              <div className="flex flex-wrap gap-1.5">
                {[
                  'Overview',
                  'Key Concepts',
                  'Definitions',
                  'Detailed Explanation',
                  'Examples',
                  'Formulas',
                  'Exam Points',
                  'Quick Revision',
                  'Common Mistakes',
                ].map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => toggleSection(sec)}
                    className={`text-[11px] px-2.5 py-1 rounded-lg border font-medium transition-colors ${
                      sections.includes(sec)
                        ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-300 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    {sec}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={handleGenerate}
              disabled={loading || !inputSource.trim()}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs transition-colors disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              <span>{loading ? 'Structuring Notes...' : 'Generate Academic Notes'}</span>
            </button>
          </div>
        </div>
      }
      outputSection={
        <div className="space-y-4">
          {error && <ToolErrorState error={error} onRetry={handleGenerate} />}

          {loading && (
            <ToolLoadingState
              toolName="AI Notes Generator"
              stepDescription="Structuring syllabus outline, cataloging definitions, organizing examples, and highlighting exam points..."
              thinkingMode={settings.highThinkingEnabled}
            />
          )}

          {!loading && !error && !currentNote && (
            <ToolEmptyState
              icon={BookOpen}
              title="Ready to Generate Notes"
              description="Enter any topic or paste lecture material to create syllabus-aligned notes ready for revision and study."
              tips={[
                'Formulas included for quantitative subjects',
                'Includes high-yield exam takeaways',
                'Edit and customize directly before saving',
              ]}
            />
          )}

          {!loading && currentNote && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5 shadow-xs">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    {currentNote.title}
                  </h3>
                  <span className="text-xs text-slate-500">
                    {currentNote.subject} • {currentNote.academicLevel}
                  </span>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => setIsEditing(!isEditing)}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      isEditing
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {isEditing ? <Check className="w-3.5 h-3.5" /> : <Edit3 className="w-3.5 h-3.5" />}
                    <span>{isEditing ? 'Done Editing' : 'Edit Note'}</span>
                  </button>

                  <ToolActionButtons
                    onCopy={handleCopy}
                    onSave={handleSaveNote}
                    onDownloadTxt={handleDownloadTxt}
                    onRegenerate={handleGenerate}
                    isSaved={isSaved}
                  />
                </div>
              </div>

              {isEditing ? (
                <div className="space-y-2">
                  <span className="text-xs text-slate-500 block">
                    Markdown Editor: Edit your notes content below before saving.
                  </span>
                  <textarea
                    value={editableContent}
                    onChange={(e) => {
                      setEditableContent(e.target.value);
                      setIsSaved(false);
                    }}
                    rows={18}
                    className="w-full font-mono text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3.5 text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500 resize-y leading-relaxed"
                  />
                </div>
              ) : (
                <div className="prose prose-slate dark:prose-invert max-w-none text-sm">
                  <MarkdownRenderer content={editableContent} />
                </div>
              )}
            </div>
          )}
        </div>
      }
    />
  );
};
