import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ToolErrorStateProps {
  error?: string;
  message?: string;
  onRetry?: () => void;
}

export const ToolErrorState: React.FC<ToolErrorStateProps> = ({ error, message, onRetry }) => {
  const displayError = message || error || 'An unexpected error occurred.';
  return (
    <div className="p-5 sm:p-6 rounded-2xl border border-rose-200 dark:border-rose-900/50 bg-rose-50/60 dark:bg-rose-950/20 text-slate-900 dark:text-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div className="flex items-start gap-3.5">
        <div className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-900/50 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
          <AlertTriangle className="w-5 h-5" />
        </div>
        <div>
          <h4 className="text-sm font-semibold text-rose-900 dark:text-rose-200">
            Generation Failed
          </h4>
          <p className="text-xs sm:text-sm text-rose-700 dark:text-rose-300 mt-0.5 max-w-xl">
            {displayError}
          </p>
        </div>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white shadow-xs transition-colors shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Retry</span>
        </button>
      )}
    </div>
  );
};
