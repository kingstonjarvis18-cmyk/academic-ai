import React from 'react';
import { Menu, Sun, Moon, Laptop, Brain, GraduationCap, Plus } from 'lucide-react';
import { NavView, AcademicSettings, ThemeMode } from '../../types';
import { APP_ICON_PATH } from '../../constants/branding';

interface HeaderProps {
  currentView: NavView;
  onOpenMobileMenu: () => void;
  settings: AcademicSettings;
  onUpdateSettings: (partial: Partial<AcademicSettings>) => void;
  onNewChat: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  onOpenMobileMenu,
  settings,
  onUpdateSettings,
  onNewChat,
}) => {
  const titles: Record<NavView, { title: string; subtitle: string }> = {
    home: { title: 'Academic Hub AI', subtitle: 'Your AI Partner for Study, Learning & Research' },
    dashboard: { title: 'Study Dashboard', subtitle: 'Welcome back to your personal study center' },
    tutor: { title: 'AI Study Assistant', subtitle: 'Step-by-step guidance, explanations & problem solving' },
    tools: { title: 'AI Study Tools', subtitle: 'Comprehensive academic study, practice, and planning tools' },
    summarizer: { title: 'AI Summarizer', subtitle: 'Distill long articles, textbook chapters, and documents' },
    notes: { title: 'Study Notes Generator', subtitle: 'Create structured academic notes with formulas & takeaways' },
    mcq: { title: 'MCQ Practice Studio', subtitle: 'Generate and practice multiple-choice questions with answer keys' },
    quiz: { title: 'Interactive Quiz Engine', subtitle: 'Timed testing, real-time score tracking, and detailed explanations' },
    flashcards: { title: 'Active Recall Flashcards', subtitle: 'Interactive flip cards for memorization and self-assessment' },
    math: { title: 'Step-by-Step Math Solver', subtitle: 'Detailed algebraic resolutions with verification checks' },
    coding: { title: 'Coding Assistant', subtitle: 'Pedagogical debugging, explanation, and code optimization' },
    planner: { title: 'Intelligent Study Planner', subtitle: 'Generate balanced, actionable daily revision timetables' },
    'my-study': { title: 'My Study Library', subtitle: 'Searchable local repository of your notes, cards, and solutions' },
    'research-hub': { title: 'AI Research Hub', subtitle: 'Topic refinement, grounded web search, paper outlines, and literature reviews' },
    research: { title: 'AI Research Hub', subtitle: 'Topic refinement, grounded web search, paper outlines, and literature reviews' },
    'research-assistant': { title: 'Research Assistant', subtitle: 'Scope analysis, research questions, hypotheses & conceptual frameworks' },
    'web-research': { title: 'Web Research Assistant', subtitle: 'Live Google search grounding with verified citations and source evaluation' },
    methodology: { title: 'Methodology Designer', subtitle: 'Research designs, sample sizing, instrumentation & ethical considerations' },
    paper: { title: 'Paper Structuring Assistant', subtitle: 'Complete IMRAD paper architecture, section objectives & abstracts' },
    'research-paper': { title: 'Paper Structuring Assistant', subtitle: 'Complete IMRAD paper architecture, section objectives & abstracts' },
    'literature-review': { title: 'Literature Review Synthesizer', subtitle: 'Thematic synthesis matrices, consensus tracking & gap identification' },
    citation: { title: 'Citation & Reference Assistant', subtitle: 'APA, MLA, Chicago, IEEE & Harvard citation formatting' },
    citations: { title: 'Citation & Reference Assistant', subtitle: 'APA, MLA, Chicago, IEEE & Harvard citation formatting' },
    'teach-me': { title: 'Teach Me (AI Tutor)', subtitle: 'Interactive Socratic micro-lessons, intuitive analogies & comprehension checks' },
    'exam-prep': { title: 'Exam Preparation Hub', subtitle: 'Realistic timed mock exams with navigation palettes & score breakdowns' },
    'document-study': { title: 'Document / PDF Study', subtitle: 'Grounded document summaries, interactive Q&A & note extraction' },
    documents: { title: 'Document / PDF Study', subtitle: 'Grounded document summaries, interactive Q&A & note extraction' },
    analytics: { title: 'Study Analytics & Weak Topics', subtitle: '100% local intelligence on accuracy, mastery streaks & targeted action plans' },
    history: { title: 'Chat History', subtitle: 'Search and review all your local study conversations' },
    saved: { title: 'Saved Answers', subtitle: 'Key definitions, formulas and summaries saved in browser' },
    settings: { title: 'Settings', subtitle: 'Academic preferences, appearance & local data management' },
  };

  const current = titles[currentView] || titles.home;

  const cycleTheme = () => {
    const sequence: ThemeMode[] = ['light', 'dark', 'system'];
    const next = sequence[(sequence.indexOf(settings.theme) + 1) % sequence.length];
    onUpdateSettings({ theme: next });
  };

  return (
    <header className="sticky top-0 z-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors">
      <div className="flex items-center justify-between px-4 sm:px-6 py-3">
        <div className="flex items-center gap-2.5 sm:gap-3">
          <button
            onClick={onOpenMobileMenu}
            type="button"
            className="p-2 -ml-1 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl md:hidden transition shrink-0"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Mobile brand header: [ICON] Academic Hub AI */}
          <div className="flex items-center gap-2 md:hidden">
            <img
              src={APP_ICON_PATH}
              alt="Academic Hub AI logo"
              className="w-7 h-7 rounded-lg object-contain shrink-0 shadow-xs border border-slate-200 dark:border-slate-800"
            />
            <span className="font-bold text-sm tracking-tight text-slate-900 dark:text-slate-100">
              Academic Hub AI
            </span>
          </div>

          <div className="hidden md:block">
            <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 tracking-tight">
              {current.title}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {current.subtitle}
            </p>
          </div>
        </div>

        {/* Header Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Quick Academic Profile Pill */}
          <div className="hidden lg:flex items-center gap-1.5 px-3 py-1 bg-slate-100 dark:bg-slate-800/80 rounded-full border border-slate-200 dark:border-slate-700/60 text-xs text-slate-700 dark:text-slate-300">
            <GraduationCap className="w-3.5 h-3.5 text-indigo-500" />
            <span className="font-semibold">{settings.academicLevel}</span>
            <span className="text-slate-400 dark:text-slate-600">•</span>
            <span className="text-slate-600 dark:text-slate-400">{settings.subject}</span>
          </div>

          {/* Thinking Mode Indicator */}
          {settings.highThinkingEnabled && (
            <div
              title="High Thinking mode active: Powered by Gemini with deep reasoning"
              className="hidden sm:flex items-center gap-1 px-2.5 py-1 bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 rounded-full text-[11px] font-medium text-sky-700 dark:text-sky-300"
            >
              <Brain className="w-3 h-3 text-sky-500" />
              <span>Deep Reasoning</span>
            </div>
          )}

          {/* New Chat Quick Action */}
          {currentView !== 'tutor' && (
            <button
              onClick={onNewChat}
              type="button"
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg shadow-xs transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Chat</span>
            </button>
          )}

          {/* Theme Switcher */}
          <button
            onClick={cycleTheme}
            type="button"
            className="flex items-center gap-1.5 p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700/80 transition text-xs"
            title={`Theme: ${settings.theme} (Click to toggle)`}
            aria-label="Toggle visual theme"
          >
            {settings.theme === 'light' ? (
              <Sun className="w-4 h-4 text-amber-500" />
            ) : settings.theme === 'dark' ? (
              <Moon className="w-4 h-4 text-indigo-400" />
            ) : (
              <Laptop className="w-4 h-4 text-slate-500" />
            )}
            <span className="capitalize hidden xl:inline text-[11px] font-medium">{settings.theme}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
