import { BarChart3, Layers } from 'lucide-react';

export default function SidebarCharts({
  trends,
  batchFilter,
  deptFilter,
  onSelectBatch,
  onSelectDept,
}) {
  const maxBatchCount = Math.max(...trends.byBatch.map((b) => b.count), 1);
  const maxDeptCount = Math.max(...trends.byDepartment.map((d) => d.count), 1);

  return (
    <aside className="space-y-4 lg:sticky lg:top-32 lg:col-span-4">
      {/* Card 1: Experiences by Batch */}
      <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-2xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-indigo-600" />
            <h2 className="text-sm font-semibold text-slate-900">
              Experiences by Batch
            </h2>
          </div>
          <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
            {trends.totalExperiences} total
          </span>
        </div>
        <p className="mt-1 text-xs text-slate-500">
          Click any batch bar to filter
        </p>

        {trends.byBatch.length === 0 ? (
          <p className="mt-4 text-xs text-slate-400">No data for current filter.</p>
        ) : (
          <div className="mt-4 space-y-2">
            {trends.byBatch.map((b) => {
              const pct = Math.max(6, Math.round((b.count / maxBatchCount) * 100));
              const share =
                trends.totalExperiences > 0
                  ? Math.round((b.count / trends.totalExperiences) * 100)
                  : 0;
              const isActive = String(batchFilter) === String(b.batchYear);

              return (
                <button
                  key={b.batchYear}
                  onClick={() => onSelectBatch(isActive ? '' : String(b.batchYear))}
                  className={`block w-full rounded-lg p-1.5 text-left transition ${
                    isActive
                      ? 'bg-indigo-50/80 ring-1 ring-indigo-300'
                      : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700">
                      Batch {b.batchYear}
                    </span>
                    <span className="font-mono text-slate-500">
                      <strong className="text-slate-900">{b.count}</strong> ({share}%)
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-indigo-400 transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Card 2: Department Coverage */}
      <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-2xs">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-indigo-600" />
          <h2 className="text-sm font-semibold text-slate-900">
            Department Coverage
          </h2>
        </div>
        <p className="mt-1 text-xs text-slate-500">
          Click a department to filter
        </p>

        {trends.byDepartment.length === 0 ? (
          <p className="mt-4 text-xs text-slate-400">No data for current filter.</p>
        ) : (
          <div className="mt-4 space-y-2">
            {trends.byDepartment.map((d) => {
              const pct = Math.max(8, Math.round((d.count / maxDeptCount) * 100));
              const isActive = deptFilter === d.department && d.department !== 'All';
              return (
                <button
                  key={d.department}
                  onClick={() =>
                    onSelectDept(isActive ? 'All' : d.department)
                  }
                  className={`block w-full rounded-lg p-1.5 text-left transition ${
                    isActive
                      ? 'bg-indigo-50/80 ring-1 ring-indigo-300'
                      : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700">{d.department}</span>
                    <span className="font-mono font-semibold text-slate-900">
                      {d.count}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-indigo-500 transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
}
