import React, { useState } from 'react';
import {
  GraduationCap,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  BookOpen,
  Calculator,
  Compass,
  History,
  Search,
  CheckCircle2,
  ChevronDown,
  Layers,
  Brain,
  Lock,
} from 'lucide-react';
import { NavView } from '../types';
import { APP_ICON_PATH } from '../constants/branding';

interface LandingPageProps {
  onNavigate: (view: NavView) => void;
  onStartNewChat: (prompt?: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigate, onStartNewChat }) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const features = [
    {
      icon: GraduationCap,
      title: 'AI Tutor',
      description:
        'Engage in continuous, multi-turn dialogue that remembers context and adapts precisely to your academic level.',
      badge: 'Interactive',
    },
    {
      icon: BookOpen,
      title: 'Explain Topics',
      description:
        'Demystify tough concepts across biology, physics, literature, economics, and computing with clear analogies.',
      badge: 'Step-by-Step',
    },
    {
      icon: Calculator,
      title: 'Solve Problems',
      description:
        'Walk through math equations, physics derivations, and code debugging with comprehensive step-by-step logic.',
      badge: 'Quantitative',
    },
    {
      icon: Brain,
      title: 'Smart Learning',
      description:
        'Choose your academic tier (Primary to Advanced), subject, language (English, Urdu, Roman Urdu), and detail depth.',
      badge: 'Adaptive',
    },
    {
      icon: History,
      title: 'Study History',
      description:
        'Every question, response, and saved definition persists locally in your browser’s IndexedDB for instant offline review.',
      badge: 'Local Storage',
    },
    {
      icon: Compass,
      title: 'Research Help',
      description:
        'Formulate research questions, structure papers, synthesize ideas, and explore scholarly literature without fabricated citations.',
      badge: 'Methodical',
    },
  ];

  const faqs = [
    {
      q: 'Do I need an account to use Academic Hub AI?',
      a: 'No account or sign-in is required in Phase 1. You can start asking questions and studying immediately upon opening the app.',
    },
    {
      q: 'Where is my chat history and study data stored?',
      a: 'All chats, messages, and saved answers are stored locally on your device in your browser’s high-capacity IndexedDB database. You can export a full JSON backup or clear your data at any time from Settings.',
    },
    {
      q: 'How does privacy work when interacting with the AI?',
      a: 'Your saved study library and chat history remain stored locally on your device. When you submit a question, that specific prompt and immediate conversation context are processed securely by Google Gemini via serverless Netlify functions to generate the answer.',
    },
    {
      q: 'Can Academic Hub AI assist with math, science, and coding?',
      a: 'Yes. Academic Hub AI is configured with deep academic instructions to explain equations, provide verified formulas, highlight syntax bugs, and guide conceptual derivations step by step.',
    },
    {
      q: 'What languages are supported?',
      a: 'Academic Hub AI supports English, Urdu (script), and Roman Urdu, along with automatic language detection.',
    },
  ];

  return (
    <div className="min-h-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-16 md:pt-20 md:pb-24 px-4 sm:px-6 lg:px-8 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-b from-white via-slate-50 to-slate-100 dark:from-slate-900 dark:via-slate-950 dark:to-slate-950">
        <div className="max-w-4xl mx-auto text-center">
          {/* Centered Landing Branding */}
          <div className="flex flex-col items-center justify-center mb-6">
            <img
              src={APP_ICON_PATH}
              alt="Academic Hub AI logo"
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-contain mb-3 shadow-xl shadow-indigo-950/20 border border-slate-200 dark:border-slate-800"
            />
            <span className="text-xs uppercase tracking-widest font-bold text-indigo-600 dark:text-indigo-400">
              Academic Hub AI
            </span>
          </div>

          {/* Tagline Pill */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 text-xs font-semibold tracking-wide mb-6 shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>Academic Hub AI • Production</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.15] mb-6">
            Learn Smarter.{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-indigo-500 to-sky-500">
              Understand Better.
            </span>{' '}
            Study with AI.
          </h1>

          {/* Supporting Text */}
          <p className="text-base sm:text-lg md:text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed mb-8">
            Your AI partner for study, learning &amp; research. Academic Hub AI empowers students of all levels to
            master tricky concepts, solve quantitative problems, revise thoroughly, and excel with step-by-step guidance.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
            <button
              id="hero-start-studying-cta"
              onClick={() => onNavigate('dashboard')}
              type="button"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white text-base font-semibold rounded-xl shadow-md hover:shadow-lg transition-all focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 dark:focus:ring-offset-slate-950"
            >
              <span>Start Studying</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              id="hero-ask-ai-cta"
              onClick={() => onStartNewChat()}
              type="button"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 text-base font-semibold rounded-xl shadow-xs transition focus:outline-none focus:ring-2 focus:ring-slate-400"
            >
              <Sparkles className="w-4 h-4 text-indigo-500" />
              <span>Ask AI</span>
            </button>
          </div>

          {/* Trust Highlights */}
          <div className="mt-10 grid grid-cols-2 sm:grid-cols-3 gap-4 pt-8 border-t border-slate-200 dark:border-slate-800/80 text-xs font-medium text-slate-600 dark:text-slate-400 max-w-xl mx-auto">
            <div className="flex items-center justify-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>No Account Required</span>
            </div>
            <div className="flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-indigo-500" />
              <span>Browser-Local IndexedDB</span>
            </div>
            <div className="col-span-2 sm:col-span-1 flex items-center justify-center gap-1.5">
              <Brain className="w-4 h-4 text-sky-500" />
              <span>Gemini Deep Reasoning</span>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Cards Grid (Section 7) */}
      <section className="py-14 md:py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mb-3">
            Designed for Serious Academic Success
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
            Every feature is calibrated specifically for rigorous education—from high school fundamentals to advanced university research.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div
                key={idx}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs hover:border-indigo-300 dark:hover:border-indigo-800 hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-11 h-11 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-900 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 px-2.5 py-0.5 rounded-full border border-indigo-100 dark:border-indigo-900/60">
                      {feat.badge}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-2">
                    {feat.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {feat.description}
                  </p>
                </div>
                <button
                  onClick={() => onStartNewChat()}
                  type="button"
                  className="mt-5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 flex items-center gap-1 group"
                >
                  <span>Try in Tutor</span>
                  <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Privacy Section (Section 3 & 7) */}
      <section className="py-12 md:py-16 bg-slate-100/70 dark:bg-slate-900/50 border-y border-slate-200 dark:border-slate-800 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xs">
            <div className="flex flex-col sm:flex-row items-start gap-4 sm:gap-6">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/80 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
                <Lock className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mb-2">
                  Student Privacy by Design
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-3">
                  Academic Hub AI is built with an <strong>offline-first local persistence architecture</strong>.
                  Your study history, generated chats, saved answers, and academic settings are saved in your
                  browser&apos;s <strong>IndexedDB</strong> database—never on a remote user account database.
                </p>
                <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700/60 text-xs text-slate-600 dark:text-slate-400 space-y-1.5">
                  <p>
                    <strong className="text-slate-800 dark:text-slate-200">How external queries work:</strong> When you submit a study question, only the question text and minimal conversation context are sent through a secure serverless Netlify function to Google Gemini to formulate the answer.
                  </p>
                  <p>
                    <strong className="text-slate-800 dark:text-slate-200">Total control:</strong> You can export a full JSON backup of your study library or clear your local records at any moment in Settings.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-14 md:py-20 px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mb-2">
            Frequently Asked Questions
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            Clear information about how Academic Hub AI works
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, i) => {
            const isOpen = openFaq === i;
            return (
              <div
                key={i}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden transition"
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? null : i)}
                  type="button"
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-semibold text-sm sm:text-base text-slate-900 dark:text-slate-100 hover:text-indigo-600 dark:hover:text-indigo-400"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-indigo-500' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 pt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed border-t border-slate-100 dark:border-slate-800/60">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Professional Footer (Section 7) */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-10 px-4 sm:px-6 lg:px-8 text-xs text-slate-500 dark:text-slate-400">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <img
              src={APP_ICON_PATH}
              alt="Academic Hub AI logo"
              className="w-8 h-8 rounded-lg object-contain shrink-0 border border-slate-200 dark:border-slate-800"
            />
            <div>
              <span className="font-bold text-slate-800 dark:text-slate-200 text-sm">Academic Hub AI</span>
              <p className="text-[11px] text-slate-400">Your AI Partner for Study, Learning &amp; Research</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-xs font-medium">
            <button onClick={() => onNavigate('dashboard')} className="hover:text-indigo-500 transition">
              Dashboard
            </button>
            <button onClick={() => onNavigate('tutor')} className="hover:text-indigo-500 transition">
              AI Tutor
            </button>
            <button onClick={() => onNavigate('history')} className="hover:text-indigo-500 transition">
              History
            </button>
            <button onClick={() => onNavigate('saved')} className="hover:text-indigo-500 transition">
              Saved Answers
            </button>
            <button onClick={() => onNavigate('settings')} className="hover:text-indigo-500 transition">
              Settings &amp; Backup
            </button>
          </div>

          <div className="text-center md:text-right text-[11px] text-slate-400">
            <p>© {new Date().getFullYear()} Academic Hub AI • Phase 1 Production</p>
            <p className="mt-0.5">Local IndexedDB Persistence • Netlify Deployment Ready</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
