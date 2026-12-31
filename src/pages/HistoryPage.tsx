import React, { useState, useEffect } from 'react';
import {
  Search,
  MessageSquare,
  Trash2,
  Edit2,
  Clock,
  ArrowRight,
  Filter,
  Plus,
  Check,
  X,
} from 'lucide-react';
import { Chat, Subject } from '../types';
import { SUBJECTS } from '../constants/academic';
import { searchChats, SearchResult } from '../storage/chats';

interface HistoryPageProps {
  chats: Chat[];
  onSelectChat: (chatId: string) => void;
  onDeleteChat: (chatId: string) => Promise<void>;
  onRenameChat: (chatId: string, newTitle: string) => Promise<void>;
  onNewChat: () => void;
}

export const HistoryPage: React.FC<HistoryPageProps> = ({
  chats,
  onSelectChat,
  onDeleteChat,
  onRenameChat,
  onNewChat,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubject, setSelectedSubject] = useState<string>('ALL');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [editingChatId, setEditingChatId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Perform debounced local search across titles and messages
  useEffect(() => {
    let isMounted = true;
    setIsSearching(true);

    const timer = setTimeout(async () => {
      try {
        const results = await searchChats(searchQuery);
        if (isMounted) {
          setSearchResults(results);
        }
      } catch (err) {
        console.error('Failed to search local chats', err);
      } finally {
        if (isMounted) setIsSearching(false);
      }
    }, 150);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [searchQuery, chats]);

  // Filter results by subject if specified
  const filteredResults = searchResults.filter((result) => {
    if (selectedSubject === 'ALL') return true;
    return result.chat.subject === selectedSubject;
  });

  const handleStartEdit = (chat: Chat, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingChatId(chat.chatId);
    setEditingTitle(chat.title);
  };

  const handleSaveEdit = async (chatId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (editingTitle.trim()) {
      await onRenameChat(chatId, editingTitle.trim());
    }
    setEditingChatId(null);
  };

  const handleDelete = async (chatId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    await onDeleteChat(chatId);
    setConfirmDeleteId(null);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            Chat History
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            {chats.length} {chats.length === 1 ? 'conversation' : 'conversations'} stored locally on your device
          </p>
        </div>

        <button
          onClick={onNewChat}
          className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold rounded-xl transition shadow-xs self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Chat</span>
        </button>
      </div>

      {/* Search Bar & Subject Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search titles and message contents locally..."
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

      {/* List / Grid of Chats */}
      {chats.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center shadow-xs">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 mx-auto flex items-center justify-center mb-3">
            <MessageSquare className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-1">
            You haven&apos;t started a conversation yet
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mb-4">
            Ask Academic Hub AI a study question to build your personal library.
          </p>
          <button
            onClick={onNewChat}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold rounded-xl transition"
          >
            Start Your First Chat
          </button>
        </div>
      ) : filteredResults.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center shadow-xs">
          <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
            No conversations match &ldquo;{searchQuery}&rdquo;
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Try searching for another topic or clear filters.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedSubject('ALL');
            }}
            className="mt-3 text-xs text-indigo-600 dark:text-indigo-400 font-semibold hover:underline"
          >
            Clear Search
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredResults.map(({ chat, matchedContentSnippet, matchedIn }) => {
            const isEditing = editingChatId === chat.chatId;
            const isDeleting = confirmDeleteId === chat.chatId;

            return (
              <div
                key={chat.chatId}
                onClick={() => onSelectChat(chat.chatId)}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700 rounded-2xl p-4 sm:p-5 transition shadow-xs hover:shadow cursor-pointer group flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200/50 dark:border-indigo-800/50">
                      {chat.subject || 'General'}
                    </span>
                    {chat.academicLevel && (
                      <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                        • {chat.academicLevel}
                      </span>
                    )}
                    <span className="text-[11px] text-slate-400 flex items-center gap-1 ml-auto sm:ml-2">
                      <Clock className="w-3 h-3" />
                      {new Date(chat.updatedAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                  </div>

                  {isEditing ? (
                    <div className="flex items-center gap-2 my-1" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="text"
                        value={editingTitle}
                        onChange={(e) => setEditingTitle(e.target.value)}
                        className="w-full max-w-sm px-2.5 py-1 text-sm bg-slate-50 dark:bg-slate-800 border border-indigo-400 rounded-lg outline-none font-bold"
                        autoFocus
                      />
                      <button
                        onClick={(e) => handleSaveEdit(chat.chatId, e)}
                        className="p-1.5 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded"
                        title="Save title"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingChatId(null);
                        }}
                        className="p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded"
                        title="Cancel"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <h3 className="text-base font-bold text-slate-900 dark:text-white truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition">
                      {chat.title}
                    </h3>
                  )}

                  {matchedIn === 'message' && matchedContentSnippet && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 italic line-clamp-1">
                      Matched in answer: &ldquo;{matchedContentSnippet}&rdquo;
                    </p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 shrink-0 justify-end" onClick={(e) => e.stopPropagation()}>
                  {!isEditing && (
                    <button
                      onClick={(e) => handleStartEdit(chat, e)}
                      title="Rename conversation"
                      className="p-2 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition text-xs"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                  )}

                  {isDeleting ? (
                    <div className="flex items-center gap-1 bg-rose-50 dark:bg-rose-950/60 p-1 rounded-xl border border-rose-200 dark:border-rose-800">
                      <span className="text-[11px] text-rose-600 font-semibold px-1">Delete?</span>
                      <button
                        onClick={(e) => handleDelete(chat.chatId, e)}
                        className="px-2 py-0.5 bg-rose-600 text-white rounded-lg text-xs font-bold"
                      >
                        Yes
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setConfirmDeleteId(null);
                        }}
                        className="px-2 py-0.5 text-slate-500 text-xs"
                      >
                        No
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setConfirmDeleteId(chat.chatId);
                      }}
                      title="Delete conversation"
                      className="p-2 text-slate-400 hover:text-rose-600 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/40 transition text-xs"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}

                  <button
                    onClick={() => onSelectChat(chat.chatId)}
                    className="p-2 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 rounded-xl transition"
                    title="Open chat"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
