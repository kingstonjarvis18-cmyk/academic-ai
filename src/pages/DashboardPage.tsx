import React, { useState } from 'react';
import {
  Sparkles,
  ArrowRight,
  BookOpen,
  Calculator,
  FileText,
  Bookmark,
  MessageSquare,
  Clock,
  GraduationCap,
  Brain,
  HelpCircle,
  Compass,
  BarChart3,
  FileCheck2,
} from 'lucide-react';
import { Chat, SavedItem, AcademicSettings, NavView } from '../types';
import { QUICK_ACTIONS } from '../constants/academic';
import { APP_ICON_PATH } from '../constants/branding';

interface DashboardPageProps {
  settings: AcademicSettings;
  chats: Chat[];
  savedItems: SavedItem[];
  onNavigate: (view: NavView) => void;
  onSelectChat: (chatId: string) => void;
  onStartNewChat: (initialPrompt?: string) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  settings,
  chats,
  savedItems,
  onNavigate,
  onSelectChat,
  onStartNewChat,
}) => {
  const [askInput, setAskInput] = useState('');

  // Determine time-appropriate greeting
  const hour = new Date().getHours();
  let greeting = 'Good Morning';
  if (hour >= 12 && hour < 17) greeting = 'Good Afternoon';
  else if (hour >= 17) greeting = 'Good Evening';

  const handleQuickAsk = (e: React.FormEvent) => {
    e.preventDefault();
    if (!askInput.trim()) return;
    onStartNewChat(askInput.trim());
    setAskInput('');
  };

  const handleQuickAction = (placeholder: string) => {
    onStartNewChat(placeholder);
  };

  // Calculate local statistics
  const totalChats = chats.length;
  const totalSaved = savedItems.length;

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-lg relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/30 border border-indigo-400/30 text-indigo-200 text-xs font-semibold mb-3">
            <GraduationCap className="w-3.5 h-3.5" />
            <span>Academic Level: {settings.academicLevel} • {settings.subject}</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-2">
            {greeting} 👋
          </h2>
          <p className="text-indigo-100 text-sm sm:text-base leading-relaxed mb-6">
            What would you like to learn today? Ask a question, paste a homework problem, or explore a research topic.
          </p>

          {/* Quick Ask Bar */}
          <form onSubmit={handleQuickAsk} className="flex flex-col sm:flex-row items-center gap-2">
            <div className="relative w-full">
              <input
                id="dashboard-quick-ask-input"
                type="text"
                value={askInput}
                onChange={(e) => setAskInput(e.target.value)}
                placeholder="Ask Academic Hub AI anything..."
                className="w-full pl-4 pr-10 py-3 bg-white/10 hover:bg-white/15 focus:bg-white text-white focus:text-slate-900 placeholder:text-indigo-200 focus:placeholder:text-slate-400 border border-white/20 focus:border-white rounded-2xl text-sm transition outline-none shadow-inner"
              />
              <Sparkles className="absolute right-3.5 top-3.5 w-4 h-4 text-indigo-300 pointer-events-none" />
            </div>
            <button
              id="dashboard-quick-ask-btn"
              type="submit"
              disabled={!askInput.trim()}
              className="w-full sm:w-auto px-6 py-3 bg-white hover:bg-indigo-50 text-indigo-900 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-bold rounded-2xl transition shadow shrink-0 flex items-center justify-center gap-2"
            >
              <span>Ask AI</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* Branded Dashboard Banner Emblem */}
        <div className="hidden lg:flex flex-col items-center justify-center p-4 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-xs relative z-10 shrink-0 text-center">
          <img
            src={APP_ICON_PATH}
            alt="Academic Hub AI logo"
            className="w-16 h-16 rounded-xl object-contain shadow-md"
          />
          <span className="text-[11px] font-bold text-white mt-2 tracking-wide">Academic Hub AI</span>
          <span className="text-[9px] text-indigo-200/80 uppercase tracking-wider font-medium">Study Partner</span>
        </div>

        {/* Ambient background decoration */}
        <div className="absolute -right-10 -bottom-10 w-72 h-72 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* Activity Summary (Section 8) */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
            Activity Summary
          </h3>
          <span className="text-xs text-slate-500 dark:text-slate-400">Calculated from local browser data</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-900 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
              <MessageSquare className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Study Chats
              </p>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                {totalChats}
              </p>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-100 dark:border-amber-900 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
              <Bookmark className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Saved Answers
              </p>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                {totalSaved}
              </p>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-sky-50 dark:bg-sky-950/60 border border-sky-100 dark:border-sky-900 flex items-center justify-center text-sky-600 dark:text-sky-400 shrink-0">
              <Brain className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Thinking Mode
              </p>
              <p className="text-sm font-bold text-slate-900 dark:text-white mt-1">
                {settings.highThinkingEnabled ? 'Deep Reasoning Active' : 'Standard Fast Mode'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Phase 3 Highlights: Research & Intelligent Tutoring */}
      <div className="rounded-3xl bg-linear-to-r from-indigo-900/90 via-slate-900 to-indigo-950 p-6 sm:p-7 border border-indigo-500/20 text-white shadow-md space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-500/30 text-indigo-200 border border-indigo-400/30 mb-1.5">
              <Sparkles className="w-3 h-3" />
              <span>Phase 3 Features</span>
            </div>
            <h3 className="text-lg sm:text-xl font-bold">
              AI Research Hub &amp; Intelligent Tutoring
            </h3>
            <p className="text-xs sm:text-sm text-indigo-200/80 mt-0.5">
              Refined research methodologies, live Google Search grounding, Socratic tutoring, and local weak topic diagnostics.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
          <button
            type="button"
            onClick={() => onNavigate('research-hub')}
            className="p-4 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/10 text-left transition group space-y-2"
          >
            <div className="w-9 h-9 rounded-xl bg-indigo-500/40 text-indigo-200 flex items-center justify-center">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white group-hover:text-indigo-200 transition-colors">
                Research Hub
              </h4>
              <p className="text-xs text-indigo-200/70 line-clamp-2">
                Scope analysis, paper outlines, literature review matrices &amp; citations.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('teach-me')}
            className="p-4 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/10 text-left transition group space-y-2"
          >
            <div className="w-9 h-9 rounded-xl bg-emerald-500/40 text-emerald-200 flex items-center justify-center">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white group-hover:text-emerald-200 transition-colors">
                Teach Me Mode
              </h4>
              <p className="text-xs text-indigo-200/70 line-clamp-2">
                Socratic step-by-step tutoring with analogies and knowledge checks.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('exam-prep')}
            className="p-4 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/10 text-left transition group space-y-2"
          >
            <div className="w-9 h-9 rounded-xl bg-purple-500/40 text-purple-200 flex items-center justify-center">
              <FileCheck2 className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white group-hover:text-purple-200 transition-colors">
                Exam Preparation
              </h4>
              <p className="text-xs text-indigo-200/70 line-clamp-2">
                Timed mock exams with navigation palettes, flagging &amp; study schedules.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('analytics')}
            className="p-4 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/10 text-left transition group space-y-2"
          >
            <div className="w-9 h-9 rounded-xl bg-sky-500/40 text-sky-200 flex items-center justify-center">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white group-hover:text-sky-200 transition-colors">
                Study Analytics
              </h4>
              <p className="text-xs text-indigo-200/70 line-clamp-2">
                Weak topic detection (&lt;60% accuracy) with targeted remediation plans.
              </p>
            </div>
          </button>
        </div>
      </div>

      {/* Quick Actions (Section 8) */}
      <div>
        <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 mb-4">
          Quick Actions
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {QUICK_ACTIONS.map((action) => {
            const Icon =
              action.id === 'explain'
                ? BookOpen
                : action.id === 'solve'
                ? Calculator
                : action.id === 'summarize'
                ? FileText
                : Sparkles;

            return (
              <button
                key={action.id}
                onClick={() => handleQuickAction(action.placeholder)}
                type="button"
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-700 rounded-2xl p-5 text-left shadow-xs hover:shadow-md transition-all group flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-3 group-hover:bg-indigo-600 group-hover:text-white transition">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-1">
                    {action.title}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                    {action.description}
                  </p>
                </div>
                <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  <span>Start action</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Recent Chats Section */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
            Recent Chats
          </h3>
          {chats.length > 0 && (
            <button
              onClick={() => onNavigate('history')}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
            >
              <span>View full history</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          )}
        </div>

        {chats.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center shadow-xs">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 mx-auto flex items-center justify-center mb-3">
              <MessageSquare className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-1">
              You haven&apos;t started a conversation yet
            </h4>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto mb-4">
              Ask your first question about physics, mathematics, programming, or research.
            </p>
            <button
              id="dashboard-start-first-chat-cta"
              onClick={() => onStartNewChat()}
              type="button"
              className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold rounded-xl shadow-xs transition"
            >
              <Sparkles className="w-4 h-4" />
              <span>Start Your First Chat</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {chats.slice(0, 4).map((chat) => (
              <div
                key={chat.chatId}
                onClick={() => {
                  onSelectChat(chat.chatId);
                  onNavigate('tutor');
                }}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700 rounded-2xl p-4 cursor-pointer shadow-xs hover:shadow transition flex items-center justify-between gap-3 group"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                      {chat.subject || 'General'}
                    </span>
                    <span className="text-[11px] text-slate-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(chat.updatedAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition">
                    {chat.title}
                  </h4>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-500 group-hover:translate-x-1 transition shrink-0" />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Phase 2 Active AI Study Tools */}
      <div className="border-t border-slate-200 dark:border-slate-800 pt-8 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <span>AI Study Tools Hub</span>
              <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded-md border border-emerald-200 dark:border-emerald-800">
                Phase 2 Live
              </span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Comprehensive tool suite for summarizing, flashcards, problem solving, and scheduling.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('tools')}
            className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
          >
            <span>View all tools</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { id: 'summarizer' as NavView, name: 'AI Summarizer', desc: 'Distill articles & PDFs' },
            { id: 'notes' as NavView, name: 'Study Notes', desc: 'Structured revision guides' },
            { id: 'mcq' as NavView, name: 'MCQ Practice', desc: 'Self-testing with feedback' },
            { id: 'quiz' as NavView, name: 'Timed Quiz', desc: 'Score & progress tracking' },
            { id: 'flashcards' as NavView, name: 'Flashcards', desc: 'Flip card memorization' },
            { id: 'math' as NavView, name: 'Math Solver', desc: 'Step-by-step algebra' },
            { id: 'coding' as NavView, name: 'Code Assistant', desc: 'Debug & explain code' },
            { id: 'planner' as NavView, name: 'Study Planner', desc: 'Daily revision timetable' },
          ].map((tool) => (
            <button
              key={tool.id}
              type="button"
              onClick={() => onNavigate(tool.id)}
              className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-400 dark:hover:border-indigo-600 text-left transition-all shadow-xs group flex flex-col justify-between"
            >
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition">
                  {tool.name}
                </h4>
                <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                  {tool.desc}
                </p>
              </div>
              <div className="mt-2.5 flex items-center justify-between text-[10px] text-indigo-600 dark:text-indigo-400 font-semibold">
                <span>Open Tool</span>
                <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
