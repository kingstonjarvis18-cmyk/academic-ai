import React, { useState, useRef } from 'react';
import {
  Settings,
  GraduationCap,
  Moon,
  Sun,
  Laptop,
  Database,
  Download,
  Upload,
  Trash2,
  Brain,
  CheckCircle2,
  AlertTriangle,
  Info,
  ShieldCheck,
} from 'lucide-react';
import { AcademicSettings, AcademicLevel, Subject, Language, ResponseStyle, ThemeMode, BackupData } from '../types';
import { ACADEMIC_LEVELS, SUBJECTS, LANGUAGES, RESPONSE_STYLES } from '../constants/academic';
import {
  downloadBackupFile,
  validateBackupData,
  importBackupData,
  clearChatHistory,
  clearSavedItems,
  clearAllLocalData,
} from '../storage/backup';

interface SettingsPageProps {
  settings: AcademicSettings;
  onUpdateSettings: (partial: Partial<AcademicSettings>) => Promise<void>;
  onRefreshData: () => Promise<void>;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  settings,
  onUpdateSettings,
  onRefreshData,
}) => {
  const [successToast, setSuccessToast] = useState<string | null>(null);
  const [errorToast, setErrorToast] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [pendingBackup, setPendingBackup] = useState<BackupData | null>(null);

  // Modals / confirmations
  const [confirmClearChats, setConfirmClearChats] = useState(false);
  const [confirmClearSaved, setConfirmClearSaved] = useState(false);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const triggerToast = (msg: string, isError = false) => {
    if (isError) {
      setErrorToast(msg);
      setTimeout(() => setErrorToast(null), 4000);
    } else {
      setSuccessToast(msg);
      setTimeout(() => setSuccessToast(null), 3000);
    }
  };

  const handleExport = async () => {
    try {
      setIsExporting(true);
      await downloadBackupFile();
      triggerToast('Study data exported successfully as academic-hub-backup.json');
    } catch (err) {
      console.error('Export failed', err);
      triggerToast('Failed to export study data. Please try again.', true);
    } finally {
      setIsExporting(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsImporting(true);
      const text = await file.text();
      let parsedJson: unknown;
      try {
        parsedJson = JSON.parse(text);
      } catch {
        triggerToast('Invalid JSON file.', true);
        return;
      }

      const validation = validateBackupData(parsedJson);
      if (!validation.valid || !validation.data) {
        triggerToast(validation.error || 'Invalid backup structure.', true);
        return;
      }

      setPendingBackup(validation.data);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Invalid backup file format.';
      triggerToast(msg, true);
    } finally {
      setIsImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const confirmImportExecution = async (mode: 'merge' | 'replace') => {
    if (!pendingBackup) return;
    try {
      setIsImporting(true);
      await importBackupData(pendingBackup, mode);
      await onRefreshData();
      triggerToast('Backup imported successfully!');
      setPendingBackup(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to import backup data.';
      triggerToast(msg, true);
    } finally {
      setIsImporting(false);
    }
  };

  const handleClearChats = async () => {
    try {
      await clearChatHistory();
      await onRefreshData();
      setConfirmClearChats(false);
      triggerToast('All chat history cleared from local storage.');
    } catch {
      triggerToast('Failed to clear chats.', true);
    }
  };

  const handleClearSaved = async () => {
    try {
      await clearSavedItems();
      await onRefreshData();
      setConfirmClearSaved(false);
      triggerToast('All saved answers cleared from local storage.');
    } catch {
      triggerToast('Failed to clear saved answers.', true);
    }
  };

  const handleClearAllData = async () => {
    try {
      await clearAllLocalData();
      await onRefreshData();
      setConfirmClearAll(false);
      triggerToast('All local data completely reset.');
    } catch {
      triggerToast('Failed to reset local database.', true);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto space-y-8">
      {/* Toast notifications */}
      {successToast && (
        <div className="fixed top-16 right-6 z-50 bg-emerald-600 text-white px-4 py-2.5 rounded-xl shadow-lg text-xs sm:text-sm font-semibold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4" />
          <span>{successToast}</span>
        </div>
      )}
      {errorToast && (
        <div className="fixed top-16 right-6 z-50 bg-rose-600 text-white px-4 py-2.5 rounded-xl shadow-lg text-xs sm:text-sm font-semibold flex items-center gap-2 animate-in fade-in">
          <AlertTriangle className="w-4 h-4" />
          <span>{errorToast}</span>
        </div>
      )}

      {/* Header */}
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
          Settings &amp; Preferences
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Personalize your learning level, appearance, and manage local storage backups
        </p>
      </div>

      {/* 1. Academic Preferences (Section 18) */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-5">
        <div className="flex items-center gap-2.5 border-b border-slate-100 dark:border-slate-800 pb-3">
          <GraduationCap className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Academic Profile
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {/* Academic Level */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
              Academic Level
            </label>
            <select
              value={settings.academicLevel}
              onChange={(e) => onUpdateSettings({ academicLevel: e.target.value as AcademicLevel })}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 font-medium outline-none focus:border-indigo-500"
            >
              {ACADEMIC_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
            <p className="text-[11px] text-slate-400 mt-1">
              Calibrates vocabulary complexity, rigor, and theoretical depth.
            </p>
          </div>

          {/* Default Subject */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
              Default Subject
            </label>
            <select
              value={settings.subject}
              onChange={(e) => onUpdateSettings({ subject: e.target.value as Subject })}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 font-medium outline-none focus:border-indigo-500"
            >
              {SUBJECTS.map((subj) => (
                <option key={subj} value={subj}>
                  {subj}
                </option>
              ))}
            </select>
            {settings.subject === 'Other' && (
              <input
                type="text"
                value={settings.customSubject || ''}
                onChange={(e) => onUpdateSettings({ customSubject: e.target.value })}
                placeholder="Specify your academic subject..."
                className="mt-2 w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 font-medium outline-none focus:border-indigo-500"
              />
            )}
          </div>

          {/* Language */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
              Language Output
            </label>
            <select
              value={settings.language}
              onChange={(e) => onUpdateSettings({ language: e.target.value as Language })}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 font-medium outline-none focus:border-indigo-500"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          </div>

          {/* Response Style */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
              Response Style
            </label>
            <select
              value={settings.responseStyle}
              onChange={(e) => onUpdateSettings({ responseStyle: e.target.value as ResponseStyle })}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 font-medium outline-none focus:border-indigo-500"
            >
              {RESPONSE_STYLES.map((style) => (
                <option key={style} value={style}>
                  {style}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 2. Deep Reasoning / Thinking Mode (Prompt requirement) */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Brain className="w-5 h-5 text-sky-500" />
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Deep Reasoning (Thinking Mode)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Uses Gemini 3.1 Pro Preview with high thinking level to reason step-by-step through complex math, science, and research problems.
              </p>
            </div>
          </div>

          <button
            onClick={() => onUpdateSettings({ highThinkingEnabled: !settings.highThinkingEnabled })}
            type="button"
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
              settings.highThinkingEnabled ? 'bg-sky-500' : 'bg-slate-300 dark:bg-slate-700'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                settings.highThinkingEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>

      {/* 3. Appearance */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4">
        <h3 className="text-base font-bold text-slate-900 dark:text-white">
          Visual Theme
        </h3>
        <div className="grid grid-cols-3 gap-3">
          {(
            [
              { id: 'light', label: 'Light', icon: Sun },
              { id: 'dark', label: 'Dark', icon: Moon },
              { id: 'system', label: 'System', icon: Laptop },
            ] as const
          ).map(({ id, label, icon: Icon }) => {
            const isSelected = settings.theme === id;
            return (
              <button
                key={id}
                onClick={() => onUpdateSettings({ theme: id as ThemeMode })}
                type="button"
                className={`flex flex-col items-center justify-center p-4 rounded-xl border transition ${
                  isSelected
                    ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 font-bold shadow-xs'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                <Icon className="w-5 h-5 mb-2" />
                <span className="text-xs">{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Local Data Management (Section 13, 14 & 30) */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-5">
        <div className="flex items-center gap-2.5 border-b border-slate-100 dark:border-slate-800 pb-3">
          <Database className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Data Management &amp; Persistence
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Your study conversations and bookmarks reside in your browser&apos;s IndexedDB database.
            </p>
          </div>
        </div>

        {/* Backup & Restore buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex flex-col justify-between">
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-1">
                Export Data Backup
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                Download a complete, portable JSON file containing your chats, saved answers, notes, MCQ sets, quizzes, flashcards, math solutions, code, and study plans.
              </p>
            </div>
            <button
              onClick={handleExport}
              disabled={isExporting}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs transition"
            >
              <Download className="w-4 h-4" />
              <span>{isExporting ? 'Exporting...' : 'Export JSON Backup'}</span>
            </button>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex flex-col justify-between">
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-1">
                Import Backup File
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                Restore your study records from an existing academic-hub-backup.json file.
              </p>
            </div>
            <input
              type="file"
              ref={fileInputRef}
              accept=".json"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isImporting}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-semibold shadow-xs transition"
            >
              <Upload className="w-4 h-4" />
              <span>{isImporting ? 'Validating...' : 'Select Backup File'}</span>
            </button>
          </div>

          {/* Pending Import Confirmation Dialog */}
          {pendingBackup && (
            <div className="mt-3 p-4 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 space-y-3">
              <div className="flex items-center gap-2 text-indigo-900 dark:text-indigo-200 text-xs font-bold">
                <CheckCircle2 className="w-4 h-4 text-indigo-600" />
                <span>Valid backup file detected (Schema version: {pendingBackup.version || 1})</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                How would you like to restore this data?
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => confirmImportExecution('merge')}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition shadow-xs"
                >
                  Merge With Current Data
                </button>
                <button
                  onClick={() => confirmImportExecution('replace')}
                  className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold transition shadow-xs"
                >
                  Replace Existing Data
                </button>
                <button
                  onClick={() => setPendingBackup(null)}
                  className="px-3 py-1.5 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg text-xs transition"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Clear Actions */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Reset &amp; Cleanup Options
          </h4>

          <div className="flex flex-wrap items-center gap-3">
            {/* Clear Chats */}
            {confirmClearChats ? (
              <div className="flex items-center gap-2 bg-rose-50 dark:bg-rose-950/50 p-1.5 rounded-xl border border-rose-200 dark:border-rose-800">
                <span className="text-xs text-rose-600 font-semibold px-1">Clear all chats?</span>
                <button
                  onClick={handleClearChats}
                  className="px-2.5 py-1 bg-rose-600 text-white rounded-lg text-xs font-bold"
                >
                  Yes, Clear
                </button>
                <button
                  onClick={() => setConfirmClearChats(false)}
                  className="px-2 py-1 text-slate-500 text-xs"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                onClick={() => setConfirmClearChats(true)}
                className="px-3.5 py-2 text-xs font-semibold text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900/60 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/30 transition flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear Chat History</span>
              </button>
            )}

            {/* Clear Saved */}
            {confirmClearSaved ? (
              <div className="flex items-center gap-2 bg-rose-50 dark:bg-rose-950/50 p-1.5 rounded-xl border border-rose-200 dark:border-rose-800">
                <span className="text-xs text-rose-600 font-semibold px-1">Clear saved notes?</span>
                <button
                  onClick={handleClearSaved}
                  className="px-2.5 py-1 bg-rose-600 text-white rounded-lg text-xs font-bold"
                >
                  Yes, Clear
                </button>
                <button
                  onClick={() => setConfirmClearSaved(false)}
                  className="px-2 py-1 text-slate-500 text-xs"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                onClick={() => setConfirmClearSaved(true)}
                className="px-3.5 py-2 text-xs font-semibold text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900/60 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/30 transition flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear Saved Items</span>
              </button>
            )}

            {/* Clear All */}
            {confirmClearAll ? (
              <div className="flex items-center gap-2 bg-rose-600 text-white p-2 rounded-xl">
                <span className="text-xs font-bold px-1">Confirm full database reset?</span>
                <button
                  onClick={handleClearAllData}
                  className="px-3 py-1 bg-white text-rose-600 rounded-lg text-xs font-extrabold"
                >
                  RESET EVERYTHING
                </button>
                <button
                  onClick={() => setConfirmClearAll(false)}
                  className="px-2 py-1 text-white text-xs hover:underline"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                onClick={() => setConfirmClearAll(true)}
                className="px-3.5 py-2 text-xs font-bold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800 rounded-xl hover:bg-rose-100 dark:hover:bg-rose-900/50 transition flex items-center gap-1.5"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Reset All Local Storage</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 5. About & Architecture Info */}
      <div className="p-5 rounded-2xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 space-y-2">
        <div className="flex items-center gap-2 text-slate-900 dark:text-slate-100 font-bold text-sm">
          <Info className="w-4 h-4 text-indigo-500" />
          <span>Academic Hub AI • Production Release (Phase 4)</span>
        </div>
        <p>
          Designed as an educational AI study partner. Built with client-side IndexedDB persistence,
          Netlify serverless function execution, and Google Gemini high-reasoning intelligence.
        </p>
        <p className="text-[11px] text-slate-500 dark:text-slate-500">
          Fully hardened for student learning: local storage resilience, zero secret leaks, adaptive rate-limiting, and accessible UI.
        </p>
      </div>
    </div>
  );
};
