import React from 'react';

interface ToolLayoutProps {
  header: React.ReactNode;
  inputSection: React.ReactNode;
  outputSection: React.ReactNode;
  historySection?: React.ReactNode;
  activeTab?: 'generator' | 'history';
  onTabChange?: (tab: 'generator' | 'history') => void;
  historyCount?: number;
}

export const ToolLayout: React.FC<ToolLayoutProps> = ({
  header,
  inputSection,
  outputSection,
  historySection,
  activeTab = 'generator',
  onTabChange,
  historyCount = 0,
}) => {
  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      {header}

      {/* Optional Top Tabs if history exists */}
      {onTabChange && historySection && (
        <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
          <button
            type="button"
            onClick={() => onTabChange('generator')}
            className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
              activeTab === 'generator'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            Create New
          </button>
          <button
            type="button"
            onClick={() => onTabChange('history')}
            className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors flex items-center gap-1.5 ${
              activeTab === 'history'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <span>Saved Records</span>
            {historyCount > 0 && (
              <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                activeTab === 'history'
                  ? 'bg-indigo-700 text-indigo-100'
                  : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
              }`}>
                {historyCount}
              </span>
            )}
          </button>
        </div>
      )}

      {/* Main Content Area */}
      {activeTab === 'history' && historySection ? (
        <div>{historySection}</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Input & Configuration Column */}
          <div className="lg:col-span-5 space-y-6">{inputSection}</div>

          {/* Results / Interactive Study Column */}
          <div className="lg:col-span-7 space-y-6">{outputSection}</div>
        </div>
      )}
    </div>
  );
};
