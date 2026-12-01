import { Eye, ExternalLink, Folder, FileText, FileSpreadsheet, Link2 } from 'lucide-react';

const TYPE_META = {
  folder: { label: 'Folder', icon: Folder },
  doc: { label: 'Doc', icon: FileText },
  pdf: { label: 'PDF', icon: FileText },
  sheet: { label: 'Sheet', icon: FileSpreadsheet },
  link: { label: 'Link', icon: Link2 },
};

export default function HubCard({ resource, onPreview }) {
  const meta = TYPE_META[resource.resourceType] || TYPE_META.link;
  const TypeIcon = meta.icon;
  const showAuthor =
    resource.authorName && !resource.authorName.includes(String(resource.batchYear));

  return (
    <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-5 transition-all hover:border-indigo-400 hover:shadow-md">
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700">
            <TypeIcon className="h-3.5 w-3.5" />
            {meta.label}
          </span>
          {resource.batchYear && (
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
              Batch {resource.batchYear}
            </span>
          )}
        </div>

        <h4 className="mt-3 text-sm font-semibold leading-snug text-slate-900">
          {resource.title}
        </h4>

        {resource.description && (
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500">
            {resource.description}
          </p>
        )}

        <p className="mt-2.5 text-[11px] font-medium text-slate-400">
          {showAuthor ? `Contributed by ${resource.authorName}` : `${resource.authorName || 'Batch Archive'}`}
        </p>
      </div>

      {/* Split Action Footer */}
      <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3.5">
        <button
          onClick={() => onPreview(resource)}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-600"
        >
          <Eye className="h-3.5 w-3.5" />
          Preview
        </button>
        <a
          href={resource.url}
          target="_blank"
          rel="noreferrer"
          title="Open directly in Google Drive"
          aria-label={`Open ${resource.title} in Google Drive`}
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-indigo-400 hover:text-indigo-600"
        >
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </div>
  );
}
