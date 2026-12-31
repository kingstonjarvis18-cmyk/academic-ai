import React, { useState } from 'react';
import {
  Bookmark,
  Search,
  Copy,
  Check,
  Trash2,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Clock,
  Filter,
} from 'lucide-react';
import { SavedItem, Subject } from '../types';
import { SUBJECTS } from '../constants/academic';
import { MarkdownRenderer } from '../components/common/MarkdownRenderer';

interface SavedPageProps {
  savedItems: SavedItem[];
  onRemoveSaved: (savedId: string) => Promise<void>;
  onSelectChat: (chatId: string) => void;
  onNavigateToChat: () => void;
}

export const SavedPage: React.FC<SavedPageProps> = ({
  savedItems,
  onRemoveSaved,
  onSelectChat,
  onNavigateToChat,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubject, setSelectedSubject] = useState<string>('ALL');
  const [expandedIdMap, setExpandedIdMap] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredItems = savedItems.filter((item) => {
    const matchesSubject = selectedSubject === 'ALL' || item.subject === selectedSubject;
    const query = searchQuery.toLowerCase().trim();
    if (!query) return matchesSubject;

    const matchesTitle = item.title.toLowerCase().includes(query);
    const matchesContent = item.content.toLowerCase().includes(query);
    return matchesSubject && (matchesTitle || matchesContent);
  });

  const toggleExpand = (savedId: string) => {
    setExpandedIdMap((prev) => ({ ...prev, [savedId]: !prev[savedId] }));
  };

  const handleCopy = async (savedId: string, content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(savedId);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error('Failed to copy', err);
    }
  };

  const handleOpenSourceChat = (chatId?: string) => {
    if (!chatId) return;
    onSelectChat(chatId);
    onNavigateToChat();
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
          Saved Answers
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          {savedItems.length} {savedItems.length === 1 ? 'item' : 'items'} bookmarked in local storage
        </p>
      </div>

      {/* Search and filter controls */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search saved answers and notes..."
            className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 shadow-xs"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400 shrink-0 hidden sm:block" />
          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 font-medium outline-none cursor-pointer shadow-xs"
          >
            <option value="ALL">All Subjects</option>
            {SUBJECTS.map((subj) => (
              <option key={subj} value={subj}>
                {subj}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* List */}
      {savedItems.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center shadow-xs">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 mx-auto flex items-center justify-center mb-3">
            <Bookmark className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-1">
            No saved answers yet
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto mb-4">
            Tap the bookmark &ldquo;Save&rdquo; icon on any AI response during a chat session to store it here for quick reference.
          </p>
          <button
            onClick={onNavigateToChat}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold rounded-xl transition"
          >
            Go to AI Tutor
          </button>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center shadow-xs">
          <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
            No saved items match your filter
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedSubject('ALL');
            }}
            className="mt-2 text-xs text-indigo-600 dark:text-indigo-400 font-semibold hover:underline"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredItems.map((item) => {
            const isExpanded = !!expandedIdMap[item.savedId];

            return (
              <div
                key={item.savedId}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs transition"
              >
                {/* Item Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      {item.subject && (
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200/50">
                          {item.subject}
                        </span>
                      )}
                      <span className="text-[11px] text-slate-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(item.createdAt).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {item.title}
                    </h3>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1.5 self-end sm:self-auto">
                    <button
                      onClick={() => handleCopy(item.savedId, item.content)}
                      type="button"
                      title="Copy content"
                      className="p-1.5 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition text-xs flex items-center gap-1"
                    >
                      {copiedId === item.savedId ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-500" />
                          <span className="text-emerald-500 text-xs font-semibold">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span className="text-xs">Copy</span>
                        </>
                      )}
                    </button>

                    {item.chatId && (
                      <button
                        onClick={() => handleOpenSourceChat(item.chatId)}
                        type="button"
                        title="Open in conversation"
                        className="p-1.5 text-slate-500 hover:text-indigo-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition text-xs flex items-center gap-1"
                      >
                        <ExternalLink className="w-4 h-4" />
                        <span className="text-xs hidden sm:inline">Open Chat</span>
                      </button>
                    )}

                    <button
                      onClick={() => onRemoveSaved(item.savedId)}
                      type="button"
                      title="Delete saved answer"
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 transition text-xs"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Content preview or full markdown */}
                <div className={`overflow-hidden transition-all ${isExpanded ? '' : 'max-h-36 relative'}`}>
                  <MarkdownRenderer content={item.content} />
                  {!isExpanded && (
                    <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white dark:from-slate-900 to-transparent pointer-events-none" />
                  )}
                </div>

                {/* Expand / Collapse Button */}
                <button
                  onClick={() => toggleExpand(item.savedId)}
                  className="mt-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                >
                  {isExpanded ? (
                    <>
                      <span>Show Less</span>
                      <ChevronUp className="w-3.5 h-3.5" />
                    </>
                  ) : (
                    <>
                      <span>Show Full Answer</span>
                      <ChevronDown className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
