import React, { useState, useEffect } from 'react';
import {
  Bookmark,
  Search,
  BookOpen,
  CheckSquare,
  Layers,
  Calculator,
  Code2,
  Calendar,
  MessageSquare,
  Trash2,
  Download,
  ExternalLink,
  Tag,
  Clock,
  Sparkles,
} from 'lucide-react';
import {
  SavedItem,
  NoteItem,
  MCQSet,
  FlashcardDeck,
  MathSolutionRecord,
  CodingResultRecord,
  StudyPlanRecord,
  NavView,
} from '../types';
import { getAllSaved, deleteSaved } from '../storage/saved';
import { getAllNotes, deleteNote } from '../storage/notes';
import { getAllMCQSets, deleteMCQSet } from '../storage/mcq';
import { getAllFlashcardDecks, deleteFlashcardDeck } from '../storage/flashcards';
import { getAllMathSolutions, deleteMathSolution } from '../storage/math';
import { getAllCodingResults, deleteCodingResult } from '../storage/coding';
import { getAllStudyPlans, deleteStudyPlan } from '../storage/planner';
import { MarkdownRenderer } from '../components/common/MarkdownRenderer';

interface MyStudyPageProps {
  onNavigate: (view: NavView) => void;
}

type StudyItemCategory =
  | 'all'
  | 'saved'
  | 'notes'
  | 'mcq'
  | 'flashcards'
  | 'math'
  | 'coding'
  | 'plans';

interface UnifiedStudyCard {
  id: string;
  category: StudyItemCategory;
  title: string;
  subtitle: string;
  preview: string;
  subject?: string;
  createdAt: number;
  rawItem: unknown;
  targetView: NavView;
}

export const MyStudyPage: React.FC<MyStudyPageProps> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState<StudyItemCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  // Selected item modal / drawer
  const [selectedItem, setSelectedItem] = useState<UnifiedStudyCard | null>(null);

  // Raw collections
  const [savedItems, setSavedItems] = useState<SavedItem[]>([]);
  const [notes, setNotes] = useState<NoteItem[]>([]);
  const [mcqSets, setMcqSets] = useState<MCQSet[]>([]);
  const [decks, setDecks] = useState<FlashcardDeck[]>([]);
  const [mathSolutions, setMathSolutions] = useState<MathSolutionRecord[]>([]);
  const [codingResults, setCodingResults] = useState<CodingResultRecord[]>([]);
  const [studyPlans, setStudyPlans] = useState<StudyPlanRecord[]>([]);

  const loadAllLocalData = async () => {
    setLoading(true);
    try {
      const [
        savedRes,
        notesRes,
        mcqRes,
        decksRes,
        mathRes,
        codeRes,
        plansRes,
      ] = await Promise.all([
        getAllSaved(),
        getAllNotes(),
        getAllMCQSets(),
        getAllFlashcardDecks(),
        getAllMathSolutions(),
        getAllCodingResults(),
        getAllStudyPlans(),
      ]);

      setSavedItems(savedRes);
      setNotes(notesRes);
      setMcqSets(mcqRes);
      setDecks(decksRes);
      setMathSolutions(mathRes);
      setCodingResults(codeRes);
      setStudyPlans(plansRes);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllLocalData();
  }, []);

  // Build unified cards list
  const allCards: UnifiedStudyCard[] = [];

  savedItems.forEach((s) => {
    allCards.push({
      id: s.savedId,
      category: 'saved',
      title: s.title,
      subtitle: `${s.subject || 'General'} • Saved Answer`,
      preview: s.content.replace(/[#*`_]/g, '').slice(0, 150),
      subject: s.subject,
      createdAt: s.createdAt,
      rawItem: s,
      targetView: 'saved',
    });
  });

  notes.forEach((n) => {
    allCards.push({
      id: n.id,
      category: 'notes',
      title: n.title,
      subtitle: `${n.subject} • Study Notes`,
      preview: n.content.replace(/[#*`_]/g, '').slice(0, 150),
      subject: n.subject,
      createdAt: n.createdAt,
      rawItem: n,
      targetView: 'notes',
    });
  });

  mcqSets.forEach((m) => {
    allCards.push({
      id: m.id,
      category: 'mcq',
      title: m.title,
      subtitle: `${m.subject} • ${m.questions.length} Questions (${m.difficulty})`,
      preview: m.questions.map((q) => q.question).slice(0, 2).join(' | '),
      subject: m.subject,
      createdAt: m.createdAt,
      rawItem: m,
      targetView: 'mcq',
    });
  });

  decks.forEach((d) => {
    allCards.push({
      id: d.id,
      category: 'flashcards',
      title: d.title,
      subtitle: `${d.subject} • ${d.cards.length} Flashcards`,
      preview: d.cards.map((c) => c.front).slice(0, 2).join(' | '),
      subject: d.subject,
      createdAt: d.createdAt,
      rawItem: d,
      targetView: 'flashcards',
    });
  });

  mathSolutions.forEach((sol) => {
    allCards.push({
      id: sol.id,
      category: 'math',
      title: sol.problem,
      subtitle: `${sol.category} • Solution`,
      preview: `Final Answer: ${sol.finalAnswer}`,
      subject: 'Mathematics',
      createdAt: sol.createdAt,
      rawItem: sol,
      targetView: 'math',
    });
  });

  codingResults.forEach((c) => {
    const analysisText = typeof c.analysis === 'string' ? c.analysis : c.analysis?.analysis || '';
    allCards.push({
      id: c.id,
      category: 'coding',
      title: `${c.language}: ${c.task}`,
      subtitle: `${c.language} • Coding Result`,
      preview: analysisText || c.code.slice(0, 150),
      subject: 'Computer Science',
      createdAt: c.createdAt,
      rawItem: c,
      targetView: 'coding',
    });
  });

  studyPlans.forEach((p) => {
    allCards.push({
      id: p.id,
      category: 'plans',
      title: p.title,
      subtitle: `${p.totalStudyHours}h Plan • ${p.schedule.length} Days`,
      preview: p.summary,
      subject: 'Planning',
      createdAt: p.createdAt,
      rawItem: p,
      targetView: 'planner',
    });
  });

  // Sort by newest first
  allCards.sort((a, b) => b.createdAt - a.createdAt);

  const handleDeleteItem = async (card: UnifiedStudyCard) => {
    try {
      if (card.category === 'saved') await deleteSaved(card.id);
      else if (card.category === 'notes') await deleteNote(card.id);
      else if (card.category === 'mcq') await deleteMCQSet(card.id);
      else if (card.category === 'flashcards') await deleteFlashcardDeck(card.id);
      else if (card.category === 'math') await deleteMathSolution(card.id);
      else if (card.category === 'coding') await deleteCodingResult(card.id);
      else if (card.category === 'plans') await deleteStudyPlan(card.id);

      if (selectedItem?.id === card.id) {
        setSelectedItem(null);
      }
      await loadAllLocalData();
    } catch {
      // ignore
    }
  };

  const handleDownloadItem = (card: UnifiedStudyCard) => {
    let content = '';
    let filename = `academic-hub-${card.category}-${card.id}.txt`;

    if (card.category === 'saved') {
      const item = card.rawItem as SavedItem;
      content = `# ${item.title}\nSubject: ${item.subject || ''}\n\n${item.content}`;
    } else if (card.category === 'notes') {
      const item = card.rawItem as NoteItem;
      content = item.content;
      filename = `${item.title.toLowerCase().replace(/[^a-z0-9]/g, '-')}.md`;
    } else if (card.category === 'mcq') {
      const item = card.rawItem as MCQSet;
      content = JSON.stringify(item, null, 2);
      filename = `mcq-${item.id}.json`;
    } else if (card.category === 'flashcards') {
      const item = card.rawItem as FlashcardDeck;
      content = JSON.stringify(item, null, 2);
      filename = `flashcards-${item.id}.json`;
    } else if (card.category === 'math') {
      const item = card.rawItem as MathSolutionRecord;
      content = `Problem: ${item.problem}\nCategory: ${item.category}\nFinal Answer: ${item.finalAnswer}`;
    } else if (card.category === 'coding') {
      const item = card.rawItem as CodingResultRecord;
      content = item.code;
      filename = `code-${item.language.toLowerCase()}-${card.id}.txt`;
    } else if (card.category === 'plans') {
      const item = card.rawItem as StudyPlanRecord;
      content = JSON.stringify(item, null, 2);
      filename = `study-plan-${card.id}.json`;
    }

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Filter cards by active tab and search query
  const filteredCards = allCards.filter((c) => {
    if (activeTab !== 'all' && c.category !== activeTab) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        c.title.toLowerCase().includes(q) ||
        c.subtitle.toLowerCase().includes(q) ||
        c.preview.toLowerCase().includes(q) ||
        (c.subject && c.subject.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const getCategoryIcon = (cat: StudyItemCategory) => {
    switch (cat) {
      case 'saved':
        return Bookmark;
      case 'notes':
        return BookOpen;
      case 'mcq':
        return CheckSquare;
      case 'flashcards':
        return Layers;
      case 'math':
        return Calculator;
      case 'coding':
        return Code2;
      case 'plans':
        return Calendar;
      default:
        return Sparkles;
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
              My Study Library
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300">
              {allCards.length} Local Records
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Searchable repository of all notes, flashcards, quizzes, calculations, and saved study materials on your device.
          </p>
        </div>

        {/* Global Search */}
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search all study materials..."
            className="w-full pl-9 pr-3.5 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs sm:text-sm text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500 shadow-xs"
          />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-slate-200 dark:border-slate-800">
        {[
          { key: 'all', label: 'All Items', count: allCards.length },
          { key: 'notes', label: 'Notes', count: notes.length },
          { key: 'mcq', label: 'MCQs', count: mcqSets.length },
          { key: 'flashcards', label: 'Flashcards', count: decks.length },
          { key: 'math', label: 'Math', count: mathSolutions.length },
          { key: 'coding', label: 'Coding', count: codingResults.length },
          { key: 'plans', label: 'Plans', count: studyPlans.length },
          { key: 'saved', label: 'Saved Answers', count: savedItems.length },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key as StudyItemCategory)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              activeTab === tab.key
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                activeTab === tab.key
                  ? 'bg-indigo-700 text-white'
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
              }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Cards Grid */}
      {loading ? (
        <div className="py-20 text-center text-slate-500 text-sm">
          Loading your study library...
        </div>
      ) : filteredCards.length === 0 ? (
        <div className="py-20 text-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30 p-8">
          <BookOpen className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
            {searchQuery ? 'No matching study records found' : 'Your study library is empty'}
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto mt-1 mb-5">
            {searchQuery
              ? 'Try adjusting your search terms or selecting another category filter.'
              : 'Generate notes, flashcards, quizzes, or save answers to build your personal local knowledge base.'}
          </p>
          <button
            type="button"
            onClick={() => onNavigate('tools')}
            className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs transition-colors"
          >
            Explore AI Study Tools
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCards.map((card) => {
            const Icon = getCategoryIcon(card.category);
            return (
              <div
                key={`${card.category}_${card.id}`}
                className="group p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700 transition-all duration-200 shadow-xs flex flex-col justify-between"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded-md border border-indigo-100 dark:border-indigo-900">
                      <Icon className="w-3 h-3" />
                      <span>{card.category}</span>
                    </span>

                    <span className="text-[11px] text-slate-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(card.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 line-clamp-1 group-hover:text-indigo-600 transition-colors">
                    {card.title}
                  </h3>

                  <p className="text-xs text-slate-500 line-clamp-1 font-medium">
                    {card.subtitle}
                  </p>

                  <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed bg-slate-50/60 dark:bg-slate-800/40 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800">
                    {card.preview}
                  </p>
                </div>

                <div className="pt-3 mt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedItem(card)}
                      className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      View Details
                    </button>

                    <button
                      type="button"
                      onClick={() => onNavigate(card.targetView)}
                      className="text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 flex items-center gap-0.5"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>Tool</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleDownloadItem(card)}
                      className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                      title="Download"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteItem(card)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Item Details Preview Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 block mb-0.5">
                  {selectedItem.category} • {selectedItem.subject || 'General'}
                </span>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  {selectedItem.title}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleDownloadItem(selectedItem)}
                  className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                  title="Download File"
                >
                  <Download className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedItem(null)}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                >
                  Close
                </button>
              </div>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto space-y-4 flex-1 text-xs sm:text-sm">
              {selectedItem.category === 'notes' && (
                <div className="prose prose-slate dark:prose-invert max-w-none text-xs sm:text-sm">
                  <MarkdownRenderer
                    content={(selectedItem.rawItem as NoteItem).content}
                  />
                </div>
              )}

              {selectedItem.category === 'saved' && (
                <div className="prose prose-slate dark:prose-invert max-w-none text-xs sm:text-sm">
                  <MarkdownRenderer
                    content={(selectedItem.rawItem as SavedItem).content}
                  />
                </div>
              )}

              {selectedItem.category === 'coding' && (
                <div className="space-y-3">
                  <p className="text-slate-600 dark:text-slate-300">
                    {typeof (selectedItem.rawItem as CodingResultRecord).analysis === 'string'
                      ? ((selectedItem.rawItem as CodingResultRecord).analysis as string)
                      : ((selectedItem.rawItem as CodingResultRecord).analysis as any)?.analysis || ''}
                  </p>
                  <pre className="p-4 rounded-xl bg-slate-950 text-slate-100 font-mono text-xs overflow-x-auto">
                    <code>{(selectedItem.rawItem as CodingResultRecord).code}</code>
                  </pre>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                    {(selectedItem.rawItem as CodingResultRecord).explanation}
                  </div>
                </div>
              )}

              {selectedItem.category === 'math' && (
                <div className="space-y-3">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 font-mono text-xs">
                    {(selectedItem.rawItem as MathSolutionRecord).problem}
                  </div>
                  <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 font-bold">
                    Answer: {(selectedItem.rawItem as MathSolutionRecord).finalAnswer}
                  </div>
                  <div className="space-y-2">
                    {(selectedItem.rawItem as MathSolutionRecord).steps.map((s) => (
                      <div key={s.stepNumber} className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs">
                        <span className="font-bold block">Step {s.stepNumber}: {s.title}</span>
                        <p>{s.explanation}</p>
                        {s.mathExpression && <p className="font-mono text-indigo-500 mt-1">{s.mathExpression}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedItem.category === 'mcq' && (
                <div className="space-y-3">
                  {(selectedItem.rawItem as MCQSet).questions.map((q, idx) => (
                    <div key={idx} className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
                      <p className="font-semibold">{idx + 1}. {q.question}</p>
                      <div className="space-y-1 pl-3">
                        {q.options.map((opt, oIdx) => (
                          <div key={oIdx} className={oIdx === q.correctAnswer ? 'text-emerald-600 font-bold' : 'text-slate-500'}>
                            {String.fromCharCode(65 + oIdx)}) {opt} {oIdx === q.correctAnswer ? '✓' : ''}
                          </div>
                        ))}
                      </div>
                      {q.explanation && <p className="text-slate-400 italic">Explanation: {q.explanation}</p>}
                    </div>
                  ))}
                </div>
              )}

              {selectedItem.category === 'flashcards' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(selectedItem.rawItem as FlashcardDeck).cards.map((c, idx) => (
                    <div key={idx} className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1 text-xs">
                      <span className="font-bold text-indigo-600 block">Q: {c.front}</span>
                      <span className="text-slate-600 dark:text-slate-400 block">A: {c.back}</span>
                    </div>
                  ))}
                </div>
              )}

              {selectedItem.category === 'plans' && (
                <div className="space-y-3 text-xs">
                  <p className="text-slate-600 dark:text-slate-300">
                    {(selectedItem.rawItem as StudyPlanRecord).summary}
                  </p>
                  {(selectedItem.rawItem as StudyPlanRecord).schedule.map((day, idx) => (
                    <div key={idx} className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5">
                      <span className="font-bold text-slate-900 dark:text-slate-100 block">{day.dayName} ({day.date})</span>
                      <div className="space-y-1 pl-2">
                        {day.sessions.map((s, sIdx) => (
                          <div key={sIdx} className="text-slate-600 dark:text-slate-400">
                            • [{s.startTime}] {s.subject}: {s.topic} ({s.durationMinutes}m)
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  onNavigate(selectedItem.targetView);
                  setSelectedItem(null);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Open in Study Tool</span>
              </button>

              <button
                type="button"
                onClick={() => handleDeleteItem(selectedItem)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
