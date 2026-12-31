import React from 'react';
import {
  Home,
  LayoutDashboard,
  MessageSquare,
  History,
  Bookmark,
  Settings,
  Plus,
  X,
  Sparkles,
  Database,
  Brain,
  Wrench,
  BookOpen,
  Compass,
  BarChart3,
} from 'lucide-react';
import { NavView, Chat } from '../../types';
import { APP_ICON_PATH } from '../../constants/branding';

interface SidebarProps {
  currentView: NavView;
  onNavigate: (view: NavView) => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  onNewChat: () => void;
  chats: Chat[];
  activeChatId: string | null;
  onSelectChat: (chatId: string) => void;
  highThinkingEnabled: boolean;
  onToggleThinking: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onNavigate,
  isOpenMobile,
  onCloseMobile,
  onNewChat,
  chats,
  activeChatId,
  onSelectChat,
  highThinkingEnabled,
  onToggleThinking,
}) => {
  const navItems: Array<{ id: NavView; label: string; icon: React.FC<{ className?: string }> }> = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'tools', label: 'Study Tools', icon: Wrench },
    { id: 'research-hub', label: 'Research Hub', icon: Compass },
    { id: 'tutor', label: 'AI Tutor', icon: MessageSquare },
    { id: 'analytics', label: 'Study Analytics', icon: BarChart3 },
    { id: 'my-study', label: 'My Study', icon: BookOpen },
    { id: 'history', label: 'Chat History', icon: History },
    { id: 'saved', label: 'Saved Answers', icon: Bookmark },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const recentChats = chats.slice(0, 6);

  const handleNavClick = (view: NavView) => {
    onNavigate(view);
    onCloseMobile();
  };

  const handleChatClick = (chatId: string) => {
    onSelectChat(chatId);
    onNavigate('tutor');
    onCloseMobile();
  };

  const content = (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100 border-r border-slate-800 select-none">
      {/* Brand Header */}
      <div className="p-4 border-b border-slate-800/80 flex items-center justify-between">
        <button
          onClick={() => handleNavClick('home')}
          className="flex items-center gap-2.5 text-left focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded-lg p-1 group transition"
          type="button"
        >
          <img
            src={APP_ICON_PATH}
            alt="Academic Hub AI logo"
            className="w-9 h-9 rounded-xl object-contain shrink-0 shadow-md border border-slate-700/50"
          />
          <div>
            <div className="font-bold text-base tracking-tight text-white flex items-center gap-1.5">
              Academic Hub AI
            </div>
            <p className="text-[11px] text-slate-400 font-normal leading-none mt-0.5">
              Study, Learning &amp; Research
            </p>
          </div>
        </button>
        {isOpenMobile && (
          <button
            onClick={onCloseMobile}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition md:hidden"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* New Chat Button */}
      <div className="p-3">
        <button
          id="btn-new-chat-sidebar"
          onClick={() => {
            onNewChat();
            onCloseMobile();
          }}
          type="button"
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm rounded-xl shadow-sm hover:shadow transition focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 focus:ring-offset-slate-900"
        >
          <Plus className="w-4 h-4" />
          <span>New Chat</span>
        </button>
      </div>

      {/* Primary Navigation */}
      <nav className="px-3 py-1 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              id={`nav-item-${item.id}`}
              onClick={() => handleNavClick(item.id)}
              type="button"
              className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-xl transition ${
                isActive
                  ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 font-semibold'
                  : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-400' : 'text-slate-400'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* High Thinking Toggle Pill */}
      <div className="px-3 py-2">
        <div className="bg-slate-800/60 rounded-xl p-2.5 border border-slate-700/60">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Brain className={`w-4 h-4 ${highThinkingEnabled ? 'text-sky-400 animate-pulse' : 'text-slate-400'}`} />
              <span className="text-xs font-semibold text-slate-200">Deep Reasoning</span>
            </div>
            <button
              onClick={onToggleThinking}
              type="button"
              aria-label="Toggle thinking mode"
              className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                highThinkingEnabled ? 'bg-sky-500' : 'bg-slate-700'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                  highThinkingEnabled ? 'translate-x-4' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
          <p className="text-[10px] text-slate-400 mt-1 leading-snug">
            {highThinkingEnabled ? 'Gemini 3.1 Pro + High Thinking enabled for complex queries' : 'Standard fast mode (Gemini 3.8 Flash)'}
          </p>
        </div>
      </div>

      {/* Recent Chats Section */}
      <div className="flex-1 overflow-y-auto px-3 py-2 mt-1">
        <div className="flex items-center justify-between px-2 mb-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Recent Chats
          </span>
          {chats.length > 0 && (
            <button
              onClick={() => handleNavClick('history')}
              className="text-[11px] text-indigo-400 hover:text-indigo-300 font-medium"
            >
              View all ({chats.length})
            </button>
          )}
        </div>
        {recentChats.length === 0 ? (
          <div className="p-3 text-center rounded-xl bg-slate-800/30 border border-slate-800/60 my-1">
            <p className="text-xs text-slate-400">No chats yet</p>
            <p className="text-[11px] text-slate-400 mt-0.5">Start your first question</p>
          </div>
        ) : (
          <div className="space-y-1">
            {recentChats.map((chat) => {
              const isSelected = currentView === 'tutor' && activeChatId === chat.chatId;
              return (
                <button
                  key={chat.chatId}
                  onClick={() => handleChatClick(chat.chatId)}
                  type="button"
                  title={chat.title}
                  className={`w-full text-left px-2.5 py-2 rounded-lg text-xs transition truncate block ${
                    isSelected
                      ? 'bg-slate-800 text-white font-medium border-l-2 border-indigo-400 pl-2'
                      : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
                  }`}
                >
                  <span className="truncate block">{chat.title}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer Storage Badge */}
      <div className="p-3 border-t border-slate-800/80 bg-slate-900/60">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <Database className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <div className="text-[11px] leading-tight">
            <span className="text-slate-300 font-medium block">Local IndexedDB Active</span>
            <span className="text-slate-400">Chats stay on your device</span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 z-30">
        {content}
      </aside>

      {/* Mobile Drawer Backdrop and Sidebar */}
      {isOpenMobile && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs transition-opacity"
            onClick={onCloseMobile}
          />
          <div className="relative flex-1 flex flex-col max-w-xs w-full bg-slate-900 z-10 shadow-2xl">
            {content}
          </div>
        </div>
      )}
    </>
  );
};
