import React from 'react';
import {
  FileText,
  BookOpen,
  CheckSquare,
  Award,
  Layers,
  Calculator,
  Code2,
  Calendar,
  ArrowRight,
  Sparkles,
  GraduationCap,
  FileCheck2,
  Compass,
  BarChart3,
} from 'lucide-react';
import { NavView } from '../../types';

interface ToolsDashboardPageProps {
  onNavigate: (view: NavView) => void;
}

interface ToolCardInfo {
  view: NavView;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  tag: string;
  colorClass: string;
}

const TOOLS_LIST: ToolCardInfo[] = [
  {
    view: 'teach-me',
    title: 'Teach Me (AI Tutor)',
    description: 'Step-by-step Socratic teaching with analogies, interactive knowledge checks, and guided explanations.',
    icon: GraduationCap,
    tag: 'Intelligent Tutoring',
    colorClass: 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50 border-indigo-100 dark:border-indigo-900/50',
  },
  {
    view: 'exam-prep',
    title: 'Exam Prep & Mock Tests',
    description: 'Realistic timed mock exams with navigation palettes, question flagging, and detailed score breakdowns.',
    icon: FileCheck2,
    tag: 'Exam Simulation',
    colorClass: 'text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/50 border-purple-100 dark:border-purple-900/50',
  },
  {
    view: 'document-study',
    title: 'Document & PDF Study',
    description: 'Upload papers or notes for executive summaries, grounded Q&A with source quotes, and note extraction.',
    icon: FileText,
    tag: 'Document Intelligence',
    colorClass: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 border-blue-100 dark:border-blue-900/50',
  },
  {
    view: 'analytics',
    title: 'Study Analytics & Weak Topics',
    description: '100% local intelligence on accuracy, mastery streaks, weak topic detection, and targeted action plans.',
    icon: BarChart3,
    tag: 'Analytics & Insights',
    colorClass: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 border-emerald-100 dark:border-emerald-900/50',
  },
  {
    view: 'summarizer',
    title: 'Summarizer',
    description: 'Turn long texts, articles, or chapters into concise, high-yield academic summaries.',
    icon: FileText,
    tag: 'Reading & Synthesis',
    colorClass: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 border-blue-100 dark:border-blue-900/50',
  },
  {
    view: 'notes',
    title: 'Notes Generator',
    description: 'Convert study materials or topic titles into organized, syllabus-aligned study notes.',
    icon: BookOpen,
    tag: 'Note Taking',
    colorClass: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 border-emerald-100 dark:border-emerald-900/50',
  },
  {
    view: 'mcq',
    title: 'MCQ Generator',
    description: 'Generate customized multiple-choice practice questions with detailed pedagogical explanations.',
    icon: CheckSquare,
    tag: 'Practice Questions',
    colorClass: 'text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-950/50 border-violet-100 dark:border-violet-900/50',
  },
  {
    view: 'quiz',
    title: 'Interactive Quiz',
    description: 'Test your retention and understanding with a timed, step-by-step interactive test engine.',
    icon: Award,
    tag: 'Self Testing',
    colorClass: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/50 border-amber-100 dark:border-amber-900/50',
  },
  {
    view: 'flashcards',
    title: 'Flashcards',
    description: 'Review core definitions, formulas, and concepts with active recall flip cards and tracking.',
    icon: Layers,
    tag: 'Active Recall',
    colorClass: 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50 border-rose-100 dark:border-rose-900/50',
  },
  {
    view: 'math',
    title: 'Math Solver',
    description: 'Step-by-step mathematical problem solving, variable identification, and algebraic verification.',
    icon: Calculator,
    tag: 'Calculations & STEM',
    colorClass: 'text-cyan-600 dark:text-cyan-400 bg-cyan-50 dark:bg-cyan-950/50 border-cyan-100 dark:border-cyan-900/50',
  },
  {
    view: 'coding',
    title: 'Coding Assistant',
    description: 'Debug, analyze, optimize, comment, and convert programming code across major languages.',
    icon: Code2,
    tag: 'Programming & CS',
    colorClass: 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50 border-indigo-100 dark:border-indigo-900/50',
  },
  {
    view: 'planner',
    title: 'Study Planner',
    description: 'Generate realistic, balanced daily timetables tailored to your exam deadlines and availability.',
    icon: Calendar,
    tag: 'Time Management',
    colorClass: 'text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/50 border-teal-100 dark:border-teal-900/50',
  },
];

export const ToolsDashboardPage: React.FC<ToolsDashboardPageProps> = ({ onNavigate }) => {
  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
      {/* Top Banner */}
      <div className="rounded-3xl bg-linear-to-br from-indigo-900 via-indigo-800 to-slate-900 text-white p-6 sm:p-8 relative overflow-hidden shadow-lg">
        <div className="relative z-10 max-w-2xl space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-200 border border-indigo-400/30">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Study Toolkit</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Academic Hub Study Tools
          </h1>
          <p className="text-sm sm:text-base text-indigo-100/80 leading-relaxed">
            Eight specialized learning tools engineered for deep comprehension, exam preparation, active recall, and rigorous academic study. All saved study content is stored strictly on your local device.
          </p>
        </div>

        {/* Decorative ambient elements */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* Grid of 8 Tools */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {TOOLS_LIST.map((tool) => {
          const Icon = tool.icon;
          return (
            <div
              key={tool.view}
              onClick={() => onNavigate(tool.view)}
              className="group cursor-pointer rounded-2xl p-5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-600 transition-all duration-200 shadow-xs hover:shadow-md flex flex-col justify-between"
            >
              <div className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center border shadow-xs transition-transform group-hover:scale-105 ${tool.colorClass}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
                    {tool.tag}
                  </span>
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {tool.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                    {tool.description}
                  </p>
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs font-semibold text-indigo-600 dark:text-indigo-400 group-hover:translate-x-0.5 transition-transform">
                <span>Launch Tool</span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
