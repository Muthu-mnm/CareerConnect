import { useEffect, useRef, useState } from 'react';
import { Search, BookOpen, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { API_BASE } from './api';
import Navbar from './components/Navbar';
import ExperienceCard from './components/ExperienceCard';
import HubCard from './components/HubCard';
import SidebarCharts from './components/SidebarCharts';
import DrivePreviewModal from './components/DrivePreviewModal';
import SubmitExperienceModal from './components/SubmitExperienceModal';

const PAGE_SIZE = 20;

export default function App() {
  const [activeTab, setActiveTab] = useState('experiences'); // 'experiences' | 'hub'
  const [hubTab, setHubTab] = useState('prep_doc'); // 'prep_doc' | 'cs_fundamentals' | 'batch_archive'

  const [search, setSearch] = useState('');
  const [batchFilter, setBatchFilter] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest'); // 'newest' | 'az' | 'recent'

  const [companies, setCompanies] = useState([]);
  const [selectedCompanyId, setSelectedCompanyId] = useState('');
  const [experiences, setExperiences] = useState([]);
  const [totalExperiences, setTotalExperiences] = useState(0);
  const [page, setPage] = useState(1);

  const [resources, setResources] = useState([]);
  const [trends, setTrends] = useState({ totalExperiences: 0, byBatch: [], byDepartment: [] });
  const [loading, setLoading] = useState(false);

  const [previewItem, setPreviewItem] = useState(null);
  const [submitOpen, setSubmitOpen] = useState(false);

  const searchInputRef = useRef(null);

  // Focus search bar on '/' or Cmd/Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setActiveTab('experiences');
        setTimeout(() => searchInputRef.current?.focus(), 0);
      } else if (e.key === '/' && !isTyping) {
        e.preventDefault();
        setActiveTab('experiences');
        setTimeout(() => searchInputRef.current?.focus(), 0);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const fetchExperiences = async (targetPage = 1) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedCompanyId) params.set('companyId', selectedCompanyId);
      else if (search.trim()) params.set('q', search.trim());
      if (batchFilter) params.set('batchYear', batchFilter);
      if (deptFilter !== 'All') params.set('department', deptFilter);
      params.set('sort', sortBy);
      params.set('page', String(targetPage));
      params.set('limit', String(PAGE_SIZE));

      const res = await fetch(`${API_BASE}/api/experiences?${params.toString()}`);
      const data = await res.json();
      setExperiences(data.items || []);
      setTotalExperiences(data.total || 0);
      setPage(targetPage);
    } catch {
      setExperiences([]);
      setTotalExperiences(0);
    } finally {
      setLoading(false);
    }
  };

  const fetchCompanies = async (q = '') => {
    try {
      const res = await fetch(`${API_BASE}/api/companies?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      setCompanies(Array.isArray(data) ? data : []);
    } catch {
      setCompanies([]);
    }
  };

  const fetchResources = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/resources`);
      const data = await res.json();
      setResources(Array.isArray(data) ? data : []);
    } catch {
      setResources([]);
    }
  };

  const fetchTrends = async () => {
    try {
      const params = new URLSearchParams();
      if (selectedCompanyId) params.set('companyId', selectedCompanyId);
      if (batchFilter) params.set('batchYear', batchFilter);
      if (deptFilter !== 'All') params.set('department', deptFilter);
      const res = await fetch(`${API_BASE}/api/trends?${params.toString()}`);
      const data = await res.json();
      setTrends({
        totalExperiences: data.totalExperiences || 0,
        byBatch: data.byBatch || [],
        byDepartment: data.byDepartment || [],
      });
    } catch {
      setTrends({ totalExperiences: 0, byBatch: [], byDepartment: [] });
    }
  };

  useEffect(() => {
    fetchCompanies(search);
  }, [search]);

  useEffect(() => {
    fetchExperiences(1);
    fetchTrends();
  }, [selectedCompanyId, batchFilter, deptFilter, sortBy, search]);

  useEffect(() => {
    fetchResources();
  }, []);

  const totalPages = Math.max(1, Math.ceil(totalExperiences / PAGE_SIZE));
  const selectedCompanyName =
    companies.find((c) => c._id === selectedCompanyId)?.name || '';
  const hasActiveFilters =
    Boolean(selectedCompanyId) || Boolean(batchFilter) || deptFilter !== 'All' || Boolean(search.trim());

  const clearAllFilters = () => {
    setSelectedCompanyId('');
    setBatchFilter('');
    setDeptFilter('All');
    setSearch('');
  };

  const getPageNumbers = () => {
    const pages = [];
    const start = Math.max(1, page - 2);
    const end = Math.min(totalPages, page + 2);
    for (let i = start; i <= end; i++) pages.push(i);
    return pages;
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenSubmit={() => setSubmitOpen(true)}
      />

      <main className="mx-auto max-w-6xl px-4 py-7 sm:px-6">
        {activeTab === 'experiences' ? (
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            {/* Left: Search, Filters & Company Cards */}
            <div className="space-y-5 lg:col-span-8">
              {/* Search & Dropdowns */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
                <div className="relative sm:col-span-6">
                  <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    ref={searchInputRef}
                    id="company-search"
                    name="companySearch"
                    aria-label="Search company"
                    type="text"
                    placeholder="Search company (e.g. Zoho, TCS)..."
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      if (selectedCompanyId) setSelectedCompanyId('');
                    }}
                    className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-14 text-sm shadow-2xs transition focus:border-indigo-600 focus:outline-none focus:ring-1 focus:ring-indigo-600"
                  />
                  <kbd className="pointer-events-none absolute right-2.5 top-2 rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[11px] font-medium text-slate-400">
                    ⌘K
                  </kbd>
                </div>

                <select
                  id="batch-filter"
                  name="batchFilter"
                  aria-label="Filter by batch year"
                  value={batchFilter}
                  onChange={(e) => setBatchFilter(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-2xs transition focus:border-indigo-600 focus:outline-none focus:ring-1 focus:ring-indigo-600 sm:col-span-2"
                >
                  <option value="">All Batches</option>
                  {[2027, 2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018].map((yr) => (
                    <option key={yr} value={yr}>
                      Batch {yr}
                    </option>
                  ))}
                </select>

                <select
                  id="dept-filter"
                  name="deptFilter"
                  aria-label="Filter by department"
                  value={deptFilter}
                  onChange={(e) => setDeptFilter(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-2xs transition focus:border-indigo-600 focus:outline-none focus:ring-1 focus:ring-indigo-600 sm:col-span-2"
                >
                  <option value="All">All Depts</option>
                  <option value="CSE">CSE</option>
                  <option value="IT">IT</option>
                  <option value="ECE">ECE</option>
                  <option value="EEE">EEE</option>
                </select>

                <select
                  id="sort-by"
                  name="sortBy"
                  aria-label="Sort experiences"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-2xs transition focus:border-indigo-600 focus:outline-none focus:ring-1 focus:ring-indigo-600 sm:col-span-2"
                >
                  <option value="newest">Newest Batch</option>
                  <option value="az">A–Z</option>
                  <option value="recent">Recently Added</option>
                </select>
              </div>

              {/* Company Quick Pills */}
              {companies.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setSelectedCompanyId('')}
                    className={`rounded-lg border px-3 py-1 text-xs font-medium transition ${
                      selectedCompanyId === ''
                        ? 'border-indigo-600 bg-indigo-600 text-white shadow-2xs'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-700'
                    }`}
                  >
                    All Companies
                  </button>
                  {companies
                    .filter((c) => !/^\d{2}[A-Z]{2,4}\d+/i.test(c.name))
                    .slice(0, search.trim() ? 20 : 12)
                    .map((c) => (
                      <button
                        key={c._id}
                        onClick={() =>
                          setSelectedCompanyId(selectedCompanyId === c._id ? '' : c._id)
                        }
                        className={`rounded-lg border px-3 py-1 text-xs font-medium transition ${
                          selectedCompanyId === c._id
                            ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-700'
                        }`}
                      >
                        {c.name}
                      </button>
                    ))}
                </div>
              )}

              {/* Active Filter Chips & Result Count */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                <span>
                  Showing <strong className="text-slate-900">{experiences.length}</strong> of{' '}
                  <strong className="text-slate-900">{totalExperiences}</strong> experiences
                </span>

                {hasActiveFilters && (
                  <div className="flex flex-wrap items-center gap-2">
                    {search.trim() && (
                      <button
                        onClick={() => setSearch('')}
                        className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2.5 py-1 font-medium text-indigo-700 hover:bg-indigo-100"
                      >
                        Search: {search.trim()} <X className="h-3 w-3" />
                      </button>
                    )}
                    {selectedCompanyName && (
                      <button
                        onClick={() => setSelectedCompanyId('')}
                        className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2.5 py-1 font-medium text-indigo-700 hover:bg-indigo-100"
                      >
                        Company: {selectedCompanyName} <X className="h-3 w-3" />
                      </button>
                    )}
                    {batchFilter && (
                      <button
                        onClick={() => setBatchFilter('')}
                        className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2.5 py-1 font-medium text-indigo-700 hover:bg-indigo-100"
                      >
                        Batch: {batchFilter} <X className="h-3 w-3" />
                      </button>
                    )}
                    {deptFilter !== 'All' && (
                      <button
                        onClick={() => setDeptFilter('All')}
                        className="inline-flex items-center gap-1 rounded-md bg-slate-200/80 px-2.5 py-1 font-medium text-slate-800 hover:bg-slate-300/70"
                      >
                        Dept: {deptFilter} <X className="h-3 w-3" />
                      </button>
                    )}
                    <button
                      onClick={clearAllFilters}
                      className="font-medium text-indigo-600 hover:underline"
                    >
                      Clear all
                    </button>
                  </div>
                )}
              </div>

              {/* Experience Cards List */}
              {loading ? (
                <div className="space-y-3">
                  {[1, 2, 3, 4].map((n) => (
                    <div
                      key={n}
                      className="h-20 animate-pulse rounded-xl border border-slate-200/80 bg-white p-4"
                    />
                  ))}
                </div>
              ) : experiences.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
                  <p className="text-sm text-slate-600">
                    No experiences match your current filters.
                  </p>
                  {hasActiveFilters && (
                    <button
                      onClick={clearAllFilters}
                      className="mt-3 rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                    >
                      Reset Filters
                    </button>
                  )}
                </div>
              ) : (
                <>
                  <div className="space-y-2.5">
                    {experiences.map((exp) => (
                      <ExperienceCard
                        key={exp._id}
                        experience={exp}
                        onSelect={setPreviewItem}
                      />
                    ))}
                  </div>

                  {/* Numbered Pagination */}
                  {totalPages > 1 && (
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
                      <span className="text-xs text-slate-500">
                        Page <strong className="text-slate-800">{page}</strong> of{' '}
                        <strong className="text-slate-800">{totalPages}</strong>
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => fetchExperiences(page - 1)}
                          disabled={page <= 1}
                          aria-label="Previous page"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-indigo-400 hover:text-indigo-600 disabled:opacity-40"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>
                        {getPageNumbers().map((num) => (
                          <button
                            key={num}
                            onClick={() => fetchExperiences(num)}
                            className={`h-8 min-w-8 rounded-lg border px-2.5 text-xs font-semibold transition ${
                              num === page
                                ? 'border-indigo-600 bg-indigo-600 text-white shadow-2xs'
                                : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-400 hover:text-indigo-600'
                            }`}
                          >
                            {num}
                          </button>
                        ))}
                        <button
                          onClick={() => fetchExperiences(page + 1)}
                          disabled={page >= totalPages}
                          aria-label="Next page"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-indigo-400 hover:text-indigo-600 disabled:opacity-40"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Right: Sticky Charts */}
            <SidebarCharts
              trends={trends}
              batchFilter={batchFilter}
              deptFilter={deptFilter}
              onSelectBatch={setBatchFilter}
              onSelectDept={setDeptFilter}
            />
          </div>
        ) : (
          /* Prep & Batch Hub Tab */
          <div className="space-y-6">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                <BookOpen className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Curated Prep Docs &amp; Batch Archives
                </h2>
                <p className="text-xs text-slate-500">
                  Senior study guides, DSA sheets, and 2018–2027 Drive folders
                </p>
              </div>
            </div>

            {/* Sub-tabs */}
            <div className="flex gap-6 overflow-x-auto border-b border-slate-200">
              {[
                { key: 'prep_doc', label: 'Prep Docs & DSA' },
                { key: 'cs_fundamentals', label: 'CS Fundamentals' },
                { key: 'batch_archive', label: 'Batch Archives (2018–2027)' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setHubTab(tab.key)}
                  className={`shrink-0 border-b-2 pb-2.5 text-sm font-medium transition ${
                    hubTab === tab.key
                      ? 'border-indigo-600 text-indigo-600'
                      : 'border-transparent text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {(() => {
              const items = resources.filter((r) => r.category === hubTab);
              if (items.length === 0) {
                return (
                  <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
                    <p className="text-sm text-slate-600">No resources in this category yet.</p>
                  </div>
                );
              }
              return (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map((resItem) => (
                    <HubCard
                      key={resItem._id}
                      resource={resItem}
                      onPreview={setPreviewItem}
                    />
                  ))}
                </div>
              );
            })()}
          </div>
        )}
      </main>

      <DrivePreviewModal item={previewItem} onClose={() => setPreviewItem(null)} />
      <SubmitExperienceModal
        isOpen={submitOpen}
        onClose={() => setSubmitOpen(false)}
        onSuccess={() => {
          fetchExperiences(1);
          fetchCompanies(search);
          fetchTrends();
        }}
      />
    </div>
  );
}
