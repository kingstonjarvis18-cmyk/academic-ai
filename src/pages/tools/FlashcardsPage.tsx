import React, { useState, useEffect } from 'react';
import {
  Layers,
  Sparkles,
  RotateCw,
  CheckCircle,
  HelpCircle,
  Shuffle,
  RotateCcw,
  Search,
  Trash2,
  Calendar,
  SlidersHorizontal,
} from 'lucide-react';
import { AcademicSettings, FlashcardDeck, FlashcardItem } from '../../types';
import { sendAcademicTool } from '../../services/api';
import {
  saveFlashcardDeck,
  getAllFlashcardDecks,
  deleteFlashcardDeck,
} from '../../storage/flashcards';
import { ToolHeader } from '../../components/tools/ToolHeader';
import { ToolLayout } from '../../components/tools/ToolLayout';
import { ToolActionButtons } from '../../components/tools/ToolActionButtons';
import { ToolEmptyState } from '../../components/tools/ToolEmptyState';
import { ToolLoadingState } from '../../components/tools/ToolLoadingState';
import { ToolErrorState } from '../../components/tools/ToolErrorState';

interface FlashcardsPageProps {
  settings: AcademicSettings;
  onRefreshData?: () => Promise<void>;
}

export const FlashcardsPage: React.FC<FlashcardsPageProps> = ({
  settings,
  onRefreshData,
}) => {
  const [activeTab, setActiveTab] = useState<'generator' | 'history'>('generator');
  const [mode, setMode] = useState<'topic' | 'text'>('topic');
  const [source, setSource] = useState('');
  const [cardCount, setCardCount] = useState<number>(10);
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Medium');

  // Active Deck State
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentDeck, setCurrentDeck] = useState<FlashcardDeck | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [knownCards, setKnownCards] = useState<Record<string, boolean>>({});
  const [isSaved, setIsSaved] = useState(false);

  // Saved Decks History
  const [savedDecks, setSavedDecks] = useState<FlashcardDeck[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  const loadSavedDecks = async () => {
    try {
      const decks = await getAllFlashcardDecks();
      setSavedDecks(decks);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadSavedDecks();
  }, []);

  const handleGenerate = async () => {
    if (!source.trim()) return;

    setLoading(true);
    setError(null);
    setIsSaved(false);
    setCurrentIndex(0);
    setIsFlipped(false);
    setKnownCards({});

    try {
      const response = await sendAcademicTool<{ title: string; cards: FlashcardItem[] }>({
        tool: 'flashcards',
        input: {
          mode,
          source: source.trim(),
          cardCount,
          difficulty,
        },
        academicLevel: settings.academicLevel,
        subject: settings.subject,
        language: settings.language,
        responseStyle: settings.responseStyle,
        thinkingMode: settings.highThinkingEnabled,
      });

      const data = response.data;
      const newDeck: FlashcardDeck = {
        id: `deck_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        title: data.title || `${settings.subject} Flashcards: ${source.slice(0, 30)}`,
        subject: settings.subject,
        academicLevel: settings.academicLevel,
        cards: data.cards || [],
        createdAt: Date.now(),
      };

      setCurrentDeck(newDeck);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to generate flashcards.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveDeck = async () => {
    if (!currentDeck) return;
    try {
      await saveFlashcardDeck(currentDeck);
      setIsSaved(true);
      await loadSavedDecks();
      if (onRefreshData) await onRefreshData();
    } catch {
      setError('Failed to save flashcard deck.');
    }
  };

  const handleDeleteSaved = async (id: string) => {
    try {
      await deleteFlashcardDeck(id);
      await loadSavedDecks();
      if (currentDeck?.id === id) {
        setCurrentDeck(null);
      }
      if (onRefreshData) await onRefreshData();
    } catch {
      // ignore
    }
  };

  const markCard = (id: string, known: boolean) => {
    setKnownCards((prev) => ({ ...prev, [id]: known }));
    if (currentDeck && currentIndex < currentDeck.cards.length - 1) {
      setIsFlipped(false);
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const handleShuffle = () => {
    if (!currentDeck) return;
    const shuffled = [...currentDeck.cards].sort(() => Math.random() - 0.5);
    setCurrentDeck({ ...currentDeck, cards: shuffled });
    setCurrentIndex(0);
    setIsFlipped(false);
  };

  const handleResetStudy = () => {
    setCurrentIndex(0);
    setIsFlipped(false);
    setKnownCards({});
  };

  const handleCopy = () => {
    if (!currentDeck) return;
    let txt = `${currentDeck.title}\n\n`;
    currentDeck.cards.forEach((c, idx) => {
      txt += `Card ${idx + 1}:\nFront: ${c.front}\nBack: ${c.back}\n\n`;
    });
    navigator.clipboard.writeText(txt);
  };

  const handleDownloadTxt = () => {
    if (!currentDeck) return;
    let txt = `${currentDeck.title}\nSubject: ${currentDeck.subject} | Level: ${currentDeck.academicLevel}\nDate: ${new Date().toLocaleDateString()}\n\n`;
    currentDeck.cards.forEach((c, idx) => {
      txt += `[Card ${idx + 1}]\nQ: ${c.front}\nA: ${c.back}\n\n`;
    });

    const blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `flashcards-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredDecks = savedDecks.filter((d) =>
    d.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.subject.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const currentCard = currentDeck?.cards[currentIndex];
  const knownCount = Object.values(knownCards).filter(Boolean).length;
  const reviewCount = Object.values(knownCards).filter((v) => v === false).length;

  return (
    <ToolLayout
      header={
        <ToolHeader
          icon={Layers}
          title="Active Recall Flashcards"
          description="Build retention through atomic, two-sided study cards. Test your memory, mark difficulty, and track mastery."
          badge={`${settings.academicLevel} • ${settings.subject}`}
        />
      }
      activeTab={activeTab}
      onTabChange={setActiveTab}
      historyCount={savedDecks.length}
      historySection={
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-6 shadow-xs">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                Saved Flashcard Decks ({savedDecks.length})
              </h2>
              <p className="text-xs text-slate-500">
                Study decks persisted locally on your device.
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search flashcard decks..."
                className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {filteredDecks.length === 0 ? (
            <div className="py-12 text-center text-slate-500 text-sm">
              {savedDecks.length === 0
                ? 'No flashcard decks created yet. Generate a deck in the Create New tab!'
                : 'No decks match your search.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredDecks.map((deck) => (
                <div
                  key={deck.id}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 hover:border-indigo-300 dark:hover:border-indigo-700 transition-colors flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/60 px-2 py-0.5 rounded-md border border-rose-100 dark:border-rose-900">
                        {deck.subject}
                      </span>
                      <span className="text-[11px] text-slate-400 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(deck.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 line-clamp-1">
                      {deck.title}
                    </h4>
                    <p className="text-xs text-slate-500">
                      {deck.cards.length} Cards in Deck
                    </p>
                  </div>

                  <div className="pt-3 mt-3 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => {
                        setCurrentDeck(deck);
                        setCurrentIndex(0);
                        setIsFlipped(false);
                        setKnownCards({});
                        setIsSaved(true);
                        setActiveTab('generator');
                      }}
                      className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      Study Deck
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteSaved(deck.id)}
                      className="p-1 text-slate-400 hover:text-rose-600 transition-colors"
                      title="Delete deck"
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
            <div className="grid grid-cols-2 gap-2 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setMode('topic')}
                className={`py-2 rounded-lg text-xs font-bold transition-all ${
                  mode === 'topic'
                    ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Topic Prompt
              </button>
              <button
                type="button"
                onClick={() => setMode('text')}
                className={`py-2 rounded-lg text-xs font-bold transition-all ${
                  mode === 'text'
                    ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Study Material
              </button>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
              {mode === 'topic' ? 'Flashcard Topic' : 'Source Notes / Vocabulary List'}
            </label>
            {mode === 'topic' ? (
              <input
                type="text"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                placeholder="e.g. Nervous System Anatomy, Microeconomics Key Terms, Calculus Derivatives..."
                className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 outline-none focus:border-indigo-500"
              />
            ) : (
              <textarea
                value={source}
                onChange={(e) => setSource(e.target.value)}
                placeholder="Paste key terms, definitions, formulas, or concepts..."
                rows={6}
                className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 outline-none focus:border-indigo-500 resize-y"
              />
            )}
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-500" />
              <span>Deck Parameters</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Card Count
                </label>
                <select
                  value={cardCount}
                  onChange={(e) => setCardCount(Number(e.target.value))}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500"
                >
                  <option value={5}>5 Cards</option>
                  <option value={10}>10 Cards</option>
                  <option value={15}>15 Cards</option>
                  <option value={20}>20 Cards</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Difficulty
                </label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as any)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={handleGenerate}
              disabled={loading || !source.trim()}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs transition-colors disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              <span>{loading ? 'Building Flashcards...' : 'Generate Flashcards'}</span>
            </button>
          </div>
        </div>
      }
      outputSection={
        <div className="space-y-4">
          {error && <ToolErrorState error={error} onRetry={handleGenerate} />}

          {loading && (
            <ToolLoadingState
              toolName="Flashcards Engine"
              stepDescription="Synthesizing memory cues, formulating atomic prompts, and refining explanations..."
              thinkingMode={settings.highThinkingEnabled}
            />
          )}

          {!loading && !error && !currentDeck && (
            <ToolEmptyState
              icon={Layers}
              title="Active Recall Flashcards"
              description="Input a topic or paste textbook text to generate interactive flip cards for memorization and testing."
              tips={[
                'Click card or flip button to reveal answer',
                'Mark cards as Known or Need Review',
                'Shuffle deck for randomized recall practice',
              ]}
            />
          )}

          {!loading && currentDeck && currentCard && (
            <div className="space-y-5">
              {/* Header Info */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    {currentDeck.title}
                  </h3>
                  <div className="flex items-center gap-3 text-xs text-slate-500 mt-0.5">
                    <span>Card {currentIndex + 1} of {currentDeck.cards.length}</span>
                    <span className="text-emerald-600 font-semibold">✓ {knownCount} Known</span>
                    <span className="text-amber-600 font-semibold">⚡ {reviewCount} Review</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={handleShuffle}
                    className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 border border-slate-200 dark:border-slate-700 transition-colors"
                    title="Shuffle Deck"
                  >
                    <Shuffle className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={handleResetStudy}
                    className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 border border-slate-200 dark:border-slate-700 transition-colors"
                    title="Restart from Beginning"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>

                  <ToolActionButtons
                    onCopy={handleCopy}
                    onSave={handleSaveDeck}
                    onDownloadTxt={handleDownloadTxt}
                    onRegenerate={handleGenerate}
                    isSaved={isSaved}
                  />
                </div>
              </div>

              {/* Interactive Flip Card */}
              <div
                onClick={() => setIsFlipped(!isFlipped)}
                className="relative min-h-[260px] sm:min-h-[300px] cursor-pointer rounded-3xl p-8 flex flex-col justify-between border transition-all duration-300 shadow-md bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-600 select-none group"
              >
                {/* Top Status */}
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="font-bold uppercase tracking-wider text-[11px] text-indigo-600 dark:text-indigo-400">
                    {isFlipped ? 'Answer Side' : 'Question Side'}
                  </span>
                  <span className="flex items-center gap-1 text-[11px] group-hover:text-indigo-600 transition-colors">
                    <RotateCw className="w-3 h-3" />
                    <span>Click anywhere to flip</span>
                  </span>
                </div>

                {/* Card Body */}
                <div className="py-6 text-center">
                  <p className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100 leading-relaxed max-w-xl mx-auto">
                    {isFlipped ? currentCard.back : currentCard.front}
                  </p>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-indigo-600 h-full transition-all duration-300"
                    style={{
                      width: `${((currentIndex + 1) / currentDeck.cards.length) * 100}%`,
                    }}
                  />
                </div>
              </div>

              {/* Card Action Controls: Known / Review / Nav */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsFlipped(false);
                      setCurrentIndex((prev) => Math.max(0, prev - 1));
                    }}
                    disabled={currentIndex === 0}
                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 border border-slate-200 dark:border-slate-700 transition-colors disabled:opacity-40"
                  >
                    Previous Card
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsFlipped(false);
                      setCurrentIndex((prev) => Math.min(currentDeck.cards.length - 1, prev + 1));
                    }}
                    disabled={currentIndex === currentDeck.cards.length - 1}
                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 border border-slate-200 dark:border-slate-700 transition-colors disabled:opacity-40"
                  >
                    Next Card
                  </button>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => markCard(currentCard.id, false)}
                    className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 hover:bg-amber-100 transition-colors"
                  >
                    <HelpCircle className="w-4 h-4" />
                    <span>Need Review</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => markCard(currentCard.id, true)}
                    className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 transition-colors"
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span>I Know This</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      }
    />
  );
};
