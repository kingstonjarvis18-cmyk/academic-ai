import React from 'react';
import { Brain, Sparkles } from 'lucide-react';

interface ToolLoadingStateProps {
  toolName?: string;
  stepDescription?: string;
  message?: string;
  thinkingMode?: boolean;
}

export const ToolLoadingState: React.FC<ToolLoadingStateProps> = ({
  toolName = 'Academic Hub AI',
  stepDescription,
  message,
  thinkingMode = false,
}) => {
  const displayDesc = message || stepDescription || 'Analyzing material, structuring educational breakdown, and checking academic accuracy...';
  return (
    <div className="flex flex-col items-center justify-center p-10 sm:p-14 text-center rounded-2xl border border-indigo-100 dark:border-indigo-900/50 bg-indigo-50/30 dark:bg-indigo-950/20">
      <div className="relative mb-5">
        <div className="w-16 h-16 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-500/20 animate-pulse">
          <Brain className="w-8 h-8" />
        </div>
        <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-amber-400 text-slate-900 flex items-center justify-center text-xs animate-bounce shadow-xs">
          <Sparkles className="w-3.5 h-3.5" />
        </div>
      </div>

      <h3 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-100 mb-1 flex items-center justify-center gap-2">
        <span>{toolName} is generating</span>
        <span className="flex gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 animate-ping" />
        </span>
      </h3>

      {thinkingMode && (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 mb-3">
          <Brain className="w-3 h-3" />
          High-Reasoning Thinking Mode
        </span>
      )}

      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-md">
        {displayDesc}
      </p>

      <div className="w-48 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden mt-6">
        <div className="w-full h-full bg-indigo-600 rounded-full animate-[progress_1.5s_ease-in-out_infinite]" />
      </div>
    </div>
  );
};
