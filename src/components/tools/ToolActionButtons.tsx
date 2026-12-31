import React, { useState } from 'react';
import { Copy, Check, Bookmark, Download, RotateCcw, Trash2 } from 'lucide-react';

interface ToolActionButtonsProps {
  onCopy?: () => void;
  textToCopy?: string;
  onSave?: () => Promise<void> | void;
  saveLabel?: string;
  onDownloadTxt?: () => void;
  onDownloadJson?: () => void;
  onRegenerate?: () => void;
  onClear?: () => void;
  isSaved?: boolean;
  disabled?: boolean;
  className?: string;
}

export const ToolActionButtons: React.FC<ToolActionButtonsProps> = ({
  onCopy,
  textToCopy,
  onSave,
  saveLabel,
  onDownloadTxt,
  onDownloadJson,
  onRegenerate,
  onClear,
  isSaved = false,
  disabled = false,
  className = '',
}) => {
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleCopy = () => {
    if (onCopy) {
      onCopy();
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } else if (textToCopy) {
      navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSave = async () => {
    if (onSave && !isSaved && !saving) {
      try {
        setSaving(true);
        await onSave();
      } finally {
        setSaving(false);
      }
    }
  };

  const showCopyBtn = Boolean(onCopy || textToCopy);

  return (
    <div className={`flex items-center flex-wrap gap-2 ${className}`}>
      {showCopyBtn && (
        <button
          type="button"
          onClick={handleCopy}
          disabled={disabled}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition-colors disabled:opacity-50"
          title="Copy content to clipboard"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      )}

      {onSave && (
        <button
          type="button"
          onClick={handleSave}
          disabled={disabled || isSaved || saving}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border ${
            isSaved
              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
              : 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 border-indigo-200 dark:border-indigo-800 disabled:opacity-50'
          }`}
          title={isSaved ? 'Saved locally' : 'Save to My Study'}
        >
          <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
          <span>{saving ? 'Saving...' : isSaved ? 'Saved locally' : saveLabel || 'Save'}</span>
        </button>
      )}

      {onDownloadTxt && (
        <button
          type="button"
          onClick={onDownloadTxt}
          disabled={disabled}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition-colors disabled:opacity-50"
          title="Download as TXT"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Download TXT</span>
        </button>
      )}

      {onDownloadJson && (
        <button
          type="button"
          onClick={onDownloadJson}
          disabled={disabled}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition-colors disabled:opacity-50"
          title="Download JSON"
        >
          <Download className="w-3.5 h-3.5" />
          <span>JSON</span>
        </button>
      )}

      {onRegenerate && (
        <button
          type="button"
          onClick={onRegenerate}
          disabled={disabled}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition-colors disabled:opacity-50"
          title="Regenerate output"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Regenerate</span>
        </button>
      )}

      {onClear && (
        <button
          type="button"
          onClick={onClear}
          disabled={disabled}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-rose-200 dark:border-rose-900/40 transition-colors disabled:opacity-50"
          title="Clear form"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Clear</span>
        </button>
      )}
    </div>
  );
};
