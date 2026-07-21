import { useState } from 'react';
import { aiApi } from '../api/aiApi';
import { XIcon } from './icons';

function SparkleIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
    >
      <path
        fillRule="evenodd"
        d="M9 4.5a.75.75 0 0 1 .721.544l.813 2.846a3.75 3.75 0 0 0 2.576 2.576l2.846.813a.75.75 0 0 1 0 1.442l-2.846.813a3.75 3.75 0 0 0-2.576 2.576l-.813 2.846a.75.75 0 0 1-1.442 0l-.813-2.846a3.75 3.75 0 0 0-2.576-2.576l-2.846-.813a.75.75 0 0 1 0-1.442l2.846-.813A3.75 3.75 0 0 0 7.466 7.89l.813-2.846A.75.75 0 0 1 9 4.5ZM18 1.5a.75.75 0 0 1 .728.568l.258 1.036c.236.94.97 1.674 1.91 1.91l1.036.258a.75.75 0 0 1 0 1.456l-1.036.258c-.94.236-1.674.97-1.91 1.91l-.258 1.036a.75.75 0 0 1-1.456 0l-.258-1.036a2.625 2.625 0 0 0-1.91-1.91l-1.036-.258a.75.75 0 0 1 0-1.456l1.036-.258a2.625 2.625 0 0 0 1.91-1.91l.258-1.036A.75.75 0 0 1 18 1.5Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function renderSummary(text: string) {
  return text.split('\n').map((line, i) => {
    const boldMatch = line.match(/^\*\*(.+)\*\*$/);
    if (boldMatch) {
      return (
        <h3
          key={i}
          className="mb-1 mt-4 text-sm font-semibold text-slate-900 first:mt-0"
        >
          {boldMatch[1]}
        </h3>
      );
    }
    if (line.startsWith('- ') || line.startsWith('• ')) {
      return (
        <p key={i} className="mb-1 pl-3 text-sm text-slate-700">
          • {line.slice(2)}
        </p>
      );
    }
    if (line.trim() === '') return <div key={i} className="h-1" />;
    // Inline bold **text**
    const parts = line.split(/\*\*(.+?)\*\*/g);
    return (
      <p key={i} className="mb-1 text-sm text-slate-700">
        {parts.map((part, j) =>
          j % 2 === 1 ? <strong key={j}>{part}</strong> : part,
        )}
      </p>
    );
  });
}

export function FleetSummaryButton() {
  const [open, setOpen] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSummary = async () => {
    setLoading(true);
    setError(null);
    setSummary(null);
    try {
      const text = await aiApi.fleetSummary();
      setSummary(text);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to generate summary.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpen = () => {
    setOpen(true);
    if (!summary && !loading) fetchSummary();
  };

  return (
    <>
      <button
        onClick={handleOpen}
        className="flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-sm font-medium text-indigo-700 transition-all hover:border-indigo-300 hover:bg-indigo-100"
      >
        <SparkleIcon className="h-4 w-4" />
        AI Summary
      </button>

      {open && (
        <div
          className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div className="animate-scale-in flex max-h-[80vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                  <SparkleIcon className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-slate-900">AI Fleet Summary</h2>
                  <p className="text-xs text-slate-500">Powered by Gemini 1.5 Flash</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {!loading && (
                  <button
                    onClick={fetchSummary}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50"
                  >
                    Refresh
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
                >
                  <XIcon className="h-4.5 w-4.5" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {loading && (
                <div className="flex flex-col items-center gap-3 py-10">
                  <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
                  <p className="text-sm text-slate-500">Analyzing your fleet…</p>
                </div>
              )}
              {error && !loading && (
                <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  <strong>Error:</strong> {error}
                  <br />
                  <span className="text-xs text-rose-500">Make sure GEMINI_API_KEY is set in your .env file.</span>
                </div>
              )}
              {summary && !loading && (
                <div>{renderSummary(summary)}</div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
