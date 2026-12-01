import { useEffect, useState } from 'react';
import { X, ExternalLink, Flag, ChevronRight } from 'lucide-react';
import { API_BASE } from '../api';

export default function DrivePreviewModal({ item, onClose }) {
  const [reported, setReported] = useState(false);
  const [iframeLoading, setIframeLoading] = useState(true);

  useEffect(() => {
    setReported(false);
    setIframeLoading(true);
  }, [item?._id]);

  useEffect(() => {
    if (!item) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  const isExperience = Boolean(item.companyId);
  const title = isExperience ? item.companyId?.name || 'Company Experience' : item.title;
  const breadcrumbRoot = isExperience
    ? `Batch ${item.batchYear || 'All'}`
    : item.category === 'prep_doc'
    ? 'Prep Docs & DSA'
    : item.category === 'cs_fundamentals'
    ? 'CS Fundamentals'
    : `Batch ${item.batchYear || 'Archives'}`;

  const handleReportBroken = async () => {
    if (reported || !item._id) return;
    try {
      await fetch(`${API_BASE}/api/experiences/${item._id}/report-broken`, { method: 'PATCH' });
      setReported(true);
    } catch {
      // Ignore network errors on optional report
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-3 backdrop-blur-xs sm:p-5"
      onClick={onClose}
    >
      <div
        className="flex h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Clean Custom Modal Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-3.5">
          <div className="min-w-0">
            <div className="flex items-center gap-1 text-xs font-medium text-slate-500">
              <span>{breadcrumbRoot}</span>
              <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
              <span className="truncate text-indigo-600">{title}</span>
            </div>
            <h3 className="mt-0.5 truncate text-base font-semibold text-slate-900">
              {title}
            </h3>
          </div>

          <div className="flex items-center gap-2">
            {isExperience && item._id && (
              <button
                onClick={handleReportBroken}
                disabled={reported}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
              >
                <Flag className="h-3.5 w-3.5" />
                {reported ? 'Reported' : 'Report Broken'}
              </button>
            )}
            <a
              href={item.driveUrl || item.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-indigo-700"
            >
              Open in Drive <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <button
              onClick={onClose}
              aria-label="Close preview"
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-800"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Modal Body with Loading Skeleton */}
        <div className="relative flex-1 bg-slate-50">
          {iframeLoading && (
            <div className="absolute inset-0 z-10 flex flex-col gap-3 bg-white p-6">
              <div className="h-5 w-48 animate-pulse rounded bg-slate-200" />
              <div className="h-10 w-full animate-pulse rounded-lg bg-slate-100" />
              <div className="h-10 w-full animate-pulse rounded-lg bg-slate-100" />
              <div className="h-10 w-5/6 animate-pulse rounded-lg bg-slate-100" />
              <div className="h-10 w-4/6 animate-pulse rounded-lg bg-slate-100" />
              <div className="mt-2 h-full w-full animate-pulse rounded-xl bg-slate-100" />
            </div>
          )}
          <iframe
            src={item.previewUrl}
            title={title || 'Drive Preview'}
            onLoad={() => setIframeLoading(false)}
            className="h-full w-full border-0"
            allow="autoplay"
          />
        </div>
      </div>
    </div>
  );
}
