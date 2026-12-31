import React, { useState, useEffect, useRef } from 'react';
import {
  Send,
  Sparkles,
  RefreshCw,
  Copy,
  Bookmark,
  Check,
  Edit2,
  Trash2,
  Square,
  AlertCircle,
  WifiOff,
  Brain,
  ChevronDown,
  User,
  Info,
} from 'lucide-react';
import { Chat, Message, AcademicSettings, AcademicLevel, Subject } from '../types';
import { ACADEMIC_LEVELS, SUBJECTS } from '../constants/academic';
import { MarkdownRenderer } from '../components/common/MarkdownRenderer';
import { sendAcademicChat, AcademicApiError } from '../services/api';
import { generateChatTitle } from '../storage/chats';
import { APP_ICON_PATH } from '../constants/branding';

interface ChatPageProps {
  activeChat: Chat | null;
  activeChatId: string | null;
  messages: Message[];
  settings: AcademicSettings;
  isLoadingMessages: boolean;
  onSendMessage: (msg: Omit<Message, 'messageId' | 'createdAt'>) => Promise<Message>;
  onRenameChat: (chatId: string, newTitle: string) => Promise<void>;
  onDeleteChat: (chatId: string) => Promise<void>;
  onSaveAnswer: (msg: Message, chatTitle?: string) => Promise<void>;
  onStartNewChat: (prompt?: string) => Promise<string>;
  onUpdateSettings: (partial: Partial<AcademicSettings>) => Promise<void>;
  initialPrompt?: string;
  onClearInitialPrompt?: () => void;
}

export const ChatPage: React.FC<ChatPageProps> = ({
  activeChat,
  activeChatId,
  messages,
  settings,
  isLoadingMessages,
  onSendMessage,
  onRenameChat,
  onDeleteChat,
  onSaveAnswer,
  onStartNewChat,
  onUpdateSettings,
  initialPrompt,
  onClearInitialPrompt,
}) => {
  const [inputText, setInputText] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [savedIdMap, setSavedIdMap] = useState<Record<string, boolean>>({});
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editedTitle, setEditedTitle] = useState('');
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isOffline, setIsOffline] = useState(typeof navigator !== 'undefined' ? !navigator.onLine : false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const isSubmittingRef = useRef<boolean>(false);

  // Monitor network online/offline status
  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Set edited title when active chat changes
  useEffect(() => {
    if (activeChat) {
      setEditedTitle(activeChat.title);
    }
  }, [activeChat]);

  // Handle initial prompt from Dashboard or Landing page
  useEffect(() => {
    if (initialPrompt && initialPrompt.trim()) {
      setInputText(initialPrompt);
      if (onClearInitialPrompt) onClearInitialPrompt();
      setTimeout(() => {
        if (textareaRef.current) {
          textareaRef.current.focus();
          textareaRef.current.selectionStart = textareaRef.current.value.length;
          textareaRef.current.selectionEnd = textareaRef.current.value.length;
        }
      }, 50);
    }
  }, [initialPrompt, onClearInitialPrompt]);

  // Auto-scroll to bottom of messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isGenerating, errorMessage]);

  // Auto-grow textarea
  const adjustTextareaHeight = () => {
    const el = textareaRef.current;
    if (el) {
      el.style.height = 'auto';
      const newHeight = Math.min(el.scrollHeight, 180);
      el.style.height = `${newHeight}px`;
    }
  };

  useEffect(() => {
    adjustTextareaHeight();
  }, [inputText]);

  // Execute AI question submission
  const handleSubmit = async (textToSend?: string) => {
    const content = (textToSend !== undefined ? textToSend : inputText).trim();
    if (!content || isGenerating || isSubmittingRef.current) return;

    if (isOffline) {
      setErrorMessage('You are offline. Reconnect to the internet to ask Academic Hub AI a new question.');
      return;
    }

    isSubmittingRef.current = true;
    setErrorMessage(null);
    setInputText('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }

    let targetChatId = activeChatId;

    // If no active chat, create one now with generated title
    if (!targetChatId) {
      const generatedTitle = generateChatTitle(content);
      targetChatId = await onStartNewChat(generatedTitle);
    } else if (messages.length === 0 && activeChat && activeChat.title === 'New Study Chat') {
      // Automatically update the title from the first question
      const generatedTitle = generateChatTitle(content);
      await onRenameChat(targetChatId, generatedTitle);
    }

    // 1. Add student message to local storage
    await onSendMessage({
      chatId: targetChatId,
      role: 'user',
      content,
    });

    // 2. Prepare payload and call server
    const historyPayload = messages.map((m) => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    }));

    const abortController = new AbortController();
    abortControllerRef.current = abortController;
    setIsGenerating(true);

    try {
      const response = await sendAcademicChat(
        {
          message: content,
          history: historyPayload,
          academicLevel: activeChat?.academicLevel || settings.academicLevel,
          subject: (activeChat?.subject as string) || (settings.subject === 'Other' && settings.customSubject ? settings.customSubject : settings.subject),
          language: settings.language,
          responseStyle: settings.responseStyle,
          thinkingMode: settings.highThinkingEnabled,
          requestId: `chat_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        },
        abortController.signal
      );

      // 3. Add AI response to local storage
      await onSendMessage({
        chatId: targetChatId,
        role: 'assistant',
        content: response.message,
        thinkingMode: response.thinkingUsed,
      });
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        // User deliberately stopped generation
        return;
      }
      const msg = err instanceof AcademicApiError ? err.message : 'Academic Hub AI is temporarily unavailable. Please try again.';
      setErrorMessage(msg);
    } finally {
      setIsGenerating(false);
      isSubmittingRef.current = false;
      abortControllerRef.current = null;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleStopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setIsGenerating(false);
    }
  };

  // Copy AI response action
  const handleCopyMessage = async (messageId: string, content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(messageId);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error('Failed to copy text', err);
    }
  };

  // Save AI response action to IndexedDB
  const handleSaveMessage = async (msg: Message) => {
    try {
      await onSaveAnswer(msg, activeChat?.title);
      setSavedIdMap((prev) => ({ ...prev, [msg.messageId]: true }));
    } catch (err) {
      console.error('Failed to save message', err);
    }
  };

  // Regenerate action for the last prompt
  const handleRegenerate = async () => {
    if (isGenerating || messages.length === 0) return;

    // Find the last user message
    const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user');
    if (!lastUserMsg) return;

    // Remove the trailing assistant message if it exists so we don't produce duplicate answers
    // Send request using the last user prompt content
    await handleSubmit(lastUserMsg.content);
  };

  const handleSaveTitle = async () => {
    if (!activeChatId) return;
    await onRenameChat(activeChatId, editedTitle);
    setIsEditingTitle(false);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] max-w-5xl mx-auto w-full">
      {/* Screen Reader Live Region for Assistant Status */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {isGenerating && 'Academic Hub AI is thinking and preparing your explanation...'}
        {!isGenerating && messages.length > 0 && messages[messages.length - 1].role === 'assistant' && 'Academic Hub AI response is ready.'}
        {errorMessage && `Academic Hub AI error: ${errorMessage}`}
        {isOffline && 'You are currently offline.'}
      </div>

      {/* Offline Warning Banner */}
      {isOffline && (
        <div role="status" className="bg-amber-500/10 border-b border-amber-500/20 px-4 py-2 text-amber-700 dark:text-amber-300 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <WifiOff className="w-4 h-4" />
            <span>You are offline. Existing chats remain viewable from local storage. Reconnect to ask new questions.</span>
          </div>
        </div>
      )}

      {/* Chat Session Context Bar */}
      <div className="border-b border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
        {/* Title editing */}
        <div className="flex items-center gap-2 min-w-0 flex-1">
          {isEditingTitle ? (
            <div className="flex items-center gap-1.5 w-full max-w-md">
              <input
                type="text"
                aria-label="Chat title"
                value={editedTitle}
                onChange={(e) => setEditedTitle(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSaveTitle()}
                className="w-full px-2.5 py-1 text-sm bg-white dark:bg-slate-800 border border-indigo-400 rounded-lg outline-none font-semibold text-slate-900 dark:text-white"
                autoFocus
              />
              <button
                onClick={handleSaveTitle}
                aria-label="Save title"
                className="px-2.5 py-1 bg-indigo-600 text-white rounded-lg text-xs font-semibold"
              >
                Save
              </button>
              <button
                onClick={() => setIsEditingTitle(false)}
                aria-label="Cancel title editing"
                className="px-2 py-1 text-slate-500 text-xs"
              >
                Cancel
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                {activeChat ? activeChat.title : 'New Study Session'}
              </h2>
              {activeChat && (
                <button
                  onClick={() => {
                    setEditedTitle(activeChat.title);
                    setIsEditingTitle(true);
                  }}
                  title="Rename chat"
                  aria-label="Rename study chat"
                  className="p-1 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded transition"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Academic Profile Selectors and Delete Action */}
        <div className="flex items-center gap-2 text-xs">
          {/* Level selector */}
          <div className="flex items-center gap-1">
            <select
              aria-label="Academic Level"
              value={activeChat?.academicLevel || settings.academicLevel}
              onChange={(e) => onUpdateSettings({ academicLevel: e.target.value as AcademicLevel })}
              className="bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1 text-slate-700 dark:text-slate-300 font-medium outline-none cursor-pointer text-xs"
            >
              {ACADEMIC_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          {/* Subject selector */}
          <div className="flex items-center gap-1">
            <select
              aria-label="Academic Subject"
              value={activeChat?.subject || settings.subject}
              onChange={(e) => onUpdateSettings({ subject: e.target.value as Subject })}
              className="bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1 text-slate-700 dark:text-slate-300 font-medium outline-none cursor-pointer text-xs"
            >
              {SUBJECTS.map((subj) => (
                <option key={subj} value={subj}>
                  {subj}
                </option>
              ))}
            </select>
          </div>

          {/* Delete chat button */}
          {activeChat && (
            <>
              {isConfirmingDelete ? (
                <div className="flex items-center gap-1 bg-rose-50 dark:bg-rose-950/50 p-1 rounded-lg border border-rose-200 dark:border-rose-800">
                  <span className="text-[11px] text-rose-600 dark:text-rose-300 font-medium px-1">Delete?</span>
                  <button
                    onClick={() => {
                      onDeleteChat(activeChat.chatId);
                      setIsConfirmingDelete(false);
                    }}
                    className="px-1.5 py-0.5 bg-rose-600 text-white rounded text-[11px] font-bold hover:bg-rose-700"
                  >
                    Yes
                  </button>
                  <button
                    onClick={() => setIsConfirmingDelete(false)}
                    className="px-1.5 py-0.5 text-slate-500 text-[11px]"
                  >
                    No
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setIsConfirmingDelete(true)}
                  title="Delete this chat"
                  className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30 transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
        {isLoadingMessages ? (
          <div className="flex items-center justify-center h-48 text-slate-400 text-xs">
            <span>Loading conversation from local storage...</span>
          </div>
        ) : messages.length === 0 ? (
          /* Empty State */
          <div className="flex flex-col items-center justify-center min-h-[300px] text-center max-w-lg mx-auto p-6">
            <img
              src={APP_ICON_PATH}
              alt="Academic Hub AI logo"
              className="w-16 h-16 rounded-2xl object-contain mb-4 shadow-lg shadow-indigo-950/20 border border-slate-200 dark:border-slate-800"
            />
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
              Ready to Study with Academic Hub AI
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-6">
              Ask any question to receive step-by-step academic explanations, verified formulas, code corrections, and study guidance.
            </p>
            <div className="w-full space-y-2 text-left">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block px-1">
                Suggested Prompts
              </span>
              {[
                "Explain Newton's Second Law with real-world examples",
                'How does DNA replication work step by step?',
                'Solve for x: 3x^2 - 12x + 9 = 0 showing working',
                'What is the difference between TCP and UDP in computer networks?',
              ].map((sample, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setInputText(sample);
                    if (textareaRef.current) textareaRef.current.focus();
                  }}
                  className="w-full text-left p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-300 dark:hover:border-indigo-700 text-xs font-medium text-slate-700 dark:text-slate-300 transition shadow-2xs hover:shadow-xs"
                >
                  &ldquo;{sample}&rdquo;
                </button>
              ))}
            </div>
          </div>
        ) : (
          /* Message List */
          messages.map((msg) => {
            const isUser = msg.role === 'user';
            const isSaved = savedIdMap[msg.messageId];

            return (
              <div
                key={msg.messageId}
                className={`flex gap-3 sm:gap-4 ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isUser && (
                  <img
                    src={APP_ICON_PATH}
                    alt="Academic Hub AI"
                    className="w-8 h-8 rounded-xl object-contain shrink-0 shadow-xs mt-1 border border-slate-200 dark:border-slate-800"
                  />
                )}

                <div
                  className={`max-w-[85%] sm:max-w-[78%] rounded-2xl px-4 sm:px-5 py-3.5 shadow-2xs ${
                    isUser
                      ? 'bg-indigo-600 text-white rounded-br-xs'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 rounded-bl-xs'
                  }`}
                >
                  {/* Thinking badge if deep reasoning was used */}
                  {!isUser && msg.thinkingMode && (
                    <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 text-[10px] font-semibold text-sky-700 dark:text-sky-300 mb-2.5">
                      <Brain className="w-3 h-3 text-sky-500" />
                      <span>Deep Reasoning Applied</span>
                    </div>
                  )}

                  {isUser ? (
                    <p className="text-sm sm:text-base leading-relaxed whitespace-pre-wrap">
                      {msg.content}
                    </p>
                  ) : (
                    <MarkdownRenderer content={msg.content} />
                  )}

                  {/* Message Action Bar (Copy, Save, Regenerate) */}
                  {!isUser && (
                    <div className="flex items-center gap-2 mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 text-xs">
                      {/* Copy Action */}
                      <button
                        onClick={() => handleCopyMessage(msg.messageId, msg.content)}
                        type="button"
                        aria-label="Copy AI response"
                        className="flex items-center gap-1 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 px-2 py-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                      >
                        {copiedId === msg.messageId ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-500" />
                            <span className="text-emerald-500 font-semibold">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>

                      {/* Save Action */}
                      <button
                        onClick={() => handleSaveMessage(msg)}
                        type="button"
                        aria-label="Save response to local library"
                        className="flex items-center gap-1 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 px-2 py-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                      >
                        {isSaved ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-indigo-500" />
                            <span className="text-indigo-500 font-semibold">Saved</span>
                          </>
                        ) : (
                          <>
                            <Bookmark className="w-3.5 h-3.5" />
                            <span>Save</span>
                          </>
                        )}
                      </button>

                      {/* Regenerate Action (Available for the latest AI answer) */}
                      <button
                        onClick={handleRegenerate}
                        disabled={isGenerating}
                        type="button"
                        aria-label="Regenerate response"
                        className="flex items-center gap-1 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 px-2 py-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition disabled:opacity-50"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
                        <span>Regenerate</span>
                      </button>
                    </div>
                  )}
                </div>

                {isUser && (
                  <div className="w-8 h-8 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center text-xs font-bold shrink-0 mt-1">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            );
          })
        )}

        {/* Loading Experience: "Academic Hub AI is thinking…" (Section 20) */}
        {isGenerating && (
          <div className="flex gap-3 sm:gap-4 items-start">
            <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center text-xs font-bold shrink-0 shadow-xs animate-pulse">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl px-5 py-4 shadow-2xs max-w-md">
              <div className="flex items-center gap-3">
                <div className="flex space-x-1.5">
                  <span className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                  <span className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                  <span className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce"></span>
                </div>
                <span className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Academic Hub AI is thinking…
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1.5 pl-6">
                Formulating step-by-step academic explanation
              </p>
            </div>
          </div>
        )}

        {/* Error State with Retry (Section 19) */}
        {errorMessage && (
          <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 flex items-center justify-between gap-3 text-xs sm:text-sm text-rose-700 dark:text-rose-300">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
              <span>{errorMessage}</span>
            </div>
            <button
              onClick={() => handleRegenerate()}
              className="px-3 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-semibold text-xs transition shrink-0"
            >
              Retry
            </button>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Composer (Section 9) */}
      <div className="p-3 sm:p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="relative border border-slate-200 dark:border-slate-700 focus-within:border-indigo-500 rounded-2xl bg-slate-50 dark:bg-slate-800/80 p-2 transition shadow-xs">
          <textarea
            ref={textareaRef}
            id="chat-user-prompt-textarea"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isGenerating}
            placeholder="Ask Academic Hub AI anything... (Enter to send, Shift + Enter for new line)"
            rows={1}
            className="w-full bg-transparent px-2 py-1.5 text-sm sm:text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-400 outline-none resize-none max-h-44"
          />

          <div className="flex items-center justify-between pt-1 border-t border-slate-200/60 dark:border-slate-700/50 mt-1 text-xs text-slate-400 px-1">
            <div className="flex items-center gap-2 text-[11px]">
              <span className="hidden sm:inline">
                Enter = Send • Shift + Enter = New line
              </span>
            </div>

            <div className="flex items-center gap-2">
              {isGenerating ? (
                <button
                  onClick={handleStopGeneration}
                  type="button"
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-xl text-xs transition shadow-xs"
                >
                  <Square className="w-3 h-3 fill-current" />
                  <span>Stop</span>
                </button>
              ) : (
                <button
                  id="chat-send-message-btn"
                  onClick={() => handleSubmit()}
                  disabled={!inputText.trim()}
                  type="button"
                  aria-label="Send academic inquiry"
                  className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-xs sm:text-sm transition disabled:opacity-40 disabled:cursor-not-allowed shadow-xs"
                >
                  <span>Send</span>
                  <Send className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
