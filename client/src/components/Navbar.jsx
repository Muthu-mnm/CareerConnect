import { Plus } from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab, onOpenSubmit }) {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-sm font-bold text-white shadow-sm">
            TC
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
              TCE CareerConnect
            </h1>
            <p className="hidden text-xs text-slate-500 sm:block">
              Unrestricted placement Drive PDFs, Docs &amp; batch archives
            </p>
          </div>
        </div>

        <button
          onClick={onOpenSubmit}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2 sm:px-4 sm:text-sm"
        >
          <Plus className="h-4 w-4" />
          <span>Share Drive Link</span>
        </button>
      </div>

      {/* Main Navigation Tabs */}
      <div className="mx-auto flex max-w-6xl gap-6 px-4 sm:px-6">
        <button
          onClick={() => setActiveTab('experiences')}
          className={`border-b-2 pb-3 text-sm font-medium transition ${
            activeTab === 'experiences'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          Company Experience Finder
        </button>
        <button
          onClick={() => setActiveTab('hub')}
          className={`border-b-2 pb-3 text-sm font-medium transition ${
            activeTab === 'hub'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          Prep &amp; Batch Hub
        </button>
      </div>
    </header>
  );
}
